# Shared browser infrastructure notices

## `qsol-input.js`

The standard-gamepad reader is adapted under the Apache License 2.0 from
`modules/input/index.js` (`deadzone` and `FlightGamepad`) in
[QSOLKCB/VANILLAJS](https://github.com/QSOLKCB/VANILLAJS) at commit
`93ace342c11e2427ad82920c8965f16e91518fb7`.

Copyright 2026 QSOL–IMC / Trent Slade and contributors.

Adapted behaviour: standard-mapping pad selection, the rescaled deadzone and
neutral arming after a reset or a pad change. This repository's changes are
a classic-script/CommonJS wrapper for `file://` play, per-frame polling,
edge-detected buttons, digital d-pad/stick directions, and `linked`/`lost`
connection flags. No game-specific bindings, flight model or other VANILLAJS
modules are included. A copy of the Apache License 2.0 is available at
<https://www.apache.org/licenses/LICENSE-2.0>.

## Arcade Afterglow

Copyright 2026 QSOL–IMC / Trent Slade and contributors.
The original cuboid models are assembled using the VANILLAJS appearance
and cuboid stream modules. The texture data is the red channel of a
procedurally generated FPSJS — The First-Person Foundry surface atlas.
Both tools are distributed under the [Apache License 2.0](LICENSE).
FOUNDRY checks the geometry offline. No code from those authoring tools
is fetched by the games. See [the build receipt](../docs/forge.json)
for input and output hashes in the repository.

Authoring checkouts (Git object IDs)

- VANILLAJS `a44fba969df9af058d778e92fea87824ffb574f8`
- FPSJS `f0cc54bb5b9df01b3a65ea1c90f3cbedb43050e12c1107b0c112890bff8862e7` (SHA-256)
- FOUNDRY `366eeb755ec2dfcaad4fa8af287f48352a447064`
