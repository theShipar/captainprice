# Captain Price VS Zombies

[Play in your browser](https://captainprice.vercel.app) · [Controls](#controls) · [Build locally](#build-locally) · [Character pipeline](Game/Art/MANIFEST.md)

![Captain Price opening tribute](docs/briefing.jpg)

Survive the night shift at **Breakwater 09**. Fight through the cargo lanes, take the high ground at Customs and spend your earnings between waves. Eight weapons, two camera modes and a growing mix of infected share one desktop browser build.

## First deployment

Use a current browser with WebGL and gzip decompression support. Play with a mouse and keyboard or use the landscape touch layout on a phone. The opening tribute appears before the main download (about 45 MiB before HTTP compression). Five field tips rotate while the game loads. Progress tracks downloaded bytes, then model preparation. A fast connection can skip later tips. Select **Deploy** and click the game to capture your mouse. Progress records and preferences stay in the current browser profile.

The Vektor uses a four-line crosshair, the Mako uses an open-top sight and both shotguns use a segmented spread ring. Movement and recoil open the reticle. Aiming tightens it.

Fallen infected stay in the yard through the wave. The last takedown briefly slows the action, then the bodies break into ash. The 25-second supply break begins after the ash clears. Listen for five ticks before the next wave, including while shopping.

Watch the ammunition panel. The warning appears at a quarter magazine. Buy supplies during combat with **B** and **N**, then use **G** and **H** when you need them. After the dissolve, open Supply anywhere on the map or hold Enter to start the next wave. Starting in Wave 11, Pause → Supply freezes combat while you shop. Back returns to Pause. Select Resume to continue.

## Weapon presets

Open Loadout and select any weapon to set up to three compatible parts. Tap an active part to remove it. Selecting another item for the same slot replaces the first. Reset to factory clears that weapon's preset. Presets are saved in this browser for new runs and apply when you acquire the weapon. They do not unlock weapons. Mid-run purchases apply to the current run only.

- **Optics** change the sight picture when aiming. Each weapon has a distinct default.
- **Suppressor** reduces the shot sound and removes muzzle flash. **Compensator** reduces recoil. These share a muzzle slot.
- **Laser** adds a green indicator and reduces hip-fire spread.
- The weapon wheel dims unowned gear. Release over a locked slot to keep your current weapon.

| Combat | Loadout |
| --- | --- |
| ![Health and low ammo](docs/warning.jpg) | ![Weapon bench](docs/bench.jpg) |

## Controls

### Phone and tablet

Turn the phone sideways. When portrait orientation is locked, the game rotates inside the page. On devices with limited graphics memory, close other tabs before playing.

![Touch controls](docs/mobile.jpg)

| Gesture | Action |
| --- | --- |
| Drag left stick | Move. Push forward to the edge to sprint |
| Swipe right side | Look around |
| Hold large orange reticle and slide | Fire while tracking |
| Tap small reticle / circular arrow | Toggle aim / reload |
| Tap up / down arrow | Jump or vault / toggle crouch |
| Tap weapon / hold and slide | Swap / select from weapon wheel |
| Tap grenade or kit / hold during a wave | Use item / buy another |
| Tap radar / eye / pause | Toggle map / camera / pause |
| Tap Supply between waves / hold Skip | Shop / end the break |

### Desktop

| Default | Action |
| --- | --- |
| W A S D · Shift · C | Move · sprint · crouch |
| Space | Jump or vault |
| Left mouse · right mouse | Fire · aim |
| R | Reload |
| 1–8 · mouse wheel | Select an owned weapon · cycle weapons |
| Hold Q | Point at a weapon and release to equip |
| G · H | Throw a frag · use a medkit |
| B · N | Buy a frag ($120) · buy a kit ($150) |
| E · hold Enter | Open Supply anywhere between waves · skip the break |
| M · V | Tactical map · change camera |
| Esc | Pause or return |

While in Supply, press the supply key again or click Back to return with mouse look active.

Open **Controls & Settings** from pause to adjust key bindings, sensitivity, field of view, HUD scale, sound, captions, camera shake and flash.

## Build locally

Install Node.js 22 or newer. From the repository root run

```sh
sh build.sh
```

Open **Captain Price VS Zombies.html** directly for offline play. To test the hosted layout, run `python3 -m http.server 8080 --directory dist` and open [localhost](http://localhost:8080).

The build uses Node's built-in modules. It regenerates the model and texture bundles and embeds them with the code, fonts and license notices in a single offline HTML file. For web hosting, publish the entire dist directory. Its index loads versioned scripts in parallel. Edit the source files in **Game** and rebuild to apply changes.

## Project map

| Location | Purpose |
| --- | --- |
| Game/game.js · rules.js | Movement, collision, pursuit, combat and wave rules |
| Game/scene.js · port.js · expansion.js | Yard geometry, routes and tactical map |
| Game/ui.js · combat-ui.js · game.css | Menus, weapon wheel and combat feedback |
| Game/mix.js · motion.js · ordnance.js | Audio, character motion and effects |
| Game/Art · surfaces · fonts | Models, source art, materials and type |
| Game/pack.cjs | Offline packager |

## Verification

Install desktop Chrome and Playwright for the browser checks. Run these from the root after building.

```sh
npm install --no-save --package-lock=false playwright
cd Game
mkdir -p Evidence/Field
node mobile-test.cjs
node briefing-test.cjs
node routes.cjs
node yard-test.cjs
node alert-test.cjs
node wave-test.cjs
node weapon-test.cjs
node kit-test.cjs
node field-regression.cjs
```

Review both stair approaches, zombie pursuit, fence openings and wave cleanup. Inspect the warning and reload captures in **Game/Evidence/Field**. The layout checks cover four desktop sizes at 100% and 125% HUD scale. The extended capture suite (`sh field-test.sh`) also uses FFmpeg.

## Publish

Production is a static Vercel deployment. From a clean checkout, run `sh build.sh`, then `cd dist`, link the existing **captainprice** project with `vercel link --project captainprice` and run `vercel deploy --prod`. Verify the live game after each release. Git pushes and production releases are separate.

## Credits and rights

[Three.js](Game/LICENSE-three.txt) uses the MIT license. [Anton](Game/fonts/OFL-anton.txt) and [Barlow Condensed](Game/fonts/OFL-barlowcondensed.txt) use the SIL Open Font License. Environment textures include [Poly Haven](https://polyhaven.com/) CC0 materials. Character artwork and third-party names remain subject to their respective owners' rights. This is an independent fan project.
