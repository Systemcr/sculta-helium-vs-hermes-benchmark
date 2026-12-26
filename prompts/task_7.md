# Task 7 (Tier 2): Print-in-Place 5-Knuckle Hinged Rugged EDC Case (120° swing_clear)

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

TASK 7 — Print-in-Place Hinged Rugged EDC SD & Hex-Bit Field Case (2 Named Parts + 5-Knuckle PIP Hinge + O-Ring Gland + Snap Latch + `120°` `swing_clear` + .3mf)
Design a ready-to-print 2-part print-in-place rugged pocket organizer modeled in the **flat 180° open print-in-place build-plate orientation** (both `lower_case` and `upper_lid` resting flat on `Z = 0` side-by-side across the shared hinge axis at `Y = 0, Z = 9 mm`):
- `lower_case`: Contoured rounded-corner case body (`100 mm` X × `68 mm` Y × `18 mm` Z, `fillet2d` corners `R=8`, located on the `Y < 0` side of the hinge, resting flat on `Z = 0`) featuring:
  - Perimeter O-ring face groove (`width ~1.8 mm, depth ~1.4 mm`) along the top sealing rim (`Z = 18 mm`);
  - Molded interior organizer pockets: `4×` full-size SD card slots (`25 × 2.6 × 12 mm`), `4×` microSD slots (`12 × 1.5 × 8 mm`), and `4×` hexagonal `1/4"` driver bit sockets (`regpoly2d(6, ...)` ~`6.7 mm` across-flats, `11 mm` deep);
  - Front snap-latch catch recess on the `-Y` exterior wall;
  - **3 outer hinge knuckles** (`knuckles 1, 3, 5`) along the shared hinge line (`Y = 0, Z = 9 mm`, hinge axis along X) connected by a solid coaxial `Ø3.6 mm` captive hinge pin running along X.
  - Material: rugged matte olive/charcoal polymer.
- `upper_lid`: Matching contoured rounded-corner lid (`100 mm` X × `68 mm` Y × `10 mm` Z, resting flat on `Z = 0` on the `Y > 0` side of the `Y = 0` hinge line) featuring:
  - Exterior raised protective stiffening ribs / recessed nameplate pad;
  - Hollowed interior ceiling cavity (`~2.2 mm` wall/roof);
  - **2 interleaved inner hinge knuckles** (`knuckles 2, 4`) wrapping cleanly `360°` around `lower_case`'s captive hinge pin at `(Y = 0, Z = 9 mm)` with `0.35–0.45 mm` radial bore clearance and `0.35–0.45 mm` axial knuckle gap;
  - Front cantilever snap-fit latch tab on its `+Y` outer edge (positioned to engage `lower_case` when closed).
  - Material: rugged matte tactical orange or dark-titanium polymer.
- Mandatory kinematic `assert` contracts in `model.sculta`:
  - `assert grounded(lower_case, z=0, tol=0.05)` and `assert grounded(upper_lid, z=0, tol=0.05)`
  - `assert clearance(upper_lid, lower_case) >= 0.25`
  - **Rotational kinematic hinge contract:** `assert swing_clear(upper_lid, lower_case, origin=(0, 0, 9), axis=(1, 0, 0), deg=120)` (or `deg=-120` depending on right-hand rule rotation direction that swings `upper_lid` up and over `lower_case` — verify the sign so the lid swings *upward* over `lower_case`, not downward through `Z < 0`!) proving at least `120°` of smooth collision-free hinge rotation.

```
