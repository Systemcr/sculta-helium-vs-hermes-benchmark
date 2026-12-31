# Sculta v0.5.1 3D CAD, Kinematics & Multimodal Image-to-3D Benchmark

[![Live 3D Interactive Viewer](https://img.shields.io/badge/Live_3D_WebGL_Viewer-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)
[![Sculta v0.5.1](https://img.shields.io/badge/Engine-Sculta_v0.5.1_(Pure_Rust)-orange?style=for-the-badge)](https://github.com/wrong-nebula/sculta)

> **Launch the Live 16-Arm Dual 3D `.glb` Viewer & 3D-Printable `.3mf` Gallery:**  
> 👉 **[https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)**  
> *(Compare ANY two of the **16 benchmark arms** across 7 model stacks — including the newly overwritten **`UD-IQ4_XS · Upgraded sculta-3d (v0.8.3)`** 9/9 run — side-by-side in synchronized Three.js PBR WebGL with 1-click presets, wireframe inspection, per-part visibility toggles, direct `.glb` & `.3mf` downloads, 1024 px quad renders, SVG blueprints, and full `Sculta-Pipe` source code.)*

---

## Executive Scorecard (9 Tasks · 3 Tiers · 16 Benchmark Arms)

All local RTX 3090 runs used **Hermes Agent (`hermes.exe`)** at **$0.00 API cost**.

| Tier | Gemini Helium (High) | **Upgraded `sculta-3d` · `UD-IQ4_XS`** (`v0.8.3` · 9/9) | Prev `UD-IQ4_XS` (`v0.8.1` · `1M`) | `Qwen4-35B-A3B` (`Q6_K_XL` · Strata) | `UD-Q5_K_M` (Spec) | `UD-Q5_K_L` | Prev `Q4_K` |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Tier 1 — Core CAD (1–4)** | **100.0** | **96.25** (`4/4`) | 96.25 (`4/4`) | 97.50 (`4/4`) | 96.25 (`4/4`) | **98.75** (`4/4`) | 96.25 (`4/4`) |
| **Tier 2 — Mechanisms & Hero (5–8)** | **100.0** | **96.25** (`4/4`; T5/T6/T8 **100**) | **100.0** Raw (`4/4`; Tuned T8 93) | 30.25 Raw* → **100.0** Tuned T8 | **100.0** Raw (`4/4`) | 98.25 (`4/4`) | 82.0 Raw → **100.0** Tuned |
| **Tier 3 — Blind Image-to-3D (9)** | **99.0** | **83.0** (`7.1m`, `0` v-to) | 83.0 Raw → 85.0 Tuned (`12.5m`) | 56.0 Raw* → **86.0** Tuned (29 parts) | 64.0 Raw → 82.0 Tuned | 47.0 Raw → 84.0 Tuned | 78.0 Raw → 85.0 Tuned |
| **Overall 9-Task Avg** | **99.89** | **`94.78 / 100` (`9/9`, `36.7m` — FASTEST FULL 9/9, `0` timeouts)** | **96.44** Raw / **96.67** Best (`45.0m`) | 63.00 Raw* / 75.11 Best | 94.33 Raw / 96.33 Best (`82.3m`) | 92.78 Raw / **96.89** Best (`81.0m`) | 87.89 Raw / 96.67 Best (`59.6m`) |

> \* **Transparency note on `Qwen4-35B-A3B` Raw:** `obra/superpowers` was globally enabled in Hermes's default profile during the Raw run, so its brainstorming/planning ceremony caused timeouts on complex Tier 2–3 prompts (T5, T7, T8, and T9 before final `.glb` export — though Raw T9 still produced a valid 24-part watertight `model.sculta`). With the `--oneshot` tuned profile (`-p sculta-3d-qwen4`), Qwen4-35B-A3B jumped to **100/100** on Task 8 (`804s`, 12 parts) and **86/100** on Task 9 (`1064s`, 29 parts, `.glb` + `.3mf` — highest local Task 9 score!).

---

## Visual Showcase: `Qwen4-35B-A3B UD3.5 Q6_K_XL (Strata 0.1.94 + MTP)` (`-p sculta-3d-qwen4`)

| Tuned Task 8 — Cyberpunk Lantern (`100/100`, 12 parts, `804s`, `161.7 tok/s`) | Tuned Task 9 — Blind Image-to-3D (`86/100`, 29 parts, `1064s`, `.glb`+`.3mf`) |
| :---: | :---: |
| ![Qwen4 Tuned Task 8](assets/renders/qwen4_35b_tuned_task_8.png) | ![Qwen4 Tuned Task 9 Side](assets/renders/qwen4_35b_tuned_task_9_profile.png) |
| [3D GLB](assets/models/qwen4_35b_tuned_task_8.glb) · [SVG](assets/blueprints/qwen4_35b_tuned_task_8.svg) · [Script](scripts/qwen4_35b_tuned/task_8.sculta) | [3D GLB](assets/models/qwen4_35b_tuned_task_9.glb) · [3D Print .3MF](assets/printable/qwen4_35b_tuned_task_9.3mf) · [Script](scripts/qwen4_35b_tuned/task_9.sculta) |

---

## Visual Showcase: `Hermes + Muse-Glimmer-1.5-30B (UD-IQ4_XS + glimmer-turbo v0.8.1)`

### Task 8 (`100/100` Raw in `470s` · `93/100` Tuned in `367s`)
| UD-IQ4_XS Raw (`100/100`, 12 parts, `470s`) | UD-IQ4_XS Tuned `-p sculta-3d` (`93/100`, 14 parts, `367s`) |
| :---: | :---: |
| ![UD-IQ4_XS Raw Task 8](assets/renders/turbo_iq4xs_raw_task_8.png) | ![UD-IQ4_XS Tuned Task 8](assets/renders/turbo_iq4xs_tuned_task_8.png) |
| [3D GLB](assets/models/turbo_iq4xs_raw_task_8.glb) · [SVG](assets/blueprints/turbo_iq4xs_raw_task_8.svg) · [Script](scripts/turbo_iq4xs_raw/task_8.sculta) | [3D GLB](assets/models/turbo_iq4xs_tuned_task_8.glb) · [SVG](assets/blueprints/turbo_iq4xs_tuned_task_8.svg) · [Script](scripts/turbo_iq4xs_tuned/task_8.sculta) |

### Task 9 — Blind Multimodal Image-to-3D (`83/100` Raw in `630s` · `85/100` Tuned in `750s`, `0` Timeouts!)
<p align="center">
  <img src="assets/reference/task_9_reference.jpg" alt="Task 9 Blind Image-to-3D Reference Sheet" width="440" />
</p>

| UD-IQ4_XS Raw (`83/100`, 34 parts, `630s`, `.glb`+`.3mf`) | UD-IQ4_XS Tuned `-p sculta-3d` (`85/100`, 36 parts, `750s`, `.glb`+`.3mf`) |
| :---: | :---: |
| ![UD-IQ4_XS Raw Task 9 Side](assets/renders/turbo_iq4xs_raw_task_9_profile.png) | ![UD-IQ4_XS Tuned Task 9 Side](assets/renders/turbo_iq4xs_tuned_task_9_profile.png) |
| [3D GLB](assets/models/turbo_iq4xs_raw_task_9.glb) · [3D Print .3MF](assets/printable/turbo_iq4xs_raw_task_9.3mf) · [Script](scripts/turbo_iq4xs_raw/task_9.sculta) | [3D GLB](assets/models/turbo_iq4xs_tuned_task_9.glb) · [3D Print .3MF](assets/printable/turbo_iq4xs_tuned_task_9.3mf) · [Script](scripts/turbo_iq4xs_tuned/task_9.sculta) |


---

## Bonus Architectural Challenge — Japanese 2-Story House Diorama (`HOUSE // 1989`)

> **Launch the 6-Arm Stylized Three.js House Diorama Viewer (Full Quant & Runtime Parameter Table + Sky Dome + Clouds + Shadows + Sunny / Golden Hour / Night):**  
> 👉 **[https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/diorama.html](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/diorama.html)**

| Cloud Gemini (`99/100`, `10.8m`, `98` parts) | **Qwen4-35B-A3B `UD3.5 Q6_K_XL`** (`Strata 0.1.94 + MTP`, `192K int8 KV`, `mmproj-BF16 GPU`, `95/100`, `29.4m`, `176.0 tok/s`) | **Qwen4-35B-A3B `UD3.5 Q4_K_XL`** (`Strata 0.1.94 + MTP`, `192K int8 KV`, `mmproj-BF16 GPU`, `70/100`*, `34.7m`, `221.7 tok/s`) | Muse-Glimmer `UD-IQ4_XS` (`glimmer-turbo v0.8.1`, `1M ctx`, `90/100`, `13.95m`, `185.0 tok/s`) |
| :---: | :---: | :---: | :---: |
| ![Cloud House Diorama](assets/renders/diorama_cloud_iso.png) | ![Qwen4 Q6_K_XL House Diorama](assets/renders/diorama_qwen4_35b_iso.png) | ![Qwen4 Q4_K_XL House Diorama](assets/renders/diorama_qwen4_35b_q4kxl_iso.png) | ![Glimmer House Diorama](assets/renders/diorama_hermes_iq4xs_iso.png) |
| [3D GLB](assets/models/diorama_cloud.glb) · [.3MF](assets/printable/diorama_cloud.3mf) · [Script](scripts/diorama/cloud.sculta) | [3D GLB](assets/models/diorama_qwen4_35b.glb) · [.3MF](assets/printable/diorama_qwen4_35b.3mf) · [Script](scripts/diorama/qwen4_35b.sculta) | [3D GLB](assets/models/diorama_qwen4_35b_q4kxl.glb) · [.3MF](assets/printable/diorama_qwen4_35b_q4kxl.3mf) · [Script](scripts/diorama/qwen4_35b_q4kxl.sculta) | [3D GLB](assets/models/diorama_hermes_iq4xs.glb) · [.3MF](assets/printable/diorama_hermes_iq4xs.3mf) · [Script](scripts/diorama/hermes_iq4xs.sculta) |

> \* **`Qwen4-35B-A3B UD3.5 Q4_K_XL`** hit `max_iterations_reached(80/80)` during Stage 4 zoom polish before running final `.glb`/`.3mf` export (`30/50` strict eng + `40/50` visual = `70/100`); its `model.sculta` itself evaluates cleanly (`94` watertight parts, `0` lint) and was exported via `sculta eval --strict` so you can orbit it live in `diorama.html`.

---

## Controlled 18-Run Blind A/B Profile Study & Upgraded `sculta-3d` (`Muse-Glimmer-1.5-30B UD-IQ4_XS`)

We ran a strictly controlled, 3-repeat alternating A/B test (`18` runs on **`Muse-Glimmer-1.5-30B UD-IQ4_XS + glimmer-turbo v0.8.3`**, `RTX 3090`, `superpowers` disabled, isolated disposable sessions, independent blind visual scoring on all 12 Task 9 & House renders) comparing the baseline `sculta-3d` profile against the initial audited profile, diagnosed three concrete defects from the blind visual audit, applied them directly into the production **`sculta-3d`** profile, and re-verified across all 3 tasks ([raw JSON](data/sculta_3d_ab_results.json)):

| Task | Baseline Control (`3` repeats, median) | Initial Audited Profile (`3` repeats, median) | **Final Upgraded `sculta-3d` (Live Profile)** | Key Takeaway |
|---|---:|---:|---:|---|
| **Task 8** (Cyberpunk Lantern) | `93/100` (`436.1s`, `0` v-to) | `100/100` (`311.7s`, `0` v-to) | **`100/100`** (`355.1s`, `0` v-to, `16` parts) | `+7 pts` & `-19%` faster (conformal `mechanical.md` recipe) |
| **Task 9** (Blind Image-to-3D) | `79/100` (`813.7s`, `1` v-to) | `72/100` (`404.1s`, `0` v-to) | **`83/100`** (`423.1s`, `0` v-to, `36` parts) | Restoring `high` vision effort + `180s` timeout fixed early exit |
| **House Diorama** (`HOUSE // 1989`) | `83/100` (`868.3s`, `3` v-to; best `91/100`) | `70/100` (`692.3s`, `0` v-to) | **`86/100`** (`520.4s`, `0` v-to, `79` parts + `146` inst) | Explicit `-Y` front convention fixed 180° flipped houses; `-40%` faster, `0` vision timeouts |

| Upgraded `sculta-3d` — Task 8 (`100/100`, `5.9m`) | Upgraded `sculta-3d` — Task 9 (`83/100`, `7.1m`) | Upgraded `sculta-3d` — House (`86/100`, `8.7m`) | Best A/B Control — House (`91/100`, `14.5m`) |
| :---: | :---: | :---: | :---: |
| ![Upgraded Task 8](assets/renders/sculta_3d_upgraded_task_8.png) | ![Upgraded Task 9](assets/renders/sculta_3d_upgraded_task_9_profile.png) | ![Upgraded House](assets/renders/diorama_hermes_iq4xs_upgraded_iso.png) | ![Best Control House](assets/renders/diorama_hermes_iq4xs_ab_best_iso.png) |
| [3D GLB](assets/models/sculta_3d_upgraded_task_8.glb) · [Script](scripts/sculta_3d_upgraded/task_8.sculta) | [3D GLB](assets/models/sculta_3d_upgraded_task_9.glb) · [.3MF](assets/printable/sculta_3d_upgraded_task_9.3mf) · [Script](scripts/sculta_3d_upgraded/task_9.sculta) | [3D GLB](assets/models/diorama_hermes_iq4xs_upgraded.glb) · [.3MF](assets/printable/diorama_hermes_iq4xs_upgraded.3mf) · [Script](scripts/diorama/hermes_iq4xs_upgraded.sculta) | [3D GLB](assets/models/diorama_hermes_iq4xs_ab_best.glb) · [.3MF](assets/printable/diorama_hermes_iq4xs_ab_best.3mf) · [Script](scripts/diorama/hermes_iq4xs_ab_best.sculta) |
