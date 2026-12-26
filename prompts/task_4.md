# Task 4 (Tier 1): Multi-Part Bearing Block + Stepped Brass Shaft

```
You are solving a 3D CAD modeling benchmark task using the native Sculta CLI (`sculta`).

STRICT WORKSPACE & FAIRNESS RULES:
- Your assigned working directory is: `<TASK_DIR>`
- Work STRICTLY inside `<TASK_DIR>`. Do NOT list, read, or inspect `<SCULTA_REPO>` source code, `examples`, `tests`, `skills`, `docs`, or any sibling benchmark directories.
- To learn Sculta-Pipe syntax, topics, and CLI flags, run `sculta spec`, `sculta spec --topic <topic>`, and `sculta --help`.
- Use `units("mm")` in your script (all dimensions below are in millimeters).
- Save your final files directly in `<TASK_DIR>` with these exact filenames:
  1. `model.sculta` — final Sculta-Pipe script
  2. `model.glb` — exported 3D mesh (`--strict --critique --out model.glb`; add `--scene` for multi-part assemblies)
  3. `preview.png` — quad-view studio render (`--render preview.png --view quad --size 1024`; add `--scene` for multi-part assemblies)
- Before finishing, you MUST verify your final files with:
  - `sculta eval --strict --critique ...` (must exit 0 with `WT=ok`, `NM=0`, `B=0`, and zero `lint[...]` warnings)
  - `sculta inspect "<TASK_DIR>\model.glb"` (confirming exact bounding box, features, and part count)
- In your final reply, report: (a) summary of your final `inspect` dimensions/invariants, and (b) how many total `sculta.exe` CLI invocations and self-correction iterations you performed.

TASK 4 — Multi-Part Flanged Bearing Block + Stepped Shaft Assembly with Spatial `assert` Contracts
Design a 2-part mechanical assembly in millimeters (`units("mm")`) exported as TWO distinct named parts (`housing` and `shaft`) in a single `model.glb` using `--scene`:
- Part 1 (`housing`):
  - Pedestal block: 60 mm (X, -30..+30) x 40 mm (Y, -20..+20) x 44 mm (Z, 0..44), plus a wider rectangular base mounting flange at the bottom: 84 mm (X, -42..+42) x 40 mm (Y, -20..+20) x 8 mm (Z, 0..8) with two 6 mm diameter (radius 3 mm) vertical mounting holes at X = ±36, Y = 0.
  - Horizontal bearing bore along the Y axis passing completely through the pedestal block: diameter 22 mm (radius 11 mm), centered at X = 0, Z = 24 mm.
  - Material: dark anodized aluminum (`metallic >= 0.7`, dark gray/blue-gray).
- Part 2 (`shaft`):
  - Coaxial stepped cylindrical shaft along the Y axis centered at X = 0, Z = 24 mm:
    - Journal section: diameter 20 mm (radius 10 mm) spanning Y = -32..+32 mm (total length 64 mm, passing cleanly through the 40 mm wide housing bore with 1.0 mm radial clearance all around and zero intersection).
    - Shoulder collar: diameter 28 mm (radius 14 mm), length 8 mm, seated outside the `+Y` face of the housing with a `1.0 mm` axial clearance gap (so collar spans Y = +21..+29 mm; housing `+Y` face is at Y = +20 mm).
  - Material: polished brass (`metallic >= 0.85`, warm gold/brass color, `roughness <= 0.25`).
- Spatial `assert` contracts (check `sculta.exe spec --topic scene`):
  - Include explicit `assert` statements in `model.sculta` verifying that `housing` and `shaft` do NOT intersect and maintain positive clearance (`>= 0.9` mm or exact clearance check).
- CRITICAL: You MUST pass `--scene` to `sculta.exe eval` when exporting `model.glb` and rendering `preview.png` so BOTH `housing` and `shaft` appear as separate named parts in `model.glb`!

```
