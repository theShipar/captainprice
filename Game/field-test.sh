#!/bin/sh
set -eu
mkdir -p Evidence/Field
node pack.cjs
node alert-test.cjs
node wave-test.cjs
node weapon-test.cjs
node kit-test.cjs
node field-regression.cjs
node yard-test.cjs
node field-orbit.cjs
node field-studio.cjs
node field-check.cjs full
node field-motion.cjs
node test.cjs '../Captain Price VS Zombies.html' > Evidence/Field/combat.log
node routes.cjs >> Evidence/Field/combat.log
node stress.cjs > Evidence/Field/profile.json
cat Evidence/Field/combat.log Evidence/Field/profile.json
