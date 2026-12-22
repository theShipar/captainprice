#!/bin/sh
set -eu
cd "$(dirname "$0")"
(cd Game && node pack.cjs)
mkdir -p dist
cp "Captain Price VS Zombies.html" dist/index.html
