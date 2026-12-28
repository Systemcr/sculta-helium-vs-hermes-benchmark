# Sculta v0.5.1 3D CAD, Kinematics & Multimodal Image-to-3D Benchmark

[![Live 3D Interactive Viewer](https://img.shields.io/badge/Live_3D_WebGL_Viewer-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)
[![Sculta v0.5.1](https://img.shields.io/badge/Engine-Sculta_v0.5.1_(Pure_Rust)-orange?style=for-the-badge)](https://github.com/wrong-nebula/sculta)

> **Launch the Live Interactive Dual 3D `.glb` Viewer & 3D-Printable `.3mf` Gallery:**  
> 👉 **[https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)**  
> *(Compare ANY two of the 5 benchmark arms side-by-side in synchronized Three.js PBR WebGL with 1-click presets, wireframe inspection, per-part visibility toggles, direct `.glb` & `.3mf` downloads, 1024 px quad renders, SVG blueprints, and full `Sculta-Pipe` source code.)*

---

## Executive Scorecard (9 Tasks · 3 Tiers · 5 Benchmark Arms)

- **Cloud Frontier:** **Gemini Helium (High)** via isolated Antigravity subagents
- **Local RTX 3090 (New — 2026-12-27):** **Hermes Agent** on **`Muse-Glimmer-1.5-30B (UD-Q5_K_L + glimmer-turbo v0.8.1)`** (`Q5_K - Medium`, `19.76 GB`, `262K` context, vision enabled) — **$0.00 API cost**
- **Local RTX 3090 (Prev — 2026-12-26):** **Hermes Agent** on **`Muse-Glimmer-1.5-30B (Q4_K, 1M ctx)`** (`15.67 GB`) — **$0.00 API cost**

| Tier | Gemini Helium (High) | UD-Q5_K_L + `glimmer-turbo v0.8.1` (Raw → Tuned `-p sculta-3d`) | Prev Q4_K · 1M ctx (Raw → Tuned `-p sculta-3d`) |
|---|---:|---:|---:|
| **Tier 1 — Core CAD (Tasks 1–4)** | **100.0 / 100** (`4/4`) | **98.75 / 100** (`4/4` · T3 `90→100` zero SDF bulge!) | 96.25 / 100 (`4/4`) |
| **Tier 2 — Mechanisms & Hero Assets (Tasks 5–8)** | **100.0 / 100** (`4/4`) | **98.25 / 100** Raw & Tuned (`4/4` · **T8 Raw `28 FAIL → 93 PASS`**!) | 82.00 Raw → **100.0** Tuned (`4/4`) |
| **Tier 3 — Blind Image-to-3D (Task 9)** | **99.0 / 100** (`1/1`) | 47.0 Raw (`1080s` cap before GLB) → **84.0 / 100** Tuned (`+37 pts`, `.glb` + `.3mf`) | 78.0 Raw → **85.0 / 100** Tuned |
| **Overall (All 9 Tasks)** | **99.89 / 100** (`9/9`) | **92.78 / 100** Raw (`+4.89` vs Q4_K) → **`96.89 / 100` Tuned (`9/9` pass, $0.00)** | 87.89 Raw (`8/9`) → `96.67 / 100` Tuned (`9/9`) |

---

## Head-to-Head Breakdown Across All 9 Tasks

| Tier | Task | Helium | UD-Q5_K_L Raw (`glimmer-turbo v0.8.1`) | UD-Q5_K_L Tuned (`-p sculta-3d`) | Prev Q4_K Raw | Prev Q4_K Tuned | Key `UD-Q5_K_L + glimmer-turbo v0.8.1` Finding |
|---|---|---:|---:|---:|---:|---:|---|
| T1 | **1. 4-Bolt Flange** | **100** (`60s`) | **100** (`207s`) | — | **100** (`125s`) | — | Exact `80×40×8 mm`, 34% fewer output tokens (`2,108`) than Q4_K |
| T1 | **2. Electronics Enclosure** | **100** (`54s`) | **95** (`280s`) | — | **95** (`155s`) | — | Exact `100×68×28 mm` + 4 PCB standoffs; rectangular USB-C cutout |
| T1 | **3. Smooth SDF L-Bracket** | **100** (`109s`) | **100** (`371s`) | — | 90 (`138s`) | — | **`+10 pts` vs Q4_K** — exact `60×36×60 mm` with **0.00 mm SDF bulge** |
| T1 | **4. Bearing + Brass Shaft** | **100** (`48s`) | **100** (`267s`) | — | **100** (`249s`) | — | Exact `84×64×44 mm`, 2 parts, radial clearance `assert` pass |
| T2 | **5. 4:1 Planetary Gearbox** | **100** (`158s`) | **100** (`685s`) | — | **100** (`398s`) | — | 6 meshing parts + 3D-printable `.3mf`, all gear `assert`s pass |
| T2 | **6. Machinist Desk Vise** | **100** (`155s`) | **100** (`666s`) | — | **100** (`472s`) | — | Helical `thread()`, knurled brass knob, `slide_clear` PASS + `.3mf` |
| T2 | **7. PIP 5-Knuckle EDC Case** | **100** (`213s`) | **100** (`775s`) | — | **100** (`464s`) | — | Grounded 5-knuckle hinge, `120° swing_clear` PASS + `.3mf` |
| T2 | **8. Studio Condenser Mic Rig** | **100** (`329s`) | **93** (`532s`) | **93** (`824s`) | 28 (FAIL) | **100** (`493s`) | **`+65 pts` Raw breakthrough** — 14 parts Raw / 12 parts Tuned (helical boom thread), 0 lint |
| T3 | **9. Blind Image-to-3D Hot-Rod** | **99** (`448s`) | 47 (`1080s` cap) | **84** (`1200s`) | 78 (`1080s`) | **85** (`739s`) | **`+37 pts` from `-p sculta-3d`** — 30 watertight parts, wavy flame ribbons, `.glb` + `.3mf` |

---

## Visual Showcase: `Muse-Glimmer-1.5-30B (UD-Q5_K_L + glimmer-turbo v0.8.1)`

### Task 8 — Studio Condenser Mic & Shock Mount (Raw Breakthrough + Tuned Helical Boom Mount)
| UD-Q5_K_L Raw (`93/100`, 14 parts, `532s`) | UD-Q5_K_L Tuned `-p sculta-3d` (`93/100`, 12 parts, `824s`) |
| :---: | :---: |
| ![UD-Q5_K_L Raw Task 8](assets/renders/turbo_q5_raw_task_8.png) | ![UD-Q5_K_L Tuned Task 8](assets/renders/turbo_q5_tuned_task_8.png) |
| [3D GLB](assets/models/turbo_q5_raw_task_8.glb) · [SVG](assets/blueprints/turbo_q5_raw_task_8.svg) · [Script](scripts/turbo_q5_raw/task_8.sculta) | [3D GLB](assets/models/turbo_q5_tuned_task_8.glb) · [SVG](assets/blueprints/turbo_q5_tuned_task_8.svg) · [Script](scripts/turbo_q5_tuned/task_8.sculta) |

### Task 9 — Blind Multimodal Image-to-3D Reconstruction (Zero Text Hints)
<p align="center">
  <img src="assets/reference/task_9_reference.jpg" alt="Task 9 Blind Image-to-3D Reference Sheet" width="440" />
</p>

| Gemini Helium (High) — `99/100` (`448s`, 37 parts) | UD-Q5_K_L Tuned (`-p sculta-3d`) — `84/100` (`1200s`, 30 parts) |
| :---: | :---: |
| ![Helium Task 9 Quad](assets/renders/helium_task_9.png) | ![UD-Q5_K_L Tuned Task 9 Quad](assets/renders/turbo_q5_tuned_task_9.png) |
| ![Helium Task 9 Side](assets/renders/helium_task_9_profile.png) | ![UD-Q5_K_L Tuned Task 9 Side](assets/renders/turbo_q5_tuned_task_9_profile.png) |
| [3D GLB](assets/models/helium_task_9.glb) · [3D Print .3MF](assets/printable/helium_task_9.3mf) · [Script](scripts/helium/task_9.sculta) | [3D GLB](assets/models/turbo_q5_tuned_task_9.glb) · [3D Print .3MF](assets/printable/turbo_q5_tuned_task_9.3mf) · [Script](scripts/turbo_q5_tuned/task_9.sculta) |

#### 8-Point Blind Visual Fidelity Audit (40 pts max)
| Visual Checkpoint | Helium | UD-Q5_K_L Tuned | UD-Q5_K_L Raw | Prev Q4_K Tuned | Prev Q4_K Raw |
|---|---:|---:|---:|---:|---:|
| 1. Fastback Coupe Silhouette & Louvers | **5.0** | 3.5 | 2.0 | 3.5 | 3.0 |
| 2. Exposed Chrome V8 Supercharger | **5.0** | 2.5 | 2.0 | 2.5 | 2.5 |
| 3. Quad Side-Exit Zoomie Exhausts | **5.0** | 2.0 | 1.5 | 4.0 | 1.5 |
| 4. Staggered Spoked Wheels & Tires | **5.0** | 3.0 | 2.5 | 3.5 | 2.0 |
| 5. Lime-Green Glazing & Cabin Interior | **5.0** | 2.5 | 2.5 | 2.5 | 2.5 |
| 6. White Body + Gray Grille/Bumpers | **5.0** | 3.5 | 2.5 | 3.0 | 3.0 |
| 7. Side Flame Livery & Quarter Logo | **4.0** | 3.5 | 1.5 | 2.5 | 2.0 |
| 8. 3D Coherence & Grounding (`Z=0`) | **5.0** | 3.0 | 2.0 | 3.0 | 1.5 |
| **Visual Fidelity Total (/40)** | **39.0** | **23.5** | **16.5** | **24.5** | **18.0** |

---

## Reusable `sculta-3d` Hermes Profile Template

Copy [`hermes-profile/sculta-3d/`](hermes-profile/sculta-3d/) into `~/.hermes/profiles/sculta-3d/`, rename `config.example.yaml` to `config.yaml` with your local endpoint and `sculta-mcp` path, and launch `hermes -p sculta-3d` to get native 4-tool `sculta-mcp` + `sculta` & `sculta-image-to-3d` skills out of the box.
