# CSV dataset profiling API

The first dataset-intake slice is available at `POST /api/datasets/profile`.
Send a multipart form field named `file` containing a UTF-8 CSV file:

```bash
curl -F "file=@orders.csv" http://localhost:5000/api/datasets/profile
```

The endpoint currently enforces a 5 MiB file limit and a 10,000 data-row limit.
It returns a JSON profile with the row count, duplicate-row count, and one entry
per column containing its name, inferred type, null count, and distinct count.
Type inference is deliberately simple: boolean, number, date, string, or empty.
Numbers and dates are interpreted using invariant culture. Blank/whitespace-only
cells count as null; original cell values are not returned or logged.

CSV fields may be quoted, contain commas, or span multiple physical lines.
Rows with a field count different from the header, malformed quoting, blank
headers, or duplicate headers (case-insensitive) are rejected with HTTP 400.
When available, the response includes the parser's line number. The API does not
persist uploaded data. The upload endpoint is intended for local development
and is not a substitute for authentication, authorization, malware scanning,
or production storage/retention controls.
