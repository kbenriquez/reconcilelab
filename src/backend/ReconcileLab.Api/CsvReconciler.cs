using System.Globalization;
using System.Text;
using Microsoft.VisualBasic.FileIO;

namespace ReconcileLab.Api;

public sealed class CsvReconciler
{
    public const long MaxFileBytes = 5 * 1024 * 1024;
    public const int MaxRows = 10_000;

    public ReconciliationResult Reconcile(
        Stream source,
        Stream target,
        string keyColumn,
        ReconciliationOptions? options = null,
        CancellationToken cancellationToken = default)
    {
        options ??= new ReconciliationOptions();
        if (options.NumericTolerance is < 0)
            throw new CsvReconciliationException("Numeric tolerance must be zero or greater.");
        if (string.IsNullOrWhiteSpace(keyColumn))
            throw new CsvReconciliationException("Select a key column.");

        var sourceData = ReadDataset(source, "source", cancellationToken);
        var targetData = ReadDataset(target, "target", cancellationToken);

        if (!sourceData.Headers.ToHashSet(StringComparer.OrdinalIgnoreCase).SetEquals(targetData.Headers))
            throw new CsvReconciliationException("Source and target files must contain the same column headers.");

        var key = sourceData.Headers.FirstOrDefault(header => string.Equals(header, keyColumn.Trim(), StringComparison.OrdinalIgnoreCase));
        if (key is null)
            throw new CsvReconciliationException($"The key column '{keyColumn}' does not exist in both datasets.");

        var comparedColumns = sourceData.Headers.Where(header => !string.Equals(header, key, StringComparison.OrdinalIgnoreCase)).ToArray();
        var sourceByKey = IndexByKey(sourceData, key, "source");
        var targetByKey = IndexByKey(targetData, key, "target");

        var sourceKeys = sourceByKey.Keys.ToHashSet(StringComparer.Ordinal);
        var targetKeys = targetByKey.Keys.ToHashSet(StringComparer.Ordinal);
        var sharedKeys = sourceKeys.Intersect(targetKeys, StringComparer.Ordinal).Order(StringComparer.Ordinal).ToArray();

        var matched = new List<string>();
        var mismatched = new List<RecordMismatch>();
        foreach (var recordKey in sharedKeys)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var differences = comparedColumns
                .Where(column => !ValuesMatch(sourceByKey[recordKey][column], targetByKey[recordKey][column], options))
                .Select(column => new FieldDifference(column, sourceByKey[recordKey][column], targetByKey[recordKey][column]))
                .ToArray();

            if (differences.Length == 0) matched.Add(recordKey);
            else mismatched.Add(new RecordMismatch(recordKey, differences));
        }

