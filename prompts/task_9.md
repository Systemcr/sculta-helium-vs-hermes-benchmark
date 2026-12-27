# Task 9 (Tier 3): Blind Multimodal Image-to-3D Reconstruction (Die-Cast Blown Hot-Rod)

```
You are solving a Tier-3 Blind Multimodal Image-to-3D Reconstruction benchmark task using the native Sculta CLI (`sculta`).

STRICT WORKSPACE & FAIRNESS RULES:
- Your assigned working directory is: `<TASK_DIR>`
- Work STRICTLY inside `<TASK_DIR>`. Do NOT list, read, or inspect `<SCULTA_REPO>` source code, `examples`, `tests`, `skills`, `docs`, or any sibling benchmark directories.
- First, inspect the multi-view reference image `<TASK_DIR>\reference.jpg` using your image-reading / vision tool.
- To learn Sculta-Pipe syntax, advanced topics, and CLI flags, run `sculta spec`, `sculta spec --topic patterns`, `--topic curves`, `--topic deform`, `--topic scene`, and `--help`.
- Use `units("mm")` in your script (all dimensions in millimeters).

TASK 9 — Blind Multimodal Image-to-3D Reconstruction
Reconstruct the 3D object shown in the multi-view reference sheet `<TASK_DIR>\reference.jpg` as a high-detail, watertight, multi-part, multi-material 3D asset in Sculta (`Sculta-Pipe`):
1. **Scale & Grounding:** Target an overall primary length of approximately `75–85 mm` (realistic miniature scale), with the lowest contact points resting cleanly on `Z = 0`.
2. **Silhouette & Proportions:** Carefully match the overall 3D silhouette, contours, stance, and proportions across all views visible in `reference.jpg` (side profile, front-three-quarter, and rear-three-quarter). Prefer contoured 2D profiles (`fillet2d` + `extrude2d`, `plane="xz"` / `"yz"` / `"xy"`), `revolve`, `loft`, `sweep`, and boolean shaping over crude primitive boxes.
3. **Functional Sub-Assemblies & Hierarchy:** Decompose the object into **at least 6 distinct named parts** organized with `group(...)` hierarchy, capturing all prominent structural, mechanical, support, transparent/translucent, and exterior surface/graphic details visible in `reference.jpg`. Use conformal detailing (`map_surface(...)`) or thin inlaid geometry where appropriate for surface markings or trim.
4. **Accurate Color Palette & PBR Materials:** Faithfully match the surface finishes and colors visible in `reference.jpg` (glossy, matte, metallic/mirror, dark rubber/polymer, tinted translucent elements via `transmission`/`alpha`, accent graphics, etc.).
5. **Clean Visual-Profile Assembly:** Use `| intent("seated")` on parts that intentionally touch or mount into a parent assembly so `--critique --profile visual` logs intentional contacts cleanly rather than warning on them. Avoid fragile zero-tolerance `assert` statements that might roll back your final export.
6. **Mandatory Visual Refinement Loop (2–4 Passes):**
   - Render both `preview.png` (`--view quad --size 1024 --scene --aa`) AND a clean orthographic side check `side_check.png` (`--view right --size 1024 --scene --aa` or `--view left` matching the reference side view).
   - Visually inspect your renders side-by-side against `reference.jpg` and apply targeted refinements to improve silhouette fidelity, proportions, alignment, details, and materials.

REQUIRED FINAL DELIVERABLES directly inside `<TASK_DIR>`:
1. `model.sculta` — final Sculta-Pipe script
2. `model.glb` — exported multi-part 3D scene (`--strict --critique --profile visual --scene --out model.glb`)
3. `model.3mf` — 3D-printable multi-object manufacturing export (`--out model.3mf` alongside `--out model.glb`, with `--scene`)
4. `preview.png` — final quad-view studio render (`--render preview.png --view quad --size 1024 --scene --aa`)

VERIFICATION BEFORE FINISHING:
- `sculta eval --strict --critique --profile visual --scene --out "<TASK_DIR>\model.glb" --out "<TASK_DIR>\model.3mf" --render "<TASK_DIR>\preview.png" --view quad --size 1024 --aa "<TASK_DIR>\model.sculta"` MUST exit `0` with `WT=ok`, `NM=0`, `B=0` on EVERY part and zero unresolved `lint[WARN]`/`ERR` defects.
- Run `sculta inspect "<TASK_DIR>\model.glb"` and confirm all named parts, bounding box, and watertightness.
- In your final reply, report: (a) what you observed in `reference.jpg` and how you decomposed it into parts/materials, (b) final `inspect` summary, and (c) total `sculta.exe` CLI invocations and visual refinement passes performed.

```
