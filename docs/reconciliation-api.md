# Two-dataset reconciliation API

The first reconciliation API slice is available at `POST /api/reconciliations`.
Send two multipart CSV fields and the key column:

```bash
curl -F "sourceFile=@source.csv" \
  -F "targetFile=@target.csv" \
  -F "keyColumn=customer_id" \
  http://localhost:5080/api/reconciliations
```

Each file is limited to 5 MiB and 10,000 data rows. Both files must have the
same unique, non-empty headers. The selected key must exist in both files and
contain a non-empty, unique value in every row. Duplicate keys are rejected
rather than silently choosing one record.

Records are matched by the trimmed key value. Non-key fields are compared
exactly using ordinal string comparison; values are not coerced, trimmed, or
case-folded. The response separates exact matches, records with field-level
differences, source-only keys, and target-only keys. Key lists and mismatch
records are sorted ordinally for reproducible output.

The endpoint processes files in memory and does not persist or log cell values. The browser workbench submits both files and the selected key, then displays summary counts, field-level differences, and source-only/target-only keys. It does not save runs or datasets.

Custom field mapping, fuzzy matching, numeric tolerances, authentication, and production storage/retention controls are not yet implemented.
