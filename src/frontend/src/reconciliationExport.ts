export type FieldDifference = { column: string; sourceValue: string; targetValue: string };
export type RecordMismatch = { key: string; differences: FieldDifference[] };
export type ReconciliationResult = {
  keyColumn: string;
  sourceRowCount: number;
  targetRowCount: number;
  matchedKeys: string[];
  mismatchedRecords: RecordMismatch[];
  sourceOnlyKeys: string[];
  targetOnlyKeys: string[];
};

const HEADERS = ["status", "record_key", "column", "source_value", "target_value"];

function csvCell(value: string): string {
  // Prevent spreadsheet applications from interpreting untrusted CSV text as a formula.
  const trimmed = value.trimStart();
  const startsWithFormula = /^[=+@\t\r]/.test(trimmed)
    || (trimmed.startsWith("-") && !/^-?\d+(\.\d+)?$/.test(trimmed));
  const safeValue = startsWithFormula ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

export function buildReconciliationCsv(result: ReconciliationResult): string {
  const rows: string[][] = [];

  for (const record of result.mismatchedRecords) {
    for (const difference of record.differences) {
      rows.push(["mismatched", record.key, difference.column, difference.sourceValue, difference.targetValue]);
    }
  }

  for (const key of result.sourceOnlyKeys) {
    rows.push(["source_only", key, "", "", ""]);
  }

  for (const key of result.targetOnlyKeys) {
    rows.push(["target_only", key, "", "", ""]);
  }

  return [HEADERS, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n") + "\r\n";
}

export function downloadReconciliationCsv(result: ReconciliationResult): void {
  const blob = new Blob([buildReconciliationCsv(result)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "reconciliation-discrepancies.csv";
  link.click();
  URL.revokeObjectURL(url);
}
