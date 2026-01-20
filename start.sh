#!/bin/bash
# ...existing code from start.sh...
echo "This is the start script."
#!/bin/bash

cd "$(dirname "$0")"

echo "Starting FocusFlow..."

if [ ! -d "node_modules" ]; then
    echo "First run detected. Installing dependencies..."
    npm install || exit 1
fi

echo "Launching application..."

# Abrir o navegador após alguns segundos
(
  sleep 3
  xdg-open http://localhost:3000
) &

# ⚠️ IMPORTANTE: sem &
npm run dev
