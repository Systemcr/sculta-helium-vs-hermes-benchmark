# Sculta v0.5.1 3D CAD, Kinematics & Multimodal Image-to-3D Benchmark: Gemini Helium (High) vs. Hermes Agent (Muse-Glimmer-1.5-30B)

[![Live 3D Interactive Viewer](https://img.shields.io/badge/Live_3D_WebGL_Viewer-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)
[![Sculta v0.5.1](https://img.shields.io/badge/Engine-Sculta_v0.5.1_(Pure_Rust)-orange?style=for-the-badge)](https://github.com/wrong-nebula/sculta)

> **Launch the Live Interactive Dual 3D `.glb` Viewer & 3D-Printable `.3mf` Gallery:**  
> 👉 **[https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/](https://systemcr.github.io/sculta-helium-vs-hermes-benchmark/)**  
> *(Includes synchronized side-by-side Three.js PBR WebGL viewports, pinned Image-to-3D reference comparison, wireframe inspection, per-part visibility toggles, direct `.glb` & `.3mf` downloads, 1024 px quad renders, SVG blueprints, and full `Sculta-Pipe` source code.)*

---

## Executive Scorecard (9 Tasks Across 3 Difficulty Tiers)

- **Arm A (Cloud Frontier):** **Gemini Helium (High)** via isolated Antigravity subagents
- **Arm B (Local 24 GB GPU):** **Hermes Agent** connected to a local headless **RTX 3090 24 GB** server running **`Muse-Glimmer-1.5-30B`** (`Q4_K`, `1,048,576` context + ViT-G/14 vision, OpenAI-compatible HTTP endpoint) — **$0.00 API cost**

| Tier | Gemini Helium (High) | Hermes Agent (`Muse-Glimmer-1.5-30B` · 3090) | Speed Ratio |
|---|---:|---:|---:|
| **Tier 1 — Core CAD (Tasks 1–4)** | **100.0 / 100** (`4/4` pass · `271.0 s`) | **96.25 / 100** (`4/4` pass · `667.3 s`) | **2.46×** |
| **Tier 2 — Complex Mechanisms & Hero Assets (Tasks 5–8)** | **100.0 / 100** (`4/4` pass · `855.0 s`) | **82.00 / 100** baseline → **`100.0 / 100` tuned** (`4/4` pass) | **2.14×** |
| **Tier 3 — Blind Multimodal Image-to-3D (Task 9)** | **99.0 / 100** (`1/1` pass · `448.0 s`) | **78.00 / 100** baseline → **`85.0 / 100` tuned** (`739.1 s`, 31% faster) | **1.65×** |
| **Overall (All 9 Tasks)** | **99.89 / 100** (`9/9` pass · `1,574.0 s`) | **87.89 / 100** baseline (`8/9`) → **`96.67 / 100` tuned (`9/9` pass, $0.00)** | **2.05×** |

---

## Impact of the `sculta-3d` Hermes Profile (`sculta-mcp` + Skills Ablation)

Wiring native **`sculta-mcp`** (`eval`, `inspect`, `tx`, `export`) + Sculta's official `SKILL.md` + our reusable [`sculta-image-to-3d` skill](hermes-profile/sculta-3d/skills/sculta-image-to-3d/SKILL.md) into a dedicated `sculta-3d` Hermes profile (`creation_nudge_interval: 0`, 256K context, `.no-bundled-skills`) produced a dramatic jump on the exact same local RTX 3090 (`muse-glimmer-1.5-30b`):

| Task | Hermes Baseline (Raw CLI) | Hermes Tuned (`-p sculta-3d`) | Gemini Helium (High) | Key Improvement from `sculta-3d` Profile |
|---|---:|---:|---:|---|
| **Task 8 — Studio Mic & Shock Mount** | `28/100` (FAILED, 0 parts, `497s`) | **`100/100`** (`15` parts, `0` lint, `493s`, `97.0%` cache) | `100/100` (`17` parts, `329s`) | **`+72 pts`** — stateful `sculta-mcp` + `intent("seated")` eliminated full-file rollback and cut output tokens by `36%` |
| **Task 9 — Blind Image-to-3D Hot-Rod** | `78/100` (`1080s` timeout, solid disks, 1 pipe) | **`85/100`** (`739s` clean exit, `24` parts, `93.5%` cache) | `99/100` (`37` parts, `448s`) | **`+7 pts` & `31%` faster** — added real wheel-arch cutouts, 10-spoke open wheels, and 4 side exhausts per side |

| Task 8 — Hermes Tuned (`100/100`) | Task 9 — Hermes Baseline (`78/100`) vs. Tuned (`85/100`) |
| :---: | :---: |
| ![Hermes Tuned Task 8](assets/renders/hermes_tuned_task_8.png) | ![Hermes Tuned Task 9](assets/renders/hermes_tuned_task_9.png) |
| [3D GLB](assets/models/hermes_tuned_task_8.glb) · [SVG](assets/blueprints/hermes_tuned_task_8.svg) · [Script](scripts/hermes_tuned/task_8.sculta) | [3D GLB](assets/models/hermes_tuned_task_9.glb) · [3D Print .3MF](assets/printable/hermes_tuned_task_9.3mf) · [Profile PNG](assets/renders/hermes_tuned_task_9_profile.png) · [Script](scripts/hermes_tuned/task_9.sculta) |

> **Reusable Hermes Profile Template:** Copy [`hermes-profile/sculta-3d/`](hermes-profile/sculta-3d/) into `~/.hermes/profiles/sculta-3d/`, rename `config.example.yaml` to `config.yaml` with your endpoint & `sculta-mcp` path, and run `hermes -p sculta-3d`!

---

## Tier 3 — Blind Multimodal Image-to-3D Reconstruction (Task 9)

Both agents were given **only `reference.jpg` with ZERO textual hints** describing the object — every proportion, sub-part, color, and material had to be perceived directly from the image and refined via visual feedback renders.

### Input Reference Image (`reference.jpg`)
<p align="center">
  <img src="assets/reference/task_9_reference.jpg" alt="Task 9 Blind Image-to-3D Reference Sheet" width="460" />
</p>

### Side-by-Side 3D Reconstruction Results
| Gemini Helium (High) — `99/100` · `448.0 s` (`37` parts, `11` PBR mats) | Hermes + Muse-Glimmer-1.5-30B — `78/100` · `1,080.0 s` (`35` parts) |
| :---: | :---: |
| ![Helium Task 9 Quad](assets/renders/helium_task_9.png) | ![Hermes Task 9 Quad](assets/renders/hermes_task_9.png) |
| ![Helium Task 9 Side](assets/renders/helium_task_9_profile.png) | ![Hermes Task 9 Side](assets/renders/hermes_task_9_profile.png) |
| [3D GLB](assets/models/helium_task_9.glb) · [3D Print .3MF](assets/printable/helium_task_9.3mf) · [SVG](assets/blueprints/helium_task_9.svg) · [Script](scripts/helium/task_9.sculta) | [3D GLB](assets/models/hermes_task_9.glb) · [3D Print .3MF](assets/printable/hermes_task_9.3mf) · [SVG](assets/blueprints/hermes_task_9.svg) · [Script](scripts/hermes/task_9.sculta) |

#### 8-Point Blind Visual Fidelity Audit (40 pts max)
| Visual Checkpoint | Helium | Hermes (3090) | Notes |
|---|---:|---:|---|
| 1. Fastback Coupe Silhouette & Louvers | **5.0 / 5** | 3.0 / 5 | Helium lofted tumblehome body + ducktail + 3 C-pillar louvers; Hermes used flat slab sides |
| 2. Exposed Chrome V8 Supercharger | **5.0 / 5** | 2.5 / 5 | Helium built triple-bore scoop + ribbed blower + belt/pulleys; Hermes built 4-post block |
| 3. Quad Side-Exit Zoomie Exhausts | **5.0 / 5** | 1.5 / 5 | Helium swept 4 Bezier pipes per side; Hermes placed 1 single cylinder on one side |
| 4. Staggered Spoked Wheels & Tires | **5.0 / 5** | 2.0 / 5 | Helium built hollow tires + 5 Y-split spokes (`Ø14.6` rear / `Ø12.0` front); Hermes used equal solid disks |
| 5. Lime-Green Glazing & Cabin Interior | **5.0 / 5** | 2.5 / 5 | Helium built translucent raked windshield/rear glass + interior bucket seats; Hermes used flat side panels |
| 6. White Body + Gray Grille/Bumpers | **5.0 / 5** | 3.0 / 5 | Helium matched Charger dual-cavity front grille & tucked bumpers; Hermes built flat fascia |
| 7. Side Flame Livery & Quarter Logo | **4.0 / 5** | 2.0 / 5 | Helium conformally wrapped 3-color flowing flames + rear arch stripe + green logo; Hermes built sawtooth triangles |
| 8. 3D Coherence & Grounding (`Z=0`) | **5.0 / 5** | 1.5 / 5 | Both grounded at `Z=0`; Helium cleanly cut wheel wells and tucked chassis |
| **Visual Fidelity Total** | **39.0 / 40** | **18.0 / 40** | Both passed strict watertightness (`WT=ok NM=0 B=0`, `0` lint) + `.glb`/`.3mf` export (`+60` pts) |

---

## Tier 2 — Complex Mechanisms & Useful 3D Assets (Tasks 5–8)

| Task | Helium | Hermes (3090) | Downloads & Visuals |
|---|---:|---:|---|
| **5. 4:1 Planetary Gearbox** (`6` parts + `.3mf`) | **100** (`158s`) | **100** (`398s`) | [Helium PNG](assets/renders/helium_task_5.png) · [Hermes PNG](assets/renders/hermes_task_5.png) · [Helium 3MF](assets/printable/helium_task_5.3mf) · [Hermes 3MF](assets/printable/hermes_task_5.3mf) |
| **6. Machinist Desk Vise** (`slide_clear` + `.3mf`) | **100** (`155s`) | **100** (`472s`) | [Helium PNG](assets/renders/helium_task_6.png) · [Hermes PNG](assets/renders/hermes_task_6.png) · [Helium 3MF](assets/printable/helium_task_6.3mf) · [Hermes 3MF](assets/printable/hermes_task_6.3mf) |
| **7. PIP 5-Knuckle EDC Case** (`120° swing_clear` + `.3mf`) | **100** (`213s`) | **100** (`464s`) | [Helium PNG](assets/renders/helium_task_7.png) · [Hermes PNG](assets/renders/hermes_task_7.png) · [Helium 3MF](assets/printable/helium_task_7.3mf) · [Hermes 3MF](assets/printable/hermes_task_7.3mf) |
| **8. Studio Condenser Mic Rig** (`17` parts, `--profile visual`) | **100** (`329s`) | **28** (`497s` cap) | [Helium PNG](assets/renders/helium_task_8.png) · [Helium GLB](assets/models/helium_task_8.glb) · [Hermes Script](scripts/hermes/task_8.sculta) |

---

## Tier 1 — Foundational Mechanical CAD (Tasks 1–4)

| Task | Helium | Hermes (3090) | Visual Renders & Downloads |
|---|---:|---:|---|
| **1. 4-Bolt Flange** (`80×40×8 mm`) | **100** (`60s`) | **100** (`125s`) | [Helium PNG](assets/renders/helium_task_1.png) · [Hermes PNG](assets/renders/hermes_task_1.png) · [Helium GLB](assets/models/helium_task_1.glb) · [Hermes GLB](assets/models/hermes_task_1.glb) |
| **2. Electronics Enclosure** (`100×68×28 mm`) | **100** (`54s`) | **95** (`155s`) | [Helium PNG](assets/renders/helium_task_2.png) · [Hermes PNG](assets/renders/hermes_task_2.png) · [Helium GLB](assets/models/helium_task_2.glb) · [Hermes GLB](assets/models/hermes_task_2.glb) |
| **3. Smooth SDF L-Bracket** (`60×36×60 mm`) | **100** (`109s`) | **90** (`138s`) | [Helium PNG](assets/renders/helium_task_3.png) · [Hermes PNG](assets/renders/hermes_task_3.png) · [Helium GLB](assets/models/helium_task_3.glb) · [Hermes GLB](assets/models/hermes_task_3.glb) |
| **4. Bearing + Brass Shaft** (`--scene` + `assert`) | **100** (`48s`) | **100** (`249s`) | [Helium PNG](assets/renders/helium_task_4.png) · [Hermes PNG](assets/renders/hermes_task_4.png) · [Helium GLB](assets/models/helium_task_4.glb) · [Hermes GLB](assets/models/hermes_task_4.glb) |
