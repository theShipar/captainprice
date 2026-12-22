#!/bin/sh
set -eu
node pack.cjs
node stress.cjs > Evidence/Correction/profile.json
node test.cjs '../Captain Price VS Zombies.html' > Evidence/Correction/regression.txt
node routes.cjs >> Evidence/Correction/regression.txt
node proof.cjs
ffmpeg -loglevel error -y -i Evidence/Correction/Motion.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 18 Evidence/Correction/Motion.mp4
