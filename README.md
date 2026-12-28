# Sculta v0.5.1 3D CAD, Kinematics & Multimodal Image-to-3D Benchmark

[![Live 3D Interactive Viewer](https://img.shields.io/badge/Live_3D_WebGL_Viewer-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)
[![Sculta v0.5.1](https://img.shields.io/badge/Engine-Sculta_v0.5.1_(Pure_Rust)-orange?style=for-the-badge)](https://github.com/wrong-nebula/sculta)

> **Launch the Live Interactive Dual 3D `.glb` Viewer & 3D-Printable `.3mf` Gallery:**  
> 👉 **[https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)**  
> *(Compare ANY two of the **7 benchmark arms** across 4 model stacks side-by-side in synchronized Three.js PBR WebGL with 1-click presets, wireframe inspection, per-part visibility toggles, direct `.glb` & `.3mf` downloads, 1024 px quad renders, SVG blueprints, and full `Sculta-Pipe` source code.)*

---

## Executive Scorecard (9 Tasks · 3 Tiers · 7 Benchmark Arms)

- **Cloud Frontier:** **Gemini Helium (High)** via isolated Antigravity subagents
- **Local RTX 3090 (Latest):** **Hermes Agent** on **`Muse-Glimmer-1.5-30B (UD-Q5_K_M + glimmer-turbo v0.8.1)`** (`19.18 GB`, `262K` ctx, `q4_1/q8_0 SWA KV`, **speculative decoding · `149.1 tok/s` avg / `195.4 tok/s` peak**) — **$0.00 API cost**
- **Local RTX 3090 (Prior Q5_K_L):** **Hermes Agent** on **`Muse-Glimmer-1.5-30B (UD-Q5_K_L + glimmer-turbo v0.8.1)`** (`19.76 GB`, `262K` ctx) — **$0.00 API cost**
- **Local RTX 3090 (Baseline 4-bit):** **Hermes Agent** on **`Muse-Glimmer-1.5-30B (UD-Q4_K_XL + abliteration-lora + glimmer-turbo-win v0.7.3)`** (`15.69 GB` Unsloth GGUF, `mrfakename` `abliteration-lora.gguf`, `mmproj-Q8_0` VRAM-swap, `1M` ctx) — **$0.00 API cost**

| Tier | Gemini Helium (High) | **`UD-Q5_K_M + glimmer-turbo v0.8.1`** (Speculative · `149.1 tok/s`) | `UD-Q5_K_L + glimmer-turbo v0.8.1` | `UD-Q4_K_XL + abliteration-lora` (`v0.7.3` · 1M) |
|---|---:|---:|---:|---:|
| **Tier 1 — Core CAD (Tasks 1–4)** | **100.0** (`4/4`) | 96.25 (`4/4` · T4 in **`70.2s`**!) | **98.75** (`4/4` · T3 `100`) | 96.25 (`4/4`) |
| **Tier 2 — Mechanisms & Hero Assets (Tasks 5–8)** | **100.0** (`4/4`) | **100.0 Raw** (`4/4` PERFECT!) · 98.25 Tuned | 98.25 Raw & Tuned (`4/4`) | 82.00 Raw → **100.0** Tuned |
| **Tier 3 — Blind Image-to-3D (Task 9)** | **99.0** (`1/1`) | **64.0 Raw** (`.glb` exported) → **82.0 Tuned** (`+18`, `.glb`+`.3mf`) | 47.0 Raw → **84.0 Tuned** | 78.0 Raw → **85.0 Tuned** |
| **Overall 9-Task Raw Average** | **99.89** (`9/9`) | **`94.33 / 100` (`9/9` full GLB pass — BEST LOCAL RAW!)** | 92.78 (`8/9` GLB) | 87.89 (`8/9` GLB) |
| **Overall 9-Task Tuned / Best Average** | **99.89** (`9/9`) | **95.56 Tuned / `96.33` Best (`9/9`, $0.00)** | **`96.89` Tuned (`9/9`, $0.00)** | 96.67 Tuned (`9/9`, $0.00) |

---

## Head-to-Head Breakdown Across All 9 Tasks

| Tier | Task | Helium | `UD-Q5_K_M` Raw / Tuned (Speculative) | `UD-Q5_K_L` Raw / Tuned | `UD-Q4_K_XL + LoRA` (`v0.7.3`) Raw / Tuned | `UD-Q5_K_M` Speed |
|---|---|---:|---:|---:|---:|---:|
| T1 | **1. 4-Bolt Flange** | **100** | **100** | **100** | **100** | `203.5s` · `156.9 tok/s` |
| T1 | **2. Electronics Enclosure** | **100** | **95** | **95** | **95** | `270.9s` · `143.5 tok/s` |
| T1 | **3. Smooth SDF L-Bracket** | **100** | 90 | **100** | 90 | `527.7s` · `117.7 tok/s` |
| T1 | **4. Bearing + Brass Shaft** | **100** | **100** | **100** | **100** | **`70.2s`** · `154.0 tok/s` |
| T2 | **5. 4:1 Planetary Gearbox** | **100** | **100** | **100** | **100** | `738.4s` · `141.0 tok/s` |
| T2 | **6. Machinist Desk Vise** | **100** | **100** | **100** | **100** | `584.2s` · `163.7 tok/s` |
| T2 | **7. PIP 5-Knuckle EDC Case** | **100** | **100** | **100** | **100** | `751.8s` · `118.5 tok/s` |
| T2 | **8. Studio Condenser Mic Rig** | **100** | **100** Raw / 93 Tuned | 93 / 93 | 28 FAIL / **100** | `709.4s` · `142.9 tok/s` |
| T3 | **9. Blind Image-to-3D Hot-Rod** | **99** | 64 Raw / **82** Tuned | 47 / **84** | 78 / **85** | `1080s` · **`195.4 tok/s`** |

---

## Visual Showcase: `Muse-Glimmer-1.5-30B (UD-Q5_K_M + glimmer-turbo v0.8.1)`

### Task 8 — Studio Condenser Mic & Shock Mount (`100/100` Raw Breakthrough!)
| UD-Q5_K_M Raw (`100/100`, 9 parts, `142.9 tok/s`) | UD-Q5_K_M Tuned `-p sculta-3d` (`93/100`, 13 parts, `144.0 tok/s`) |
| :---: | :---: |
| ![UD-Q5_K_M Raw Task 8](assets/renders/turbo_q5m_raw_task_8.png) | ![UD-Q5_K_M Tuned Task 8](assets/renders/turbo_q5m_tuned_task_8.png) |
| [3D GLB](assets/models/turbo_q5m_raw_task_8.glb) · [SVG](assets/blueprints/turbo_q5m_raw_task_8.svg) · [Script](scripts/turbo_q5m_raw/task_8.sculta) | [3D GLB](assets/models/turbo_q5m_tuned_task_8.glb) · [SVG](assets/blueprints/turbo_q5m_tuned_task_8.svg) · [Script](scripts/turbo_q5m_tuned/task_8.sculta) |

### Task 9 — Blind Multimodal Image-to-3D Reconstruction (Zero Text Hints)
<p align="center">
  <img src="assets/reference/task_9_reference.jpg" alt="Task 9 Blind Image-to-3D Reference Sheet" width="440" />
</p>

| UD-Q5_K_M Raw (`64/100`, 22 parts, `195.4 tok/s`) | UD-Q5_K_M Tuned `-p sculta-3d` (`82/100`, 25 parts, `162.6 tok/s`) |
| :---: | :---: |
| ![UD-Q5_K_M Raw Task 9 Side](assets/renders/turbo_q5m_raw_task_9_profile.png) | ![UD-Q5_K_M Tuned Task 9 Side](assets/renders/turbo_q5m_tuned_task_9_profile.png) |
| [3D GLB](assets/models/turbo_q5m_raw_task_9.glb) · [Quad PNG](assets/renders/turbo_q5m_raw_task_9.png) · [Script](scripts/turbo_q5m_raw/task_9.sculta) | [3D GLB](assets/models/turbo_q5m_tuned_task_9.glb) · [3D Print .3MF](assets/printable/turbo_q5m_tuned_task_9.3mf) · [Quad PNG](assets/renders/turbo_q5m_tuned_task_9.png) · [Script](scripts/turbo_q5m_tuned/task_9.sculta) |

---

## Reusable `sculta-3d` Hermes Profile Template

Copy [`hermes-profile/sculta-3d/`](hermes-profile/sculta-3d/) into `~/.hermes/profiles/sculta-3d/`, rename `config.example.yaml` to `config.yaml` with your local endpoint and `sculta-mcp` path, and launch `hermes -p sculta-3d`.
