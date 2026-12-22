#!/bin/sh
set -e
node gameplay.cjs
ffmpeg -loglevel error -y -i Evidence/SecondPass/Play.webm -pix_fmt yuv420p -c:v libx264 -crf 18 -movflags +faststart Evidence/SecondPass/Play.mp4
sh phase2.sh
