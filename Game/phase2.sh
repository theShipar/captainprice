#!/bin/sh
set -e
node showcase.cjs
node turntable.cjs
node test.cjs '../Captain Price VS Zombies.html' > Evidence/SecondPass/regression.txt
node routes.cjs >> Evidence/SecondPass/regression.txt
node stress.cjs > Evidence/SecondPass/profile.json
