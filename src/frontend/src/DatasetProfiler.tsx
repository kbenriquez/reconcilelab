import { useState, type FormEvent } from "react";

type ColumnProfile = {
  name: string;
  inferredType: string;
  nullCount: number;
  distinctCount: number;
};

type DatasetProfile = {
  rowCount: number;
  duplicateRowCount: number;
  columns: ColumnProfile[];
};

type ApiError = { error?: string; lineNumber?: number };

export default function DatasetProfiler() {
  const [file, setFile] = useState<File | null>(null);
  const [profile, setProfile] = useState<DatasetProfile | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Choose a CSV file before profiling.");
      return;
    }

    setLoading(true);
    setError("");
    setProfile(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/datasets/profile", {
        method: "POST",
        body: formData,
      });
      const payload: DatasetProfile | ApiError = await response.json();

      if (!response.ok) {
        const apiError = payload as ApiError;
        const line = apiError.lineNumber ? ` (line ${apiError.lineNumber})` : "";
        throw new Error(`${apiError.error ?? "The CSV could not be profiled."}${line}`);
      }

      setProfile(payload as DatasetProfile);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to reach the profiling API.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="dataset-profiler" aria-labelledby="dataset-profiler-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">DATASET INTAKE</p>
          <h2 id="dataset-profiler-title">Profile a CSV dataset</h2>
        </div>
      </div>

      <form className="upload-form" onSubmit={handleSubmit}>
        <label htmlFor="csv-file">Choose a CSV file (maximum 5 MB)</label>
        <div className="upload-controls">
          <input
            id="csv-file"
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setProfile(null);
              setError("");
            }}
          />
          <button type="submit" disabled={loading || !file}>
            {loading ? "Profiling…" : "Profile dataset"}
          </button>
        </div>
        {error && <p className="upload-error" role="alert">{error}</p>}
      </form>

      {profile && (
        <div className="profile-results" aria-live="polite">
          <div className="profile-summary">
            <div><span>DATA ROWS</span><strong>{profile.rowCount.toLocaleString()}</strong></div>
            <div><span>COLUMNS</span><strong>{profile.columns.length.toLocaleString()}</strong></div>
            <div><span>DUPLICATE ROWS</span><strong>{profile.duplicateRowCount.toLocaleString()}</strong></div>
          </div>
          <h3>Column profile</h3>
          <div className="profile-table-wrap">
            <table className="profile-table">
              <thead>
                <tr><th>Column</th><th>Inferred type</th><th>Nulls</th><th>Distinct values</th></tr>
              </thead>
              <tbody>
                {profile.columns.map((column) => (
                  <tr key={column.name}>
                    <th scope="row">{column.name}</th>
                    <td>{column.inferredType}</td>
                    <td>{column.nullCount.toLocaleString()}</td>
                    <td>{column.distinctCount.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
