#!/bin/bash
cd /home/claude/dmh-web && npx --no-update-notifier esbuild src/main.js --bundle --format=iife --target=es2020 --outfile=/tmp/w33/dist/game.js --log-level=warning 2>&1 | head -20; node /home/claude/spin-shot/tests/undef.mjs /home/claude/dmh-web/src | tail -2
