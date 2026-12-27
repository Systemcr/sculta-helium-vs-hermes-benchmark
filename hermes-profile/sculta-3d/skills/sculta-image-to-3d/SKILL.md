---
name: sculta-image-to-3d
description: General-purpose multimodal Image-to-3D and complex multi-part hero-asset workflow for Sculta v0.5.1 (sculta-mcp + CLI). Use whenever reconstructing a 3D object from reference photos or building complex >6-part visual assets.
---

# Sculta Image-to-3D & Multi-Part Hero Asset Workflow

## Stage 0 — Structured Visual Bill-of-Materials (Before Writing Any Code)
When given a reference image (`reference.jpg`), call `vision` first and write a concise 8-point Visual BOM:
1. **3D Silhouette & Proportions:** Overall L×W×H ratio, nose/tail taper, roof/cabin tumblehome, spoilers/flares, recessed openings/louvers.
2. **Primary Mechanical / Hero Sub-Assemblies:** Protruding hardware, stacked layers, bore/vent/pin counts, ribs, belts/pulleys.
3. **Secondary Hardware & Pipes:** Count and orientation of exhausts, brackets, cords, cables, or fasteners per side.
4. **Wheels / Supports:** Front vs. rear diameter & width stagger, tire wall thickness, spoke count & pattern (open vs. solid).
5. **Glazing & Interior:** Translucent window tint color, rake angles, open vs. closed side openings, visible interior elements.
6. **Underbody / Chassis / Trim:** Baseplate, split grilles, bumpers, recesses, and mounting bosses.
7. **Surface Graphics / Livery / Textures:** Colors, flow path, multi-layer outlines, badges, or knurling zones.
8. **PBR Material Table:** Explicit `(color, metallic, roughness, alpha/transmission)` per material family.

## Stage 1 — Incremental Stateful Construction (`sculta-mcp` + Checkpoints)
Do NOT write a single monolithic 200-line script on turn 1. Build in **4–5 stages** with `sculta` MCP `eval` + `tx(action="checkpoint")`:
- **Stage 1 (Primary Contoured Hull):** Build the sculpted body using multi-station `loft([(x, yz_loop), ...])` (or `XZ ∩ XY` profile intersection) so the cross-section tapers naturally toward roof/nose/tail. Boolean-`cut()` wheel-arch wells, cabin/window apertures, and recessed pockets cleanly into the hull. Checkpoint `s1`.
- **Stage 2 (Supports / Wheels / Chassis):** Build hollow revolved tires (`revolve([...]) | rot(90,0,0)`), recessed chrome outer rim lips, and open multi-spoke hubs (`radial` or `[spoke | rot(...) for i in range(n)]`) matching any front/rear size stagger. Ground lowest points cleanly at `Z = 0`. Checkpoint `s2`.
- **Stage 3 (Hero Mechanical Hardware & Curves):** Build protruding assemblies with distinct sub-parts (manifolds, ribbed cases, pulleys, dark recessed bores) and curved pipes/cords using `bezier([...]) | sweep(circle2d(r), ...)` or `tube(...)`. Checkpoint `s3`.
- **Stage 4 (Glazing, Interior & Conformal Livery):** Add translucent `transmission` glazing + interior cavity parts. For curved-surface livery/flames/stripes/knurling, NEVER stick thick flat rectangular or sawtooth bars outside the hull — either use `map_surface(hull, mode="project"|"wrap", offset=-0.15)` OR intersect contoured 2D graphic profiles with a thin offset shell of the hull (`(hull | scale(1.01, 1.015, 1.01)) | cut(hull | scale(0.985, 0.985, 0.985))`) so graphics wrap flush along the 3D surface! Checkpoint `s4`.
- **Stage 5 (Visual Critique, Targeted Patches & Final Disk Export):**
  - Render `quad` (`size=1024, scene=true`) and matching orthographic side profile (`front`/`right`), compare against your 8-point Visual BOM, and apply **targeted patches** to fix proportions, alignment, or missing features.
  - Attach `| intent("seated")` to intentionally joined sub-parts so `--critique --profile visual` reports 0 `lint[WARN]`/`ERR`.
  - Write the complete, clean combined `model.sculta` file to disk and run `sculta.exe eval --strict --critique --profile visual --scene --out model.glb [--out model.3mf] --render preview.png --view quad --size 1024 --aa model.sculta` + `sculta.exe inspect model.glb` to guarantee reproducible, watertight disk deliverables!
