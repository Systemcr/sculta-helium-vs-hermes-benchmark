# Sculta v0.5.1 3D CAD & Mechanism Benchmark (Tier 1 + Tier 2): Gemini Helium (High) vs. Hermes Agent (Muse-Glimmer-1.5-30B)

[![Live 3D Interactive Viewer](https://img.shields.io/badge/Live_3D_WebGL_Viewer-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)
[![Sculta v0.5.1](https://img.shields.io/badge/Engine-Sculta_v0.5.1_(Pure_Rust)-orange?style=for-the-badge)](https://github.com/wrong-nebula/sculta)

> **Launch the Live Interactive Dual 3D `.glb` Viewer & 3D-Printable `.3mf` Gallery:**  
> 👉 **[https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)**  
> *(Includes synchronized side-by-side Three.js PBR WebGL viewports, wireframe inspection, per-part visibility toggles, direct `.glb` & `.3mf` downloads, 1024 px quad-view renders, 3-view SVG blueprints, and full `Sculta-Pipe` source code.)*

---

## Executive Scorecard (8 Tasks: Tier 1 Core CAD + Tier 2 Complex Mechanisms & Hero Assets)

- **Arm A (Cloud Frontier):** **Gemini Helium (High)** via isolated Antigravity subagents
- **Arm B (Local 24 GB GPU):** **Hermes Agent** connected to a local headless **RTX 3090 24 GB** server running **`Muse-Glimmer-1.5-30B`** (`Q4_K`, `1,048,576` context, OpenAI-compatible HTTP endpoint) — **$0.00 API cost**

| Suite | Gemini Helium (High) | Hermes Agent (`Muse-Glimmer-1.5-30B` · 3090) | Speed Ratio | Hermes KV Cache Hit |
|---|---:|---:|---:|---:|
| **Tier 1 — Core CAD (Tasks 1–4)** | **100.0 / 100** (`4/4` pass · `271.0 s`) | **96.25 / 100** (`4/4` pass · `667.3 s`) | **2.46×** | `92.5%` (`1.45M` in / `26.4K` out) |
| **Tier 2 — Mechanisms & Hero Assets (Tasks 5–8)** | **100.0 / 100** (`4/4` pass · `855.0 s`) | **82.00 / 100** (`3/4` pass · `1,831.5 s`) | **2.14×** | `96.2%` (`4.86M` in / `131.3K` out) |
| **Overall (All 8 Tasks)** | **100.0 / 100** (`8/8` pass · `1,126.0 s`) | **89.13 / 100** (`7/8` pass · `2,498.8 s`) | **2.22×** | **`95.4%`** (`6.32M` in / `157.6K` out, **$0.00**) |

---

## Tier 2 — Complex Mechanisms & Useful 3D Assets (Tasks 5–8)

### Task 5 — 4:1 Epicyclic Planetary Gearbox Actuator (`6` Parts + Printable `.3mf` + Meshing `assert` Contracts)
| Gemini Helium (High) — `100/100` · `158.0 s` | Hermes + Muse-Glimmer-1.5-30B — `100/100` · `398.3 s` |
| :---: | :---: |
| ![Helium Task 5](assets/renders/helium_task_5.png) | ![Hermes Task 5](assets/renders/hermes_task_5.png) |
| [3D GLB](assets/models/helium_task_5.glb) · [3D Print .3MF](assets/printable/helium_task_5.3mf) · [SVG](assets/blueprints/helium_task_5.svg) · [Script](scripts/helium/task_5.sculta) | [3D GLB](assets/models/hermes_task_5.glb) · [3D Print .3MF](assets/printable/hermes_task_5.3mf) · [SVG](assets/blueprints/hermes_task_5.svg) · [Script](scripts/hermes/task_5.sculta) |

### Task 6 — Functional Machinist Mini Desk Vise (`4` Parts + Helical `thread` + Knurling + `16 mm` `slide_clear` + `.3mf`)
| Gemini Helium (High) — `100/100` · `155.0 s` | Hermes + Muse-Glimmer-1.5-30B — `100/100` · `471.8 s` |
| :---: | :---: |
| ![Helium Task 6](assets/renders/helium_task_6.png) | ![Hermes Task 6](assets/renders/hermes_task_6.png) |
| [3D GLB](assets/models/helium_task_6.glb) · [3D Print .3MF](assets/printable/helium_task_6.3mf) · [SVG](assets/blueprints/helium_task_6.svg) · [Script](scripts/helium/task_6.sculta) | [3D GLB](assets/models/hermes_task_6.glb) · [3D Print .3MF](assets/printable/hermes_task_6.3mf) · [SVG](assets/blueprints/hermes_task_6.svg) · [Script](scripts/hermes/task_6.sculta) |

### Task 7 — Print-in-Place 5-Knuckle Hinged Rugged EDC Case (`120°` `swing_clear` + O-Ring + SD/Hex Bays + `.3mf`)
| Gemini Helium (High) — `100/100` · `213.0 s` | Hermes + Muse-Glimmer-1.5-30B — `100/100` · `464.0 s` |
| :---: | :---: |
| ![Helium Task 7](assets/renders/helium_task_7.png) | ![Hermes Task 7](assets/renders/hermes_task_7.png) |
| [3D GLB](assets/models/helium_task_7.glb) · [3D Print .3MF](assets/printable/helium_task_7.3mf) · [SVG](assets/blueprints/helium_task_7.svg) · [Script](scripts/helium/task_7.sculta) | [3D GLB](assets/models/hermes_task_7.glb) · [3D Print .3MF](assets/printable/hermes_task_7.3mf) · [SVG](assets/blueprints/hermes_task_7.svg) · [Script](scripts/hermes/task_7.sculta) |

### Task 8 — Studio Broadcast Condenser Microphone & Elastic Shock-Mount Rig (`--profile visual`)
| Gemini Helium (High) — `100/100` · `329.0 s` (`17` parts, `8` PBR materials) | Hermes + Muse-Glimmer-1.5-30B — `28/100` · `497.3 s` (Hit 35-turn cap) |
| :---: | :---: |
| ![Helium Task 8](assets/renders/helium_task_8.png) | **Strict Eval Rollback (`max_iterations_reached(35/35)`)**<br/>Drafted all features in `model.sculta` (`revolve`, `bezier`, `group`, `map_surface`, emissive ring), but exhausted 35 turns resolving a `-0.000001 mm` grazing contact on its own `cords vs clamp clearance` `assert`. |
| [3D GLB](assets/models/helium_task_8.glb) · [SVG](assets/blueprints/helium_task_8.svg) · [Script](scripts/helium/task_8.sculta) | [Partial Script](scripts/hermes/task_8.sculta) |

---

## Tier 1 — Foundational Mechanical CAD (Tasks 1–4)

| Task | Helium | Hermes | Visual Renders & Downloads |
|---|---:|---:|---|
| **1. 4-Bolt Flange** (`80×40×8 mm`) | `100` (`60s`) | `100` (`125s`) | [Helium PNG](assets/renders/helium_task_1.png) · [Hermes PNG](assets/renders/hermes_task_1.png) · [Helium GLB](assets/models/helium_task_1.glb) · [Hermes GLB](assets/models/hermes_task_1.glb) |
| **2. Electronics Enclosure** (`100×68×28 mm`) | `100` (`54s`) | `95` (`155s`) | [Helium PNG](assets/renders/helium_task_2.png) · [Hermes PNG](assets/renders/hermes_task_2.png) · [Helium GLB](assets/models/helium_task_2.glb) · [Hermes GLB](assets/models/hermes_task_2.glb) |
| **3. Smooth SDF L-Bracket** (`60×36×60 mm`) | `100` (`109s`) | `90` (`138s`) | [Helium PNG](assets/renders/helium_task_3.png) · [Hermes PNG](assets/renders/hermes_task_3.png) · [Helium GLB](assets/models/helium_task_3.glb) · [Hermes GLB](assets/models/hermes_task_3.glb) |
| **4. Bearing + Brass Shaft** (`--scene` + `assert`) | `100` (`48s`) | `100` (`249s`) | [Helium PNG](assets/renders/helium_task_4.png) · [Hermes PNG](assets/renders/hermes_task_4.png) · [Helium GLB](assets/models/helium_task_4.glb) · [Hermes GLB](assets/models/hermes_task_4.glb) |

---

## Key Takeaways
1. **Local 30B Mechanical Engineering Breakthrough:** On a single RTX 3090 24 GB at **$0.00 API cost**, **Hermes Agent + `Muse-Glimmer-1.5-30B`** passed **7 of 8** strict watertight CAD & kinematic tasks — including a meshing 6-part **4:1 planetary gearbox**, a helical-leadscrew **desk vise passing 16 mm `slide_clear`**, and a **5-knuckle print-in-place hinged EDC case passing 120° `swing_clear`**, while maintaining a **95.4% KV prefix cache hit rate** across `6.32M` input tokens.
2. **Where Cloud Frontier (`Gemini Helium (High)`) Separates:** **2.22× faster** end-to-end (`1,126s` vs `2,499s`), **8/8 (100.0/100)** strict pass, higher industrial-design polish (conformal diamond knurling, beveled jaws, centered snap-latch ribs, trimmed SDF datums), and capable of closing a **17-part, 8-material studio broadcast microphone & elastic shock-mount rig** under `--profile visual`.