        return new ReconciliationResult(
            key,
            sourceData.Rows.Count,
            targetData.Rows.Count,
            matched,
            mismatched,
            sourceKeys.Except(targetKeys, StringComparer.Ordinal).Order(StringComparer.Ordinal).ToArray(),
            targetKeys.Except(sourceKeys, StringComparer.Ordinal).Order(StringComparer.Ordinal).ToArray());
    }

    private static bool ValuesMatch(string sourceValue, string targetValue, ReconciliationOptions options)
    {
        var left = options.TrimWhitespace ? sourceValue.Trim() : sourceValue;
        var right = options.TrimWhitespace ? targetValue.Trim() : targetValue;
        if (options.NumericTolerance is decimal tolerance
            && decimal.TryParse(left, NumberStyles.Number, CultureInfo.InvariantCulture, out var leftNumber)
            && decimal.TryParse(right, NumberStyles.Number, CultureInfo.InvariantCulture, out var rightNumber))
        {
            try { return Math.Abs(leftNumber - rightNumber) <= tolerance; }
            catch (OverflowException) { return false; }
        }

        var comparison = options.IgnoreCase ? StringComparison.OrdinalIgnoreCase : StringComparison.Ordinal;
        return string.Equals(left, right, comparison);
    }

    private static Dataset ReadDataset(Stream stream, string label, CancellationToken cancellationToken)
    {
        using var reader = new StreamReader(stream, Encoding.UTF8, true, 1024, leaveOpen: true);
        using var parser = new TextFieldParser(reader)
        {
            TextFieldType = FieldType.Delimited,
            HasFieldsEnclosedInQuotes = true,
            TrimWhiteSpace = false
        };
        parser.SetDelimiters(",");

        string[] headers;
        try { headers = parser.ReadFields() ?? throw new CsvReconciliationException($"The {label} CSV file is empty."); }
        catch (MalformedLineException) { throw new CsvReconciliationException($"The {label} CSV header contains malformed quoting.", parser.ErrorLineNumber); }

        headers = headers.Select(header => header.Trim()).ToArray();
        if (headers.Length == 0 || headers.Any(string.IsNullOrWhiteSpace))
            throw new CsvReconciliationException($"Every {label} column must have a non-empty header.");
        if (headers.Distinct(StringComparer.OrdinalIgnoreCase).Count() != headers.Length)
            throw new CsvReconciliationException($"The {label} CSV contains duplicate column headers.");

        var rows = new List<string[]>();
        while (!parser.EndOfData)
        {
            cancellationToken.ThrowIfCancellationRequested();
            string[]? fields;
            try { fields = parser.ReadFields(); }
            catch (MalformedLineException) { throw new CsvReconciliationException($"A {label} row contains malformed CSV quoting.", parser.ErrorLineNumber); }
            if (fields is null) continue;
            if (fields.Length != headers.Length)
                throw new CsvReconciliationException($"A {label} row has {fields.Length} fields; expected {headers.Length}.", parser.LineNumber);
            rows.Add(fields);
            if (rows.Count > MaxRows)
                throw new CsvReconciliationException($"Each dataset may contain at most {MaxRows:N0} data rows.", parser.LineNumber);
        }
        return new Dataset(headers, rows);
    }

    private static Dictionary<string, Dictionary<string, string>> IndexByKey(Dataset dataset, string keyColumn, string label)
    {
        var keyIndex = Array.FindIndex(dataset.Headers, header => string.Equals(header, keyColumn, StringComparison.OrdinalIgnoreCase));
        var result = new Dictionary<string, Dictionary<string, string>>(StringComparer.Ordinal);
        foreach (var fields in dataset.Rows)
        {
            var key = fields[keyIndex].Trim();
            if (string.IsNullOrWhiteSpace(key))
                throw new CsvReconciliationException($"The {label} dataset contains a blank '{keyColumn}' key.");
            if (result.ContainsKey(key))
                throw new CsvReconciliationException($"The {label} dataset contains duplicate key '{key}'. Keys must be unique.");
            result.Add(key, dataset.Headers.Select((header, index) => (header, value: fields[index]))
                .ToDictionary(item => item.header, item => item.value, StringComparer.OrdinalIgnoreCase));
        }
        return result;
    }

    private sealed record Dataset(string[] Headers, List<string[]> Rows);
}

public sealed record ReconciliationOptions(
    bool IgnoreCase = false,
    bool TrimWhitespace = false,
    decimal? NumericTolerance = null);

public sealed record ReconciliationResult(
    string KeyColumn,
    int SourceRowCount,
    int TargetRowCount,
    IReadOnlyList<string> MatchedKeys,
    IReadOnlyList<RecordMismatch> MismatchedRecords,
    IReadOnlyList<string> SourceOnlyKeys,
    IReadOnlyList<string> TargetOnlyKeys);

public sealed record RecordMismatch(string Key, IReadOnlyList<FieldDifference> Differences);
public sealed record FieldDifference(string Column, string SourceValue, string TargetValue);

public sealed class CsvReconciliationException(string message, long? lineNumber = null) : Exception(message)
{
    public long? LineNumber { get; } = lineNumber;
}
