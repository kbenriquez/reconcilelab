#!/usr/bin/env bash
set -euo pipefail

project="src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj"
url="http://127.0.0.1:5080/health"
log_file="$(mktemp)"
dotnet run --project "$project" --configuration Release --no-build --urls http://127.0.0.1:5080 >"$log_file" 2>&1 &
server_pid=$!

cleanup() {
  kill "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
  rm -f "$log_file"
}
trap cleanup EXIT

for attempt in {1..30}; do
  if response="$(curl --silent --show-error --fail "$url" 2>/dev/null)"; then
    break
  fi
  sleep 1
done

if [[ "${response:-}" != '{"status":"healthy"}' ]]; then
  echo "Health endpoint returned an unexpected response: ${response:-<no response>}" >&2
  cat "$log_file" >&2
  exit 1
fi

echo "Health endpoint smoke test passed."
