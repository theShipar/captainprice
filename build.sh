#!/bin/sh
set -eu
cd "$(dirname "$0")"
(cd Game && node pack.cjs)
