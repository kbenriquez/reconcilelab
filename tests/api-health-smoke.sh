#!/usr/bin/env bash
set -euo pipefail

assembly="src/backend/ReconcileLab.Api/bin/Release/net10.0/ReconcileLab.Api.dll"
base_url="http://127.0.0.1:5080"
log_file="$(mktemp)"
csv_file="$(mktemp --suffix=.csv)"
response_file="$(mktemp)"
dotnet "$assembly" --urls "$base_url" >"$log_file" 2>&1 &
server_pid=$!

cleanup() {
  kill "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
  rm -f "$log_file" "$csv_file" "$response_file"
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

echo "API health and CSV profiling smoke tests passed."
