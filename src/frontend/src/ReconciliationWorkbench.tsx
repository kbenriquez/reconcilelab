import { useState, type FormEvent } from "react";
import { downloadReconciliationCsv, type ReconciliationResult } from "./reconciliationExport";

type ApiError = { error?: string; lineNumber?: number };

export default function ReconciliationWorkbench() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [targetFile, setTargetFile] = useState<File | null>(null);
  const [keyColumn, setKeyColumn] = useState("customer_id");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [trimWhitespace, setTrimWhitespace] = useState(false);
  const [numericTolerance, setNumericTolerance] = useState("");
  const [result, setResult] = useState<ReconciliationResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sourceFile || !targetFile || !keyColumn.trim()) {
      setError("Choose both CSV files and enter the key column.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    const formData = new FormData();
    formData.append("sourceFile", sourceFile);
    formData.append("targetFile", targetFile);
    formData.append("keyColumn", keyColumn.trim());
    formData.append("ignoreCase", String(ignoreCase));
    formData.append("trimWhitespace", String(trimWhitespace));
    if (numericTolerance.trim()) formData.append("numericTolerance", numericTolerance.trim());

    try {
      const response = await fetch("/api/reconciliations", { method: "POST", body: formData });
      const payload: ReconciliationResult | ApiError = await response.json();
      if (!response.ok) {
        const apiError = payload as ApiError;
        const line = apiError.lineNumber ? ` (line ${apiError.lineNumber})` : "";
        throw new Error(`${apiError.error ?? "The datasets could not be reconciled."}${line}`);
      }
      setResult(payload as ReconciliationResult);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to reach the reconciliation API.");
    } finally {
      setLoading(false);
    }
  }

  const issueCount = (result?.mismatchedRecords.length ?? 0)
    + (result?.sourceOnlyKeys.length ?? 0) + (result?.targetOnlyKeys.length ?? 0);

  return (
    <section className="reconciliation-workbench" aria-labelledby="reconciliation-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">TWO-DATASET RECONCILIATION</p>
          <h2 id="reconciliation-title">Compare two CSV datasets</h2>
        </div>
        <span className="coming-soon-pill">API CONNECTED</span>
      </div>
      <p className="reconciliation-intro">
        Upload source and target files, then choose the column that uniquely identifies each record.
      </p>
      <form className="reconciliation-form" onSubmit={handleSubmit}>
        <div className="reconciliation-file-grid">
          <label className="reconciliation-file-field" htmlFor="source-csv">
            <strong>Source dataset</strong>
            <span>Original or upstream records</span>
            <input id="source-csv" type="file" accept=".csv,text/csv"
              onChange={(event) => { setSourceFile(event.target.files?.[0] ?? null); setResult(null); setError(""); }} />
            {sourceFile && <small>{sourceFile.name}</small>}
          </label>
          <label className="reconciliation-file-field" htmlFor="target-csv">
            <strong>Target dataset</strong>
            <span>Records to compare against source</span>
            <input id="target-csv" type="file" accept=".csv,text/csv"
              onChange={(event) => { setTargetFile(event.target.files?.[0] ?? null); setResult(null); setError(""); }} />
            {targetFile && <small>{targetFile.name}</small>}
          </label>
        </div>
        <div className="reconciliation-submit-row">
          <label htmlFor="reconciliation-key">
            Matching key
            <input id="reconciliation-key" value={keyColumn}
              onChange={(event) => { setKeyColumn(event.target.value); setResult(null); setError(""); }}
              placeholder="e.g. customer_id" required />
          </label>
          <button type="submit" disabled={loading || !sourceFile || !targetFile || !keyColumn.trim()}>
            {loading ? "Comparing datasets…" : "Run reconciliation"}
          </button>
        </div>
        <fieldset className="reconciliation-options">
          <legend>Comparison options</legend>
          <label>
            <input type="checkbox" checked={ignoreCase}
              onChange={(event) => { setIgnoreCase(event.target.checked); setResult(null); }} />
            Ignore capitalization in values
          </label>
          <label>
            <input type="checkbox" checked={trimWhitespace}
              onChange={(event) => { setTrimWhitespace(event.target.checked); setResult(null); }} />
            Ignore leading and trailing whitespace in values
          </label>
          <label htmlFor="numeric-tolerance">
            Numeric tolerance
            <input id="numeric-tolerance" type="number" min="0" step="any"
              value={numericTolerance}
              onChange={(event) => { setNumericTolerance(event.target.value); setResult(null); setError(""); }}
              placeholder="e.g. 0.05" />
          </label>
          <p>Text options affect non-key values only. Numeric tolerance compares decimal values using invariant culture; leave blank for exact comparison.</p>
        </fieldset>
        <p className="reconciliation-hint">Both files must have matching headers and unique, non-empty key values. Each file is limited to 5 MB and 10,000 rows.</p>
        {error && <p className="upload-error" role="alert">{error}</p>}
      </form>

      {result && (
        <div className="reconciliation-results" aria-live="polite">
          <div className="reconciliation-results-actions">
            <button className="reconciliation-export-button" type="button"
              onClick={() => downloadReconciliationCsv(result)} disabled={issueCount === 0}>
              Export discrepancies CSV
            </button>
          </div>
          <div className="reconciliation-summary">
            <div><span>MATCHED</span><strong>{result.matchedKeys.length.toLocaleString()}</strong></div>
            <div><span>MISMATCHED</span><strong>{result.mismatchedRecords.length.toLocaleString()}</strong></div>
            <div><span>SOURCE ONLY</span><strong>{result.sourceOnlyKeys.length.toLocaleString()}</strong></div>
            <div><span>TARGET ONLY</span><strong>{result.targetOnlyKeys.length.toLocaleString()}</strong></div>
          </div>
          <p className="reconciliation-result-note">
            Compared {result.sourceRowCount.toLocaleString()} source rows with {result.targetRowCount.toLocaleString()} target rows using <strong>{result.keyColumn}</strong>. {issueCount.toLocaleString()} records need attention.
          </p>
          {result.mismatchedRecords.length > 0 && (
            <div className="reconciliation-detail">
              <h3>Field-level differences</h3>
              <div className="profile-table-wrap">
                <table className="profile-table">
                  <thead><tr><th scope="col">{result.keyColumn}</th><th scope="col">Column</th><th scope="col">Source value</th><th scope="col">Target value</th></tr></thead>
                  <tbody>{result.mismatchedRecords.flatMap((record) => record.differences.map((difference) => (
                    <tr key={`${record.key}-${difference.column}`}>
                      <th scope="row">{record.key}</th><td>{difference.column}</td><td>{difference.sourceValue || "(empty)"}</td><td>{difference.targetValue || "(empty)"}</td>
                    </tr>
                  )))}</tbody>
                </table>
              </div>
            </div>
          )}
          {(result.sourceOnlyKeys.length > 0 || result.targetOnlyKeys.length > 0) && (
            <div className="reconciliation-missing-grid">
              {result.sourceOnlyKeys.length > 0 && <div><h3>Only in source</h3><p>{result.sourceOnlyKeys.join(", ")}</p></div>}
              {result.targetOnlyKeys.length > 0 && <div><h3>Only in target</h3><p>{result.targetOnlyKeys.join(", ")}</p></div>}
            </div>
          )}
          {issueCount === 0 && <p className="reconciliation-success">All records matched with no field differences.</p>}
        </div>
      )}
    </section>
  );
}
