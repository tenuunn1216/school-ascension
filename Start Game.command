#!/bin/bash
# Double-click to play. Keep the window open while you play; close it to stop.
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if ! command -v node >/dev/null; then echo "Node.js is missing. Install it from https://nodejs.org (choose LTS), then double-click this file again."; read -r -p "Press Enter to close."; exit 1; fi
if curl -s --max-time 2 http://localhost:5199 | grep -q "School Ascension"; then echo "The game is already running."; open http://localhost:5199; exit 0; fi
[ -d node_modules ] || { echo "First start: downloading the game's libraries..."; npm install || { read -r -p "The download failed. Check the internet and press Enter."; exit 1; }; }
( for _ in $(seq 60); do sleep 0.5; curl -s --max-time 1 http://localhost:5199 >/dev/null && { open http://localhost:5199; break; }; done ) &
npm run dev
read -r -p "The game has stopped. Press Enter to close."
