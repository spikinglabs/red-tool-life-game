#!/bin/sh
# Builds the upload ZIP for the Xiaohongshu 小工具 platform: one entry index.html at the root,
# scripts as external files, everything local. Output: dist/yongchuang-deguo.zip
set -e
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist
node test/de-money-2026.test.js
node scripts/check.js
(cd src && zip -qr -X ../dist/yongchuang-deguo.zip index.html style.css data.js life.js de-money-2026.js money.js fp.js game.js fonts)
unzip -l dist/yongchuang-deguo.zip
