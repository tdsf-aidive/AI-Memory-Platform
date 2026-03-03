#!/usr/bin/env bash
set -euo pipefail

API_BASE="${API_BASE:-http://localhost:8000}"
USER_ID="${USER_ID:-demo-user}"

log() {
  echo "[smoke-test] $*"
}

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "Missing required command: $1" >&2
    exit 1
  }
}

require_cmd curl
require_cmd python3

log "Checking API health at ${API_BASE}/health"
HEALTH_JSON="$(curl -sSf "${API_BASE}/health")"
python3 - <<'PY' "$HEALTH_JSON"
import json
import sys
payload = json.loads(sys.argv[1])
assert payload.get("status") == "ok", payload
print("health ok")
PY

MEMORY_PAYLOAD='{"user_id":"'"${USER_ID}"'","content":"FastAPI + pgvector smoke test memory"}'
log "Creating a memory"
CREATED_JSON="$(curl -sSf -X POST "${API_BASE}/memories" -H 'Content-Type: application/json' -d "$MEMORY_PAYLOAD")"
python3 - <<'PY' "$CREATED_JSON" "$USER_ID"
import json
import sys
payload = json.loads(sys.argv[1])
user_id = sys.argv[2]
assert payload["user_id"] == user_id, payload
assert payload["id"] > 0, payload
assert payload["content"], payload
print(f"created memory id={payload['id']}")
PY

log "Listing memories"
LIST_JSON="$(curl -sSf "${API_BASE}/memories?user_id=${USER_ID}&limit=5")"
python3 - <<'PY' "$LIST_JSON"
import json
import sys
items = json.loads(sys.argv[1])
assert isinstance(items, list), type(items)
assert len(items) >= 1, items
print(f"list returned {len(items)} item(s)")
PY

log "Searching memories"
SEARCH_JSON="$(curl -sSf "${API_BASE}/search?q=smoke%20test&user_id=${USER_ID}&limit=5")"
python3 - <<'PY' "$SEARCH_JSON"
import json
import sys
payload = json.loads(sys.argv[1])
assert "results" in payload, payload
assert isinstance(payload["results"], list), type(payload["results"])
print(f"search returned {len(payload['results'])} result(s)")
PY

log "Smoke test complete ✅"
