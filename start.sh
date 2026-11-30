#!/usr/bin/env bash
# One-command local launcher: installs what is missing, builds the frontend if needed,
# starts the Python ML engine and the backend (which also serves the website).
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

command -v node >/dev/null || { echo "Node.js 22.5+ is required (https://nodejs.org)."; exit 1; }
command -v python3 >/dev/null || { echo "Python 3 is required."; exit 1; }
NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
[ "$NODE_MAJOR" -ge 22 ] || { echo "Node 22.5+ needed for the built-in SQLite (you have $(node -v))."; exit 1; }

# 1. backend/.env with a fresh random JWT secret on first run
if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  node -e "
    const fs=require('fs'), p='backend/.env';
    fs.writeFileSync(p, fs.readFileSync(p,'utf8').replace(/^JWT_SECRET=.*$/m, 'JWT_SECRET='+require('crypto').randomBytes(32).toString('hex')));"
  echo "Created backend/.env"
fi

# 2. dependencies
[ -d backend/node_modules ] || (cd backend && npm install --no-audit --no-fund)
[ -d frontend/node_modules ] || (cd frontend && npm install --no-audit --no-fund)

# 3. build the frontend when missing or older than the source
if [ ! -f frontend/dist/index.html ] || find frontend/src frontend/index.html -newer frontend/dist/index.html | grep -q .; then
  echo "Building frontend..."
  (cd frontend && npm run build)
fi

# 4. ML engine in the background, backend in the foreground
python3 ml/app.py --server --port 5001 &
ML_PID=$!
trap 'kill $ML_PID 2>/dev/null' EXIT INT TERM
cd backend
node src/server.js
