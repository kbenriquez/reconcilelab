#!/usr/bin/env bash
set -euo pipefail

assembly="src/backend/ReconcileLab.Api/bin/Release/net10.0/ReconcileLab.Api.dll"
base_url="http://127.0.0.1:5080"
log_file="$(mktemp)"
csv_file="$(mktemp --suffix=.csv)"
target_file="$(mktemp --suffix=.csv)"
response_file="$(mktemp)"
dotnet "$assembly" --urls "$base_url" >"$log_file" 2>&1 &
server_pid=$!

cleanup() {
  kill "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
  rm -f "$log_file" "$csv_file" "$target_file" "$response_file"
}
trap cleanup EXIT

for attempt in {1..30}; do
  if curl --silent --fail "$base_url/health" >/dev/null 2>&1; then break; fi
  sleep 1
done

health_response="$(curl --silent --show-error --fail "$base_url/health")"
if [[ "$health_response" != '{"status":"healthy"}' ]]; then
  echo "Health endpoint returned an unexpected response: $health_response" >&2
  exit 1
fi

cat >"$csv_file" <<'CSV'
order_id,amount,note
1001,12.50,"priority, review"
1002,,"contains
a newline"
1002,,"contains
a newline"
CSV

curl --silent --show-error --fail -F "file=@$csv_file;type=text/csv" "$base_url/api/datasets/profile" >"$response_file"
python3 - "$response_file" <<'PY'
import json
import sys

with open(sys.argv[1], encoding="utf-8") as response_file:
    profile = json.load(response_file)

assert profile["rowCount"] == 3, profile
assert profile["duplicateRowCount"] == 1, profile
columns = {column["name"]: column for column in profile["columns"]}
assert columns["order_id"]["inferredType"] == "number", columns
assert columns["amount"]["nullCount"] == 2, columns
assert columns["note"]["distinctCount"] == 2, columns
print("CSV profiling smoke test passed.")
PY

printf 'order_id,order_id\n1,2\n' >"$csv_file"
status="$(curl --silent --output "$response_file" --write-out '%{http_code}' -F "file=@$csv_file;type=text/csv" "$base_url/api/datasets/profile")"
if [[ "$status" != "400" ]]; then
  echo "Duplicate headers should return HTTP 400, got $status." >&2
  cat "$response_file" >&2
  exit 1
fi

cat >"$csv_file" <<'CSV'
order_id,amount,note
1001,12.50,priority
1002,20.00,standard
1003,8.00,missing-target
CSV
cat >"$target_file" <<'CSV'
note,order_id,amount
priority,1001,15.00
standard,1002,20.00
new-target,1004,9.00
CSV
status="$(curl --silent --show-error --output "$response_file" --write-out '%{http_code}' -F "sourceFile=@$csv_file;type=text/csv" -F "targetFile=@$target_file;type=text/csv" -F "keyColumn=order_id" "$base_url/api/reconciliations")"
if [[ "$status" != "200" ]]; then echo "Reconciliation returned HTTP $status:" >&2; cat "$response_file" >&2; exit 1; fi
python3 - "$response_file" <<'PY'
import json
import sys

with open(sys.argv[1], encoding="utf-8") as response_file:
    result = json.load(response_file)

assert result["keyColumn"] == "order_id", result
assert result["sourceRowCount"] == 3 and result["targetRowCount"] == 3, result
assert result["matchedKeys"] == ["1002"], result
assert result["sourceOnlyKeys"] == ["1003"], result
assert result["targetOnlyKeys"] == ["1004"], result
assert result["mismatchedRecords"] == [{
    "key": "1001",
    "differences": [{"column": "amount", "sourceValue": "12.50", "targetValue": "15.00"}],
}], result
print("Two-dataset reconciliation smoke test passed.")
PY

cat >"$csv_file" <<'CSV'
order_id,status,note
2001,Active," review "
CSV
cat >"$target_file" <<'CSV'
order_id,status,note
2001,active,review
CSV
status="$(curl --silent --show-error --output "$response_file" --write-out '%{http_code}' -F "sourceFile=@$csv_file;type=text/csv" -F "targetFile=@$target_file;type=text/csv" -F "keyColumn=order_id" -F "ignoreCase=true" -F "trimWhitespace=true" "$base_url/api/reconciliations")"
if [[ "$status" != "200" ]]; then echo "Policy-based reconciliation returned HTTP $status:" >&2; cat "$response_file" >&2; exit 1; fi
python3 - "$response_file" <<'PY'
import json
import sys

with open(sys.argv[1], encoding="utf-8") as response_file:
    result = json.load(response_file)

assert result["matchedKeys"] == ["2001"], result
assert result["mismatchedRecords"] == [], result
print("Configurable case and whitespace comparison smoke test passed.")
PY

cat >"$csv_file" <<'CSV'
order_id,amount
3001,100.00
3002,100.00
CSV
cat >"$target_file" <<'CSV'
order_id,amount
3001,100.03
3002,100.08
CSV
status="$(curl --silent --show-error --output "$response_file" --write-out '%{http_code}' -F "sourceFile=@$csv_file;type=text/csv" -F "targetFile=@$target_file;type=text/csv" -F "keyColumn=order_id" -F "numericTolerance=0.05" "$base_url/api/reconciliations")"
if [[ "$status" != "200" ]]; then echo "Numeric-tolerance reconciliation returned HTTP $status:" >&2; cat "$response_file" >&2; exit 1; fi
python3 - "$response_file" <<'PY'
import json
import sys

with open(sys.argv[1], encoding="utf-8") as response_file:
    result = json.load(response_file)

assert result["matchedKeys"] == ["3001"], result
assert result["mismatchedRecords"] == [{
    "key": "3002",
    "differences": [{"column": "amount", "sourceValue": "100.00", "targetValue": "100.08"}],
}], result
print("Numeric-tolerance reconciliation smoke test passed.")
PY

status="$(curl --silent --output "$response_file" --write-out '%{http_code}' -F "sourceFile=@$csv_file;type=text/csv" -F "targetFile=@$target_file;type=text/csv" -F "keyColumn=order_id" -F "numericTolerance=-0.01" "$base_url/api/reconciliations")"
if [[ "$status" != "400" ]]; then echo "Negative numeric tolerance should return HTTP 400, got $status." >&2; cat "$response_file" >&2; exit 1; fi

printf 'order_id,amount\n1,10\n1,20\n' >"$csv_file"
status="$(curl --silent --output "$response_file" --write-out '%{http_code}' -F "sourceFile=@$csv_file;type=text/csv" -F "targetFile=@$target_file;type=text/csv" -F "keyColumn=order_id" "$base_url/api/reconciliations")"
if [[ "$status" != "400" ]]; then
  echo "Duplicate keys should return HTTP 400, got $status." >&2
  cat "$response_file" >&2
  exit 1
fi

echo "API health, profiling, and reconciliation smoke tests passed."
