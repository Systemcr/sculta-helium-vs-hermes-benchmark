# Task 3 (Tier 1): Smooth SDF Organic-Mechanical Gimbal L-Bracket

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

TASK 3 — Smooth SDF Organic-Mechanical Gimbal L-Bracket
Design a watertight load-bearing L-bracket in millimeters (`units("mm")`) using Sculta's C1 smooth SDF boolean operations (`smooth_add` / `smooth_cut` — check `sculta.exe spec --topic deform`):
- Horizontal base arm: 60 mm (X, spanning 0..60 mm) x 36 mm (Y, centered -18..+18 mm) x 8 mm (Z, spanning 0..8 mm).
- Vertical upright arm: 8 mm thick (X, spanning 0..8 mm) x 36 mm (Y, centered -18..+18 mm) x 60 mm tall (Z, spanning 0..60 mm), meeting the horizontal arm at the `-X` corner.
- Structural reinforcement rib / diagonal gusset centered in Y (`~6–8 mm` thick) connecting the inner horizontal and vertical faces, smoothly blended into the L-bracket arms using `smooth_add(...)` so the arm-to-arm and gusset transitions have smooth organic C1 fillets while keeping overall bounding box close to `60 x 36 x 60 mm`.
- Two mounting bolt through-holes in the horizontal base arm: diameter 8 mm (radius 4 mm) at (X=42, Y=+10) and (X=42, Y=-10), cleanly piercing vertically through the base.
- One horizontal pivot bore through the upper vertical arm: diameter 12 mm (radius 6 mm) along the X axis, centered at (Y=0, Z=44), cleanly piercing through the vertical arm.
- Apply an anodized aluminum metallic PBR material.
- Final mesh MUST strictly pass `eval --strict --critique` with `WT=ok`, `NM=0`, `B=0` and zero lint warnings.

```
