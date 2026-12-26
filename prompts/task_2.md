# Task 2 (Tier 1): 2D-Extruded Electronics Project Enclosure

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

TASK 2 — Parametric 2D-Extruded Electronics Project Enclosure
Design a watertight open-top electronics project enclosure in millimeters (`units("mm")`):
- Outer footprint: 100 mm (X) x 68 mm (Y) x 28 mm (Z), centered in X and Y with bottom at Z = 0 (Z spans 0..28 mm).
- Rounded vertical corners with 6 mm corner fillet radius, built via Sculta's 2D parametric sketch & extrude workflow (`rect2d` + `fillet2d` -> `extrude2d`, or equivalent 2D rounded profile).
- Hollow open-top interior with 2.5 mm wall thickness and 2.5 mm floor thickness (e.g. via `shell(2.5, open_top=true)` or cleanly cut interior cavity leaving a 2.5 mm floor and 2.5 mm perimeter wall).
- Four internal cylindrical PCB mounting standoffs rising 6 mm above the interior floor (so from Z = 2.5 to Z = 8.5 mm), positioned at (+40, +24), (+40, -24), (-40, +24), (-40, -24): outer diameter 6 mm (radius 3 mm), each with a coaxial blind pilot hole of diameter 2.5 mm (radius 1.25 mm) and depth 4.5 mm from the top of the standoff (do NOT pierce through the bottom floor!).
- One centered front-wall USB-C port cutout piercing completely through the `-Y` wall: 9.2 mm wide (X) x 3.4 mm tall (Z), centered at X = 0, Z = 13.5 mm (above the PCB standoffs).
- Apply a matte dark-slate/charcoal polymer PBR material.

```
