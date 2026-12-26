# Task 5 (Tier 2): 4:1 Compound Epicyclic Planetary Gearbox Actuator

```
You are solving a Tier-2 (Advanced Mechanism / Useful 3D Asset) CAD modeling benchmark task using the native Sculta CLI (`sculta`).

STRICT WORKSPACE & FAIRNESS RULES:
- Your assigned working directory is: `<TASK_DIR>`
- Work STRICTLY inside `<TASK_DIR>`. Do NOT list, read, or inspect `<SCULTA_REPO>` source code, `examples`, `tests`, `skills`, `docs`, or any sibling benchmark directories.
- To learn Sculta-Pipe syntax, advanced topics, and CLI flags, run `sculta spec`, `sculta spec --topic patterns`, `--topic curves`, `--topic deform`, `--topic scene`, `--topic stdlib`, and `--help`.
- Use `units("mm")` in your script (all dimensions below are in millimeters).
- Save your final files directly in `<TASK_DIR>` with these exact filenames:
  1. `model.sculta` — final Sculta-Pipe script
  2. `model.glb` — exported multi-part 3D scene (`--strict --critique --scene --out model.glb`)
  3. `model.3mf` — 3D-printable multi-object manufacturing export (`--out model.3mf` alongside `--out model.glb`, with `--scene`)
  4. `preview.png` — quad-view studio render (`--render preview.png --view quad --size 1024 --scene`)
- CRITICAL: Always pass `--scene` to `sculta.exe eval` when exporting and rendering multi-part assemblies so ALL named parts export with distinct materials and hierarchy intact.
- Before finishing, you MUST verify your final files with:
  - `sculta eval --strict --critique --scene ...` (must exit 0 with `WT=ok`, `NM=0`, `B=0` on EVERY part, all `assert` contracts passing, and zero unresolved `lint[...]` warnings)
  - `sculta inspect "<TASK_DIR>\model.glb"` (confirming exact part count, bounding box, and watertightness)
- Visually inspect `preview.png` (if your environment supports image reading) and refine proportions/clearances if needed.
- In your final reply, report: (a) summary of your final `inspect` parts, bounding box, and `assert` clearance/kinematic results, and (b) total `sculta.exe` CLI invocations and self-correction iterations.

TASK 5 — 4:1 Compound Epicyclic Planetary Gearbox Actuator (6 Named Parts + Printable .3mf + Meshing Contracts)
Design a functional, 3D-printable robotics planetary gear reducer (`module m = 1.5 mm`) with 6 distinct named parts exported together with `--scene`:
- `ring_housing`: Flanged stator housing resting flat on `Z = 0` (`outer body Ø72 mm`, total height `14 mm`, closed `3 mm` bottom floor with central Ø14 mm input shaft opening, plus 4 radial mounting ears at 45°/135°/225°/315° with counterbored M3 bolt holes on an `86 mm` bolt circle). Cut **`36` internal involute gear teeth (`z_r = 36, m = 1.5`)** inside the `Z = 3..13 mm` gear chamber (apply realistic radial backlash/clearance scaling when cutting internal teeth so planet tooth tips do not interfere!). Material: dark anodized aluminum.
- `sun_gear`: Central **`12`-tooth involute sun gear (`z_s = 12, m = 1.5, h = 9 mm`, spanning `Z = 3.5..12.5 mm`)** with an anti-rotation **D-bore** input socket (`Ø6 mm` bore with flat). Material: polished brass.
- `planet_1`, `planet_2`, `planet_3`: Three **`12`-tooth involute planet gears (`z_p = 12, m = 1.5, h = 9 mm`, spanning `Z = 3.5..12.5 mm`, `Ø5 mm` center bore)** placed at `120°` intervals (`0°, 120°, 240°`) on the `18.0 mm` pitch radius (`m * (z_s + z_p) / 2 = 18.0 mm`), properly phase-rotated around Z so every planet meshes cleanly with BOTH `sun_gear` and `ring_housing` with zero tooth-to-tooth collision. Material: satin hardened steel.
- `planet_carrier`: Upper rigid 3-arm output carrier spider (`Z = 13.0..17.0 mm`) with 3 downward Ø4.5 mm axle pins (`Z = 3.5..13.0 mm`, leaving `0.25 mm` radial print clearance inside each Ø5 mm planet bore) and a coaxial top **D-shaft** output boss (`Ø10 mm` with flat, `Z = 17.0..26.0 mm`). Material: brushed titanium/silver aluminum.
- Mandatory `assert` contracts in `model.sculta`:
  - `assert clearance(sun_gear, planet_1) >= 0.02`, `assert clearance(sun_gear, planet_2) >= 0.02`, `assert clearance(sun_gear, planet_3) >= 0.02`
  - `assert clearance(ring_housing, planet_1) >= 0.02`, `assert clearance(ring_housing, planet_2) >= 0.02`, `assert clearance(ring_housing, planet_3) >= 0.02`
  - `assert clearance(planet_carrier, ring_housing) >= 0.2` and `assert clearance(planet_carrier, planet_1) >= 0.15`

```
