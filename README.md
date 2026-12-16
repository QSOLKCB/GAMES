# QSOL-IMC GAMES

[**Play all ten browser games on GitHub Pages →**](https://qsolkcb.github.io/GAMES/)

Choose a game and use its start button. For the best experience use a desktop browser with WebGL enabled. Use **‹ Arcade** to return to the collection. The Windows edition of Ternary Drift remains a separate native build.

Every project is designed for local, offline play with no account or telemetry. Runtime and build requirements are documented per project.

## Games

| Game | Runtime | Status | Launch / build |
|---|---|---|---|
| [SOVEREIGN LATTICE](SOVEREIGN_LATTICE/) | Offline native Three.js/WebGL | Turn-based 4X: explore, colonize, research, design ships, conquer; moddable `.TXT` data | [Play](https://qsolkcb.github.io/GAMES/SOVEREIGN_LATTICE/) · [`index.html`](SOVEREIGN_LATTICE/index.html) |
| [LATTICE CORSAIR](LATTICE_CORSAIR/) | Offline native Three.js/WebGL | Real-time space trading and combat in SOVEREIGN LATTICE's galaxy at war; moddable `.TXT` data | [Play](https://qsolkcb.github.io/GAMES/LATTICE_CORSAIR/) · [`index.html`](LATTICE_CORSAIR/index.html) |
| [SIGNAL BREACH](SIGNAL_BREACH/) | Offline Three.js + Rust/Wasm | Playable tactical twin-stick shooter | [Play](https://qsolkcb.github.io/GAMES/SIGNAL_BREACH/) · [`index.html`](SIGNAL_BREACH/index.html) |
| [CARTRIDGE ZERO: Seven Signals](CARTRIDGE_ZERO/) | Offline native Three.js/WebGL | Polished deterministic seven-game anthology | [Play](https://qsolkcb.github.io/GAMES/CARTRIDGE_ZERO/) · [`index.html`](CARTRIDGE_ZERO/index.html) |
| [VECTOR ZERO](VECTOR_ZERO/) | Offline native Three.js/WebGL | High-visibility deterministic 6DOF shooter | [Play](https://qsolkcb.github.io/GAMES/VECTOR_ZERO/) · [`index.html`](VECTOR_ZERO/index.html) |
| [BLACKSTAR AGA](BLACKSTAR_AGA/) | Offline native Three.js/WebGL | Four-mission FPS with expanded arsenal and opposition | [Play](https://qsolkcb.github.io/GAMES/BLACKSTAR_AGA/) · [`index.html`](BLACKSTAR_AGA/index.html) |
| [PIXEL WARFRONT: Deterministic Command](PIXELWARFRONT/) | Offline native Three.js/WebGL | Polished deterministic RTS | [Play](https://qsolkcb.github.io/GAMES/PIXELWARFRONT/) · [`index.html`](PIXELWARFRONT/index.html) |
| [SEEDSTORM: Deterministic Strike](SEEDSTORM/) | Offline native Three.js/WebGL | Polished deterministic vertical shooter | [Play](https://qsolkcb.github.io/GAMES/SEEDSTORM/) · [`index.html`](SEEDSTORM/index.html) |
| [INERTIA ZERO](SUBSPACE/) | Offline native Three.js/WebGL | Near-Newtonian arena combat with layered hull skins and liveries | [Play](https://qsolkcb.github.io/GAMES/SUBSPACE/) · [`index.html`](SUBSPACE/index.html) |
| [TERNARY DRIFT — Web Edition](TERNARYDRIFT/web/) | Offline Three.js / HTML / CSS / JavaScript | Playable space-trading and combat sandbox | [Play](https://qsolkcb.github.io/GAMES/TERNARYDRIFT/web/) · [`index.html`](TERNARYDRIFT/web/index.html) |
| [TERNARY DRIFT — Native Edition](TERNARYDRIFT/) | C99 / Win32 | Playable floppy-sized vertical slice | [Build and run `TERNARY.EXE`](TERNARYDRIFT/README.md#build) |

## Arcade Afterglow

Pick **Daily seed** in the arcade to fill each new game's editable seed with the same UTC date. Share the resulting game link and match the difficulty, game mode and other setup choices to compare runs. The normal launch buttons still work without a daily seed.

Earn **three stars per title**. Click the gold challenge to cycle through the goals. A goal can be completed while another is displayed. Counts come from a single run or career, and completed stars stay earned. The five input-replay games only award stars during live play. Use **Guide** to toggle navigation and coaching cues. Fullscreen appears when the browser supports it.

Stars and guide preferences use local browser storage. They stay separate from game saves and replay files. If storage is blocked, stars last only while the game page stays open. Some browsers also isolate local files from one another. Use the same Pages origin or local server for a shared total across all ten games.

| Game | What to try |
|---|---|
| Blackstar AGA | Follow cyan floor arrows and the map route to the cipher, guards or exit. Open doors as you reach them. |
| Vector Zero | Follow the diamond trail. The HUD calls out vertical turns and changes target after the last core. |
| Cartridge Zero | Check the launch angle and return path in Prism Break. **T** toggles auto-fire in all seven programs. |
| Seedstorm | Hold **Shift** to compare the hitbox and graze radius. **T** toggles auto-fire. Pausing clears it. |
| Pixel Warfront | **H** sends idle drones to nearby flux, **Q** selects combat units. Watch the wave timer. |
| Inertia Zero | Hold **B** to turn and brake. A red ring predicts contact within 0.8 seconds of coasting. |
| Lattice Corsair | **N** selects the nearest station, cycles the others, then restores route guidance. **J** engages autopilot. |
| Sovereign Lattice | Follow the gold survey markers. **N** cycles uncharted neighbours without issuing orders. |
| Signal Breach | Follow the gold bearing to the nearest unsecured relay, then extraction. Watch the outer capture meter. |
| Ternary Drift Web | Select cargo to compare the current buy price with the next system's sale quote. Prices can change during flight. |

### Art and verification

The games load the checked-in [model and texture data](shared/arcade-kit.js) and [shared material code](shared/afterglow.js) locally. The models use VANILLAJS cuboids, the atlas comes from FPSJS and FOUNDRY checks each triangulated model against the compact profile. The budget applies to individual models, not whole levels or frame rates.

Run `bun tests/afterglow.test.js` to check asset hashes, route finding, challenge persistence and blocked storage. For optional regeneration, place the three [pinned source checkouts](shared/NOTICE.md) alongside GAMES and run `bun scripts/forge.mjs`. Add `--check` to compare the outputs and [build receipt](docs/forge.json) without writing files.

## Running locally

### Download and play the browser games

1. On the repository page, click the green **Code** button, then **Download ZIP**.
   You can also [download the source ZIP directly](https://github.com/QSOLKCB/GAMES/archive/refs/heads/main.zip).
2. Extract the **entire ZIP**. This normally creates a folder named `GAMES-main`.
   Keep its folders together, including `vendor` and `shared`; the games load
   local files from them. Do not open the HTML from inside the ZIP or copy it out alone.
3. In the extracted folder, open the game's `index.html` listed in the table above
   with a modern desktop browser. If it opens in a text editor, right-click it
   and choose **Open With** your browser.
4. Use the game's start button and its displayed controls. After downloading,
   the browser games need no installation, compilation, server, or internet connection.

For the full offline launcher, open the extracted root `index.html`. The **Play** links above launch the hosted versions.
Three.js is included under [`vendor/three/`](vendor/three/) so play never needs a CDN.

### Ternary Drift web edition

After extracting the ZIP, open **`GAMES-main/TERNARYDRIFT/web/index.html`** in a
desktop browser with WebGL enabled. Enter a universe seed or keep the default,
then click **INITIALISE FLIGHT**. You start docked: trade or accept a contract,
then press **L** or click **LAUNCH** to leave the station. Click **AUDIO OFF** to
enable sound.

The web edition includes seeded systems, inertial flight, trading, cargo,
contracts, upgrades, combat, salvage, jump gates, and synthesized sound.
See the [web edition guide and controls](TERNARYDRIFT/web/README.md).

### Native Windows edition

The source ZIP also includes the native Ternary Drift source. Follow its
[build instructions](TERNARYDRIFT/README.md#build) to create `TERNARY.EXE`.
That target uses Win32, a software framebuffer, and `waveOut`; its native payload
contains no HTML, JavaScript, WebAssembly, SDL, or external game runtime.

## Gamepad support

BLACKSTAR AGA, VECTOR ZERO, SEEDSTORM, CARTRIDGE ZERO, INERTIA ZERO,
SOVEREIGN LATTICE and LATTICE CORSAIR read standard-mapping gamepads through [`shared/qsol-input.js`](shared/qsol-input.js), adapted from the
input module of [QSOLKCB/VANILLAJS](https://github.com/QSOLKCB/VANILLAJS)
(Apache-2.0, see [`shared/NOTICE.md`](shared/NOTICE.md)). Sticks use a rescaled
deadzone; a pad must return to neutral after connecting, launching, pausing or
resuming before it acts; Start launches, pauses and confirms prompts; and losing
an armed pad pauses live play. Pad input is folded into each game's recorded
input words, so replays and state digests stay deterministic. Per-game bindings
are in each game's README. INERTIA ZERO also uses the reader's analog trigger
values as a throttle. SIGNAL BREACH keeps its own gamepad handling.

## Shared rendering boundary

All ten browser titles use Three.js for their **primary gameplay world**.
The six former Canvas games now use one existing gameplay canvas, a WebGLRenderer,
a Scene and a game-specific camera. Their simulation state drives native meshes,
instanced geometry and world-space effects; there is no Canvas gameplay renderer,
decorative second canvas, or Canvas texture wrapped in a plane.

The shared native infrastructure in [`shared/qsol-native.js`](shared/qsol-native.js)
handles GPU batches, resize, pixel ratio, reduced motion, context recovery and
resource disposal. Each game's `renderer.js` owns its visual design and the mapping
from authoritative state to scene entities. HTML HUDs and SVG tactical maps remain
conventional interface elements. No 2D canvas is used by these six games.

See [the per-game audit and migration architecture](docs/NATIVE_RENDERING.md)
for scene inventories, camera choices, validation commands and the removal test.
SIGNAL BREACH and Ternary Drift's web edition retain their existing native Three.js
renderers. The native Windows edition remains a separate software-rendered target.

## GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) packages the launcher, game runtimes, data, licences and local dependencies. Pull requests check links and paths. Pushes to `main` publish the site. To preview the project subpath locally, run these commands with an empty output directory and open [the local launcher](http://127.0.0.1:8000/GAMES/).

```sh
python3 scripts/package_pages.py _site/GAMES
python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
```

## License

Code in this repository is available under the [MIT License](LICENSE). Individual projects may include additional independent-implementation or third-party notices in their own documentation.
