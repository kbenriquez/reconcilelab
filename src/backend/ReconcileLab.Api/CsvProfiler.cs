using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Microsoft.VisualBasic.FileIO;

namespace ReconcileLab.Api;

public sealed class CsvProfiler
{
    public const long MaxFileBytes = 5 * 1024 * 1024;
    public const int MaxRows = 10_000;

    public async Task<CsvDatasetProfile> ProfileAsync(Stream stream, CancellationToken cancellationToken = default)
    {
        using var reader = new StreamReader(stream, Encoding.UTF8, detectEncodingFromByteOrderMarks: true, bufferSize: 1024, leaveOpen: true);
        using var parser = new TextFieldParser(reader)
        {
            TextFieldType = FieldType.Delimited,
            HasFieldsEnclosedInQuotes = true,
            TrimWhiteSpace = false
        };
        parser.SetDelimiters(",");

        string[] headers;
        try
        {
            headers = parser.ReadFields() ?? throw new CsvProfileException("The CSV file is empty.");
        }
        catch (MalformedLineException)
        {
            throw new CsvProfileException("The CSV header contains malformed quoting.", parser.ErrorLineNumber);
        }

        if (headers.Length == 0 || headers.Any(string.IsNullOrWhiteSpace))
            throw new CsvProfileException("Every column must have a non-empty header.");

        if (headers.Select(header => header.Trim()).Distinct(StringComparer.OrdinalIgnoreCase).Count() != headers.Length)
            throw new CsvProfileException("Column headers must be unique (ignoring case and surrounding whitespace).");

        var columns = headers.Select(header => new ColumnAccumulator(header.Trim())).ToArray();
        var duplicateRows = new HashSet<string>(StringComparer.Ordinal);
        var rowCount = 0;
        var duplicateRowCount = 0;

        while (!parser.EndOfData)
        {
            cancellationToken.ThrowIfCancellationRequested();
            string[]? fields;
            try
            {
                fields = parser.ReadFields();
            }
            catch (MalformedLineException)
            {
                throw new CsvProfileException("A row contains malformed CSV quoting.", parser.ErrorLineNumber);
            }

            if (fields is null) continue;
            var lineNumber = parser.LineNumber;
            if (fields.Length != headers.Length)
                throw new CsvProfileException($"Expected {headers.Length} fields but found {fields.Length}.", lineNumber);

            rowCount++;
            if (rowCount > MaxRows)
                throw new CsvProfileException($"CSV files may contain at most {MaxRows:N0} data rows.", lineNumber);

            var normalizedRow = string.Join("\u001f", fields.Select(value => value ?? string.Empty));
            var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(normalizedRow)));
            if (!duplicateRows.Add(hash)) duplicateRowCount++;

            for (var index = 0; index < fields.Length; index++)
                columns[index].Add(fields[index] ?? string.Empty);
        }

        return new CsvDatasetProfile(rowCount, columns.Select(column => column.ToProfile()).ToArray(), duplicateRowCount);
    }

    private sealed class ColumnAccumulator(string name)
    {
        private readonly HashSet<string> _distinct = new(StringComparer.Ordinal);
        private int _nullCount;
        private bool _allBoolean = true;
        private bool _allNumber = true;
        private bool _allDate = true;

        public void Add(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                _nullCount++;
                return;
            }

            _distinct.Add(value);
            _allBoolean &= bool.TryParse(value, out _);
            _allNumber &= decimal.TryParse(value, NumberStyles.Number, CultureInfo.InvariantCulture, out _);
            _allDate &= DateTime.TryParse(value, CultureInfo.InvariantCulture, DateTimeStyles.None, out _);
        }

        public CsvColumnProfile ToProfile()
        {
            var type = _distinct.Count == 0 ? "empty"
                : _allBoolean ? "boolean"
                : _allNumber ? "number"
                : _allDate ? "date"
                : "string";

            return new CsvColumnProfile(name, type, _nullCount, _distinct.Count);
        }
    }
}

public sealed record CsvDatasetProfile(int RowCount, IReadOnlyList<CsvColumnProfile> Columns, int DuplicateRowCount);
public sealed record CsvColumnProfile(string Name, string InferredType, int NullCount, int DistinctCount);

public sealed class CsvProfileException(string message, long? lineNumber = null) : Exception(message)
{
    public long? LineNumber { get; } = lineNumber;
}
