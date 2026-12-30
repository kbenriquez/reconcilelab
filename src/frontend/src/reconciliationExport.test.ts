import { describe, expect, it } from "vitest";
import { buildReconciliationCsv, type ReconciliationResult } from "./reconciliationExport";

const result: ReconciliationResult = {
  keyColumn: "customer_id",
  sourceRowCount: 3,
  targetRowCount: 3,
  matchedKeys: ["2"],
  mismatchedRecords: [{
    key: "1",
    differences: [
      { column: "amount", sourceValue: "10", targetValue: "12" },
      { column: "note", sourceValue: 'She said "yes"', targetValue: "Updated" },
    ],
  }],
  sourceOnlyKeys: ["3"],
  targetOnlyKeys: ["4"],
};

describe("buildReconciliationCsv", () => {
  it("exports field mismatches and missing records with escaped CSV cells", () => {
    expect(buildReconciliationCsv(result)).toBe([
      '"status","record_key","column","source_value","target_value"',
      '"mismatched","1","amount","10","12"',
      '"mismatched","1","note","She said ""yes""","Updated"',
      '"source_only","3","","",""',
      '"target_only","4","","",""',
      "",
    ].join("\\r\\n"));
  });

  it("neutralizes spreadsheet formula prefixes in untrusted text", () => {
    const formulaResult: ReconciliationResult = {
      ...result,
      mismatchedRecords: [{
        key: "=HYPERLINK(\"https://example.test\")",
        differences: [{
          column: "comment",
          sourceValue: "+SUM(1,1)",
          targetValue: "-2",
        }],
      }],
      sourceOnlyKeys: [],
      targetOnlyKeys: [],
    };

    const csv = buildReconciliationCsv(formulaResult);
    expect(csv).toContain("\"'=HYPERLINK(\"\"https://example.test\"\")\"");
    expect(csv).toContain("\"'+SUM(1,1)\"");
    expect(csv).toContain("\"-2\"");
  });

  it("returns a header-only report when there are no discrepancies", () => {
    const cleanResult = {
      ...result,
      mismatchedRecords: [],
      sourceOnlyKeys: [],
      targetOnlyKeys: [],
    };
    expect(buildReconciliationCsv(cleanResult)).toBe(
      '"status","record_key","column","source_value","target_value"\\r\\n',
    );
  });
});
