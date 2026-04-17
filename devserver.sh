#!/usr/bin/env bash

set -euo pipefail

# Simple local dev server for the web prototype.
# Usage: ./devserver.sh [port]

PORT="${1:-8000}"

echo "Serving on http://localhost:${PORT} (Ctrl+C to stop)"
python3 -m http.server "${PORT}" --bind 127.0.0.1
