#!/usr/bin/env bash
# Starts the edge vision service, backend and frontend together.
# Press Ctrl+C once to stop all of them.

set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

# Colored prefix for each service's log lines
prefix() {
  local name="$1" color="$2"
  while IFS= read -r line; do
    printf "\033[%sm[%s]\033[0m %s\n" "$color" "$name" "$line"
  done
}

killtree() {
  local pid="$1" child
  for child in $(pgrep -P "$pid"); do killtree "$child"; done
  kill "$pid" 2>/dev/null || true
}

cleanup() {
  trap - INT TERM EXIT
  echo -e "\nStopping all services..."
  killtree $$
  exit 0
}
trap cleanup INT TERM EXIT

# 1. Edge vision service (port 8000)
(
  cd "$ROOT/edge-vision-service"
  if [ ! -d .venv ]; then
    echo "Creating Python venv..."
    python3 -m venv .venv
    .venv/bin/pip install -r requirements.txt
  fi
  .venv/bin/python main.py 2>&1
) | prefix "edge" "35" &

# 2. Backend (port 8080)
(
  cd "$ROOT/backend"
  ./mvnw -q spring-boot:run 2>&1
) | prefix "backend" "34" &

# 3. Frontend (port 5173)
(
  cd "$ROOT/frontend"
  [ -d node_modules ] || npm install
  npm run dev 2>&1
) | prefix "frontend" "32" &

echo "Starting services... open http://localhost:5173 once the backend is up."
wait
