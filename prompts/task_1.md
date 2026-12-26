# Task 1 (Tier 1): Precision 4-Bolt Mounting Flange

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

TASK 1 — Precision 4-Bolt Rectangular Mounting Flange
Design a watertight mechanical mounting flange in millimeters (`units("mm")`):
- Rectangular base plate: 80 mm (X) x 40 mm (Y) x 8 mm (Z), centered in X and Y, resting on Z = 0 (`z0=0`, so Z spans 0..8 mm).
- Central through-bore: diameter 20 mm (radius 10 mm), centered at (0, 0), cleanly piercing all the way through the plate.
- Four corner mounting bolt through-holes: diameter 6 mm (radius 3 mm) at (+28, +12), (+28, -12), (-28, +12), (-28, -12), cleanly piercing all the way through the plate.
- Beveled outer top rim (`0.8` mm to `1.0` mm bevel on the outer/top edges of the plate — remember to apply bevel cleanly so the result remains `WT=ok NM=0 B=0` and passes `--critique` with 0 warnings).
- Apply a brushed steel metallic PBR material (`metallic >= 0.85`, `roughness <= 0.30`).
- Include a mid-plane `section(part, 4.0)` query in `model.sculta` to verify the cross-section.

```
