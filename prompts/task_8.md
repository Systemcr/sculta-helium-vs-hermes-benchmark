# Task 8 (Tier 2): Studio Broadcast Condenser Mic & Elastic Shock-Mount Rig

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
  3. `preview.png` — quad-view studio render (`--render preview.png --view quad --size 1024 --scene`)
- CRITICAL: Always pass `--scene` to `sculta.exe eval` when exporting and rendering multi-part assemblies so ALL named parts export with distinct materials and hierarchy intact.
- Before finishing, you MUST verify your final files with:
  - `sculta eval --strict --critique --profile visual --scene ...` (must exit 0 with `WT=ok`, `NM=0`, `B=0` on EVERY part, all `assert` contracts passing, and zero unresolved `lint[...]` warnings)
  - `sculta inspect "<TASK_DIR>\model.glb"` (confirming exact part count, bounding box, and watertightness)
- Visually inspect `preview.png` (if your environment supports image reading) and refine proportions/clearances if needed.
- In your final reply, report: (a) summary of your final `inspect` parts, bounding box, and `assert` clearance/kinematic results, and (b) total `sculta.exe` CLI invocations and self-correction iterations.

TASK 8 — Studio Broadcast Condenser Microphone & Elastic Shock-Mount Rig (7+ Named Parts + Revolve + 3D Bezier/Tube + Conformal Detail + Translucent PBR + Hierarchical `group()` + `--profile visual` Critique)
Design a complex, multi-material showcase 3D studio broadcast condenser microphone suspended in an elastic shock-mount cradle and U-yoke, organized into a clean glTF hierarchy using `group("mic/...")` and `group("mount/...")` with **at least 7 distinct named parts** and **5+ distinct PBR materials**:
1. `mic_body` (`group("mic/chassis")`): Contoured `revolve(...)` cylindrical/tapered studio condenser body (`~Ø48 mm × 115 mm`) with recessed low-cut/pad switch detail and waist ring groove (matte dark charcoal/midnight enamel).
2. `status_ring` (`group("mic/chassis")`): Translucent / softly emissive acrylic LED halo ring (`transmission >= 0.6` or `emissive` cyan/amber PBR) seated cleanly around the chassis waist.
3. `internal_capsule` (`group("mic/head")`): Dual-diaphragm brass condenser capsule mounted on an internal post inside the upper headbasket (polished gold/brass, clearly visible through the open grille!).
4. `headbasket_grille` (`group("mic/head")`): Domed/cylindrical studio headbasket frame with open radial vertical ribs and horizontal hoop rings (`radial` / comprehension ribs in satin nickel/chrome) leaving clear sightlines to `internal_capsule` inside.
5. `xlr_connector` (`group("mic/tail")`): Recessed bottom XLR-3M connector barrel with 3 gold-plated contact pins.
6. `clamp_sleeve` (`group("mount/core")`): Shock-mount clamping collar encircling `mic_body` with **conformal surface knurling or grip ribs** (`map_surface(..., mode="wrap")` or radial detailing) and clean non-overlapping clearance (`clearance >= 0.08 mm`).
7. `suspension_frame` & `elastic_cords` (`group("mount/suspension")`): Dual outer suspension rings (`~Ø92 mm`) linked to `clamp_sleeve` via 3D `bezier(...)` + `tube(...)` (or `sweep`) zig-zag elastomer suspension bands, embraced by a contoured U-shaped `swivel_yoke` (`fillet2d` + `extrude2d`) with side locking thumbwheel knobs and bottom stand-mount threaded adapter.
- Run a **visual refinement loop** (`sculta.exe eval --strict --critique --profile visual --scene --out model.glb --render preview.png --view quad --size 1024 model.sculta`), visually checking `preview.png` and refining proportions, clearances, and materials until every part is `WT=ok NM=0 B=0` and there are **zero** unresolved `lint[...]` warnings!

```
