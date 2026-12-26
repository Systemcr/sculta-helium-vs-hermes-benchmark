# Task 6 (Tier 2): Functional Machinist Mini Desk Vise (Helical Thread + slide_clear)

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

TASK 6 — Functional Machinist Mini Desk Vise (4 Named Parts + Helical Thread + Conformal Knurling + Kinematic `slide_clear` + .3mf)
Design a functional 3D-printable desktop PCB & small-parts clamping vise with 4 distinct named parts exported together with `--scene`:
- `vise_base`: Heavy flanged base (`120 mm` along X × `64 mm` along Y, resting flat on `Z = 0`, with 4 counterbored corner mounting holes) integrating:
  - A rigid fixed jaw tower at the `-X` end (`Z = 0..42 mm`) whose inner `+X` clamping face features crossed horizontal and vertical V-grooves for gripping round stock;
  - Twin longitudinal guide rails + central leadscrew channel along X;
  - A rear thrust journal block at the `+X` end (`Z = 0..34 mm`) with a smooth cylindrical through-bore centered at `Y = 0, Z = 20 mm`.
  - Material: dark cast-iron / matte slate metallic.
- `sliding_jaw`: Movable jaw carriage positioned mid-travel (leaving ~`22–28 mm` open jaw gap from the fixed jaw face) with matching guideway runners (`0.30 mm` print clearance to `vise_base` rails), serrated or V-grooved `-X` clamping face, and a rear internal leadscrew bore/nut pocket (`clearance >= 0.20 mm` around the leadscrew). Material: machined satin steel.
- `leadscrew`: Coaxial horizontal helical threaded spindle (`thread(...)`, pitch `3.0–4.0 mm`, aligned along X at `Y = 0, Z = 20 mm`) passing through the rear journal block into `sliding_jaw` with positive static clearance to both `vise_base` and `sliding_jaw`. Material: bright stainless steel.
- `knurled_knob`: Ergonomic cylindrical drive thumbwheel seated behind the rear journal block at the `+X` end of `leadscrew` (separated by `>= 0.20 mm` clearance as its own distinct non-intersecting part) featuring **curved-surface knurling or radial grip flutes** (`map_surface(..., mode="wrap")` or radial comprehension cutters) and a transverse tommy-bar cross-hole. Material: anodized brass or anodized crimson/cobalt aluminum.
- Mandatory `assert` contracts in `model.sculta`:
  - Static positive `clearance(...) >= 0.15` for `(vise_base, sliding_jaw)`, `(vise_base, leadscrew)`, `(sliding_jaw, leadscrew)`, and `(leadscrew, knurled_knob)`.
  - **Kinematic linear travel contract:** `assert slide_clear(sliding_jaw, vise_base, dir=(-1, 0, 0), dist=16)` proving the movable jaw slides 16 mm smoothly toward the fixed jaw with zero rail/base collision.

```
