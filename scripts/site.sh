#!/bin/sh
# Builds the static test site into _site/: game at /src/, admin at /admin/, root redirects to the game.
# Runs the money tests and the admin check first, so a broken build never goes live.
set -e
cd "$(dirname "$0")/.."
node test/de-money-2026.test.js
mkdir -p dist && node scripts/check.js
rm -rf _site && mkdir -p _site
cp -r index.html .nojekyll src admin _site/
