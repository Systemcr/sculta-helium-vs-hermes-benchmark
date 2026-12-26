# Sculta v0.5.1 3D CAD Agent Benchmark: Gemini Helium (High) vs. Hermes Agent (Muse-Glimmer-1.5-30B)

[![Live 3D Interactive Viewer](https://img.shields.io/badge/Live_3D_WebGL_Viewer-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)
[![Sculta v0.5.1](https://img.shields.io/badge/Engine-Sculta_v0.5.1_(Pure_Rust)-orange?style=for-the-badge)](https://github.com/wrong-nebula/sculta)

> **Launch the Live Interactive Dual 3D `.glb` Viewer & Dashboard:**  
> 👉 **[https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)**  
> *(Includes synchronized side-by-side Three.js PBR WebGL viewports, wireframe inspection, multi-part visibility toggles, 1024 px quad-view renders, 3-view SVG blueprints, and full `Sculta-Pipe` source code.)*

---

## Executive Scorecard

Controlled head-to-head evaluation on 4 tiered mechanical CAD tasks using the pure-Rust **[Sculta v0.5.1](https://github.com/wrong-nebula/sculta)** CLI (`--strict --critique`, zero-tolerance watertight manifold enforcement `WT=ok NM=0 B=0`):

- **Arm A (Cloud Frontier):** **Gemini Helium (High)** via isolated Antigravity subagents
- **Arm B (Local 24 GB GPU):** **Hermes Agent** connected to a local headless **RTX 3090 24 GB** server running **`Muse-Glimmer-1.5-30B`** (`Q4_K`, `1,048,576` context, OpenAI-compatible HTTP endpoint) — **$0.00 API cost**

| Metric | Gemini Helium (High) | Hermes Agent (`Muse-Glimmer-1.5-30B` · RTX 3090) |
|---|---:|---:|
| **Strict Watertight Pass Rate (`WT=ok NM=0 B=0`)** | **4 / 4 (100%)** | **4 / 4 (100%)** |
| **Zero-Lint Critique Rate (`--critique`)** | **4 / 4 (100%)** | **4 / 4 (100%)** |
| **Average Automated Score** | **100.0 / 100** | **96.25 / 100** |
| **Exact `0.0 mm` Bounding-Box Accuracy** | **4 / 4** | **3 / 4** *(Task 3: `1.5 mm` SDF corner bulge)* |
| **Total Wall-Clock Time (4 Tasks)** | **271.0 s** (`67.8 s` avg) | **667.3 s** (`166.8 s` avg) |
| **Speed Ratio** | **2.46× faster** | 1.00× baseline |
| **Local 3090 Token / Cache Telemetry** | Cloud API | `1,454,412` in (**92.5% KV cache hit**), `26,378` out (`55` LLM + `2` vision calls, **$0.00**) |

---

## Per-Task Summary

| Task | Helium Score | Hermes Score | Helium Time | Hermes Time | Helium BBox (mm) | Hermes BBox (mm) | Key Engineering Differentiator |
|---|---:|---:|---:|---:|---|---|---|
| **1. 4-Bolt Mounting Flange** | **100** | **100** | `60.0 s` | `124.9 s` | `[80.0, 40.0, 8.0]` | `[80.0, 40.0, 8.0]` | Dead heat on geometry; Helium 2.1× faster |
| **2. Electronics Enclosure** | **100** | **95** | `54.0 s` | `155.5 s` | `[100.0, 68.0, 28.0]` | `[100.0, 68.0, 28.0]` | Helium used stadium `slot2d` USB-C cutout vs. Hermes rectangular cutout |
| **3. Smooth SDF L-Bracket** | **100** | **90** | `109.0 s` | `137.7 s` | `[60.0, 36.0, 60.0]` | `[61.14, 37.5, 61.14]` | Helium trimmed outer SDF corner bulge to exact `60×36×60 mm` datums + rounded yoke |
| **4. Bearing + Shaft (`--scene` + `assert`)** | **100** | **100** | `48.0 s` | `249.3 s` | `[84.0, 64.0, 44.0]` | `[84.0, 64.0, 44.0]` | Both passed 2-part `--scene` GLB (`housing` + `shaft`) + `assert` clearance checks |

---

## Side-by-Side Visual Gallery (1024 px Quad-View Studio Renders)

### Task 1 — Precision 4-Bolt Mounting Flange (`80 × 40 × 8 mm`)
| Gemini Helium (High) — `100/100` · `60.0 s` | Hermes + Muse-Glimmer-1.5-30B — `100/100` · `124.9 s` |
| :---: | :---: |
| ![Helium Task 1](assets/renders/helium_task_1.png) | ![Hermes Task 1](assets/renders/hermes_task_1.png) |
| [3D GLB](assets/models/helium_task_1.glb) · [SVG Blueprint](assets/blueprints/helium_task_1.svg) · [Sculta Script](scripts/helium/task_1.sculta) | [3D GLB](assets/models/hermes_task_1.glb) · [SVG Blueprint](assets/blueprints/hermes_task_1.svg) · [Sculta Script](scripts/hermes/task_1.sculta) |

### Task 2 — 2D-Extruded Electronics Project Enclosure (`100 × 68 × 28 mm`)
| Gemini Helium (High) — `100/100` · `54.0 s` | Hermes + Muse-Glimmer-1.5-30B — `95/100` · `155.5 s` |
| :---: | :---: |
| ![Helium Task 2](assets/renders/helium_task_2.png) | ![Hermes Task 2](assets/renders/hermes_task_2.png) |
| [3D GLB](assets/models/helium_task_2.glb) · [SVG Blueprint](assets/blueprints/helium_task_2.svg) · [Sculta Script](scripts/helium/task_2.sculta) | [3D GLB](assets/models/hermes_task_2.glb) · [SVG Blueprint](assets/blueprints/hermes_task_2.svg) · [Sculta Script](scripts/hermes/task_2.sculta) |

### Task 3 — Smooth SDF Organic-Mechanical Gimbal L-Bracket (`60 × 36 × 60 mm`)
| Gemini Helium (High) — `100/100` · `109.0 s` | Hermes + Muse-Glimmer-1.5-30B — `90/100` · `137.7 s` |
| :---: | :---: |
| ![Helium Task 3](assets/renders/helium_task_3.png) | ![Hermes Task 3](assets/renders/hermes_task_3.png) |
| [3D GLB](assets/models/helium_task_3.glb) · [SVG Blueprint](assets/blueprints/helium_task_3.svg) · [Sculta Script](scripts/helium/task_3.sculta) | [3D GLB](assets/models/hermes_task_3.glb) · [SVG Blueprint](assets/blueprints/hermes_task_3.svg) · [Sculta Script](scripts/hermes/task_3.sculta) |

### Task 4 — Multi-Part Bearing Block + Stepped Brass Shaft (`84 × 64 × 44 mm`)
| Gemini Helium (High) — `100/100` · `48.0 s` | Hermes + Muse-Glimmer-1.5-30B — `100/100` · `249.3 s` |
| :---: | :---: |
| ![Helium Task 4](assets/renders/helium_task_4.png) | ![Hermes Task 4](assets/renders/hermes_task_4.png) |
| [3D GLB](assets/models/helium_task_4.glb) · [SVG Blueprint](assets/blueprints/helium_task_4.svg) · [Sculta Script](scripts/helium/task_4.sculta) | [3D GLB](assets/models/hermes_task_4.glb) · [SVG Blueprint](assets/blueprints/hermes_task_4.svg) · [Sculta Script](scripts/hermes/task_4.sculta) |

---

## Methodology & Fairness Controls

1. **Identical Tool Affordances:** Both agents ran in isolated per-task directories with identical natural-language engineering specifications ([`prompts/task_1..4.md`](prompts/)) and zero pre-written `Sculta-Pipe` solutions. Both learned syntax exclusively from `sculta spec`, `sculta spec --topic <topic>`, and `sculta --help`, and were prohibited from browsing the Sculta repo's `examples/` or sibling benchmark directories.
2. **Uncontended Local GPU Execution:** All 4 Hermes tasks ran strictly sequentially (1 at a time) against the single RTX 3090 server (`muse-glimmer-1.5-30b`) with zero concurrency contention.
3. **Independent Automated Grading:** Every `model.sculta` and `model.glb` was re-evaluated from scratch via `sculta eval --strict --critique` and `sculta inspect -u mm` and visually inspected across all 4 orthographic/isometric views. Machine-readable metrics are stored in [`data/benchmark_results.json`](data/benchmark_results.json).
