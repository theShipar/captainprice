## Current build

Open the standalone **Captain Price VS Zombies.html** one folder above Game. Reload any already-open copy. Use **Operator** for the full figure and face inspection. Hold **Q** to see the fitted weapon previews. Point and release to equip an owned slot. Use **V** to switch cameras.

[Compare Price and the supplied turnaround](Evidence/Field/index.html) · [Operator rotation](Evidence/Field/Operator.mp4) · [Combat with sound](Evidence/Field/Combat.mp4) · [Test report](Evidence/Field/REPORT.md) · [Blender sources](Art/MANIFEST.md)

Run `node pack.cjs` to build, or `sh field-test.sh` to rebuild, record and test this revision with Playwright, desktop Chrome and FFmpeg. The new capture suite writes to Evidence/Field. Older capture and certification scripts apply to prior builds. Playing needs a current desktop browser with WebGL and gzip decompression. Use Chrome on the tested Mac.

# Captain Price VS Zombies

Open **Captain Price VS Zombies.html** in desktop Chrome with hardware acceleration enabled. This standalone build runs from disk and needs no network or installation. Use fullscreen for the best view. Choose a difficulty, then click Deploy. If the pointer is free, click the yard to capture it. Escape releases it.

## Survive Breakwater 09

Hold M for the full 136 × 60 metre map. West Freight and East Repair connect to the original central terminal. During combat press B for an immediate $120 frag or N for a $150 medkit. Purchases spend cash immediately, up to four grenades and three kits. Use G and H to consume them. Number row and keypad 1–8 select owned weapons. A locked slot shows its price and unlock wave. Each clear restores stamina and raises its maximum by five until 150. The clear banner reports gross earnings before purchases.

The expanded port, tactical map, resupply actions and impact particles live in expansion.js.

Move with WASD, sprint with Shift, crouch with C and jump or vault with Space. Move the mouse to aim, left-click to fire, hold right-click to sight in and press R to reload. Use G for grenades and H for a kit. V changes perspective. Tap Q for the previous weapon or hold Q and point to choose. The wheel and keys 1–8 use the same clockwise order. Scroll cycles owned weapons.

Five Drifters pay $450. After the last kill, walk right of the starting point to the glowing green cross and press E within three meters. Select Breach 12 and buy it before the 25-second countdown ends. Use Back to return to the yard. Holding Enter for one second starts the next wave early. The shop sells ammunition for the highlighted weapon. Parts belong to individual guns. Removing a part is free. A full reserve can prevent downsizing.

Settings and best scores use browser-local storage, which can vary by file location and browser profile. Purchases and cash last one run.

## Editable project

Open index.html to run the multi-file source. Change rules.js for balance, game.js for simulation, ui.js and game.css for controls and presentation, scene.js and port.js for geometry, rigs, lighting and materials. The procedural geometry is the editable model source. No external model service or game server is involved.

Run these commands from Game with Node 22 or later. Building needs only Node. Browser tests also need Playwright on the module path and Google Chrome.

```sh
node pack.cjs
node test.cjs "../Captain Price VS Zombies.html"
node routes.cjs
node record.cjs
```

pack.cjs embeds the scripts, fonts, surface maps and losslessly compressed GLBs. The browser inflates the GLBs before building the scene. field.js renders the preparation area, motion.js drives Price and the radial selector, actors.js binds surfaces and infected locomotion, mix.js synthesizes the sound and ordnance.js simulates blast particles. Keep the source JPGs under surfaces. maps.js is generated. The browser tests write temporary screenshots under /tmp. The recording uses Playwright and FFmpeg. On this Mac the runtime module path is $HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules. Set NODE_PATH to that directory when using the bundled runtime.

## Credits

Three.js 0.160.1 and its RoundedBoxGeometry helper are MIT licensed. See LICENSE-three.txt. Base color and OpenGL normals are from Poly Haven under CC0.

- https://polyhaven.com/a/asphalt_02
- https://polyhaven.com/a/concrete_wall_004
- https://polyhaven.com/a/rusty_metal_02
- https://polyhaven.com/a/weathered_brown_planks
- https://polyhaven.com/license

The game models, environment assembly, shaders, interface and synthesized sound effects were authored for this build. The supplied local studies and concept images guided the design and are excluded from the HTML package. The private account originals were unavailable. See PROGRESS.md for the validation scope.

## First encounter visual correction

The latest [review and test report](Evidence/Correction/REPORT.md) supersedes the initial evidence for the worker, Vektor, hand rig, portrait, and renderer measurements. [Compare the builds](Evidence/Correction/Compare.html) and see [asset provenance](Art/MANIFEST.md). The previous screenshots and video directly inside Evidence document the earlier build.

After editing Art/build.py, regenerate with Blender 5.3 from Game. This replaces generated assets and the Blender scene. If editing the .blend manually, export the individual selected collections instead. Keep the original object names and root transforms.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P Art/build.py
node pack.cjs
node compare.cjs
node review.cjs
sh verify.sh
```

The standalone HTML includes the GLBs via generated models.js. The verification scripts use Node, Playwright, Chrome and FFmpeg. compare.cjs writes the new stills, review.cjs verifies the comparison images and exports three animation clips. The historical before captures are preserved separately. verify.sh reruns the render profile, gameplay regression, route checks and silent motion recording. Use a fresh Chrome tab or reload the open local file after building.

[Anton](https://github.com/google/fonts/tree/main/ofl/anton) and [Barlow Condensed](https://github.com/google/fonts/tree/main/ofl/barlowcondensed) are bundled locally. The SIL Open Font License texts are included in fonts and in the standalone file.

The health panel shows Price, health, stamina and cash. Watch the kill counter under the wave number. At a quarter magazine the low-ammo warning appears. Press R to reload and follow the countdown. Escape opens the pause menu with a custom cursor and remappable controls.
