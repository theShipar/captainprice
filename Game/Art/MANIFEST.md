## Captain Price source and browser checks

The current operator is in [Price.blend](Price.blend) and [Price.glb](Price.glb). The older combined Breakwater scene predates this operator. The first-person glove asset remains separate.

From Game, rebuild the operator alone with Blender 5.3 and Node. The JPEG materials are included. To regenerate them first, run `python3 pigment.py` and `python3 fabric.py` inside Art with NumPy and Pillow installed. The offline relief analysis reads local contrast from the facial study for the skin and groom. It needs the original file in References. No reference sheet is required at runtime.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b -t 4 --factory-startup --python-exit-code 1 -P Art/build.py -- --price-only
node pack.cjs
node field-orbit.cjs
node field-studio.cjs
node field-check.cjs full
```

The checks require Playwright, Chrome and FFmpeg. [Operator captures](../Evidence/Field/index.html) include the live lobby, uniform and five face angles. Price.jpg and study.jpg use the same skinned geometry with dedicated comparison cameras and lights. The latter two are diagnostic renders. The real-time game binds the cloth shader and facial roughness in actors.js. The Blender viewport uses a simpler material response.

Price has 482,954 indexed triangles and 29 joints. portrait.py defines the face, groom, eyelids, ears and continuous neck. tailoring.py and price.py define clothing and gear. contact.py bakes short-range visibility into the vertices. The HUD and pause screen use the supplied Price-keyart.png embedded by pack.cjs. A rig capture serves as fallback.

## Other character and weapon assets

[Props.blend](Props.blend) contains the current weapon collections. To regenerate them, use the Blender command above with `--props-only` in place of `--price-only`, then run `node pack.cjs`. Source geometry includes armory.py and finish_props.py. The current model assets are losslessly gzipped in models.js. field-regression.cjs checks the decoded bytes against all 22 GLBs.


This pass supersedes the earlier binding table below. All assets are authored in Blender 5.3 through build.py, price.py, infected.py and armory.py. Breakwater.blend contains collections at their common origin. Isolate a single collection when editing. The standalone build embeds the following GLBs through models.js.

- Price.glb uses the skinned operator for the lobby, operator viewer and world. Gloves.glb supplies the local first-person sleeves and fingers. motion.js drives the upper and lower body. actors.js binds the skin and materials.
- Drifter0, Drifter1, Drifter2, Rush, Skitter, Bloat, Spitter, Bulwark, Howler, Blink, Leech and Titan are individual GLBs. Each instance has its own mixer and skeleton. The procedural stride, knee solve, windup and reaction code is in actors.js and motion.js.
- Vektor, Mako, Breach, Goliath, Reactor, Kite, Kestrel and Tempest are separate GLBs. Gameplay and preview models share their geometry. The wheel uses a separate offscreen renderer. Body, feed and moving receiver components remain editable. The game supplies optics, attachment details, recoil and spent cases.
- [Earlier evidence and limitations](../Evidence/SecondPass/REPORT.md) cover the previous revision.

## Historical first-pass notes

# Breakwater art manifest

All coordinates in the authoring script are metres, +Y up, forward −Z. Blender 5.3 exports GLB 2.0. Breakwater.blend holds the authoring collections at their common origin. Isolate the collection you want to edit. build.py is the procedural source and regenerates all five assets and the .blend file. Back up manual Blender changes before regenerating.

| Runtime role | Data and binding | Rig and materials |
|---|---|---|
| Wave-one Drifter and subsequent Drifter spawns | Drifter0.glb, Drifter1.glb, Drifter2.glb via game.js spawn → actors.js worker | 27 bones per instance, shared indexed geometry and materials, independent skeleton and AnimationMixer. Torn orange outer layer, undershirt, work boots, hard hat, skin, recessed eyes, amber pupils. |
| Local first-person arms | Gloves.glb via loadModels and poseGloves | Two skinned forearms, 26 bones in total. Opposing thumbs, fingertips, seams, reinforcements, woven navy cuffs. PrimaryGrip attaches the weapon to PalmR. Left wrist translation follows SupportGrip in weapon space with a reload offset. |
| Starting weapon and inspection | Vektor.glb via scene.js gunMesh → actors.js vektor | Beveled receiver, diagonal handguard openings, magazine and bolt. Hard surfaces use the existing procedural optic and attachments. Magazine and bolt are transformed by the gameplay timeline. |
| Operator | Existing scene.js rig and portrait | Original joint groups remain in lobby and shoulder view. The HUD portrait is disabled. |
| Other weapons and enemy types | Existing scene.js and port.js | Legacy assets remain until the first visual review. |

Strides are authored in actors.js as timed quaternion tracks. Art/Stagger0.json through Stagger2.json are exported Three.js AnimationClip data. Distance-driven leg placement, lunge, flinch and hand motion are procedural overlays in actors.js. The GLBs store the bind pose and skin weights. Playback requires the corresponding runtime tracks. No automatic LOD selector or replacement primitive fallback is active for the new assets.

All new geometry and clips were authored for this project. The Blender script also authors the base-color palette and UV layouts. Material names encode six-digit RGB. Runtime material settings and wear masks are in actors.js. The existing surfaces/ folder contains the Poly Haven CC0 base color and OpenGL normal maps. The new materials use rusty_metal_02 as a weathering layer with the original palettes. No external character model, stock animation or study texture is embedded. Three.js and the bundled GLTFLoader and SkeletonUtils code use the MIT license in LICENSE-three.txt. loader.js is an adapted classic-script bundle for these self-contained indexed triangle GLBs.
