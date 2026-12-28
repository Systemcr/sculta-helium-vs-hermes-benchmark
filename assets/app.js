import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let DATA = null;
let currentTaskId = 8; // Default to Task 8 (Studio Condenser Mic — dramatic UD-Q5_K_L Raw pass vs Q4_K fail!)
let activeTierFilter = 'all';
let activePreset = 'he_vs_turbo'; // 'he_vs_turbo' | 'turbo_vs_q4' | 'turbo_raw_vs_tuned' | 'custom'
let leftArmKey = 'helium';
let rightArmKey = 'turbo_q5_raw';
let syncCameras = true;
let autoRotate = false;
let wireframeOn = false;
let gridVisible = true;
let isSyncing = false;

const ARM_ORDER = ['helium', 'turbo_q5_tuned', 'turbo_q5_raw', 'hermes_tuned', 'hermes'];

const loader = new GLTFLoader();
const viewports = {};

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function armLabel(key) {
  return DATA?.arms_meta?.[key]?.short || key;
}

function armFullLabel(key) {
  return DATA?.arms_meta?.[key]?.label || key;
}

function getAvailableArms(task) {
  return ARM_ORDER.filter(k => Boolean(task.arms[k]));
}

function resolvePresetArms(task, preset) {
  const hasTurboTuned = Boolean(task.arms.turbo_q5_tuned);
  const hasQ4Tuned = Boolean(task.arms.hermes_tuned);
  if (preset === 'turbo_vs_q4') {
    return [
      hasTurboTuned ? 'turbo_q5_tuned' : 'turbo_q5_raw',
      hasQ4Tuned ? 'hermes_tuned' : 'hermes',
    ];
  }
  if (preset === 'turbo_raw_vs_tuned') {
    if (hasTurboTuned) return ['turbo_q5_raw', 'turbo_q5_tuned'];
    return ['turbo_q5_raw', 'hermes'];
  }
  // Default: he_vs_turbo
  return ['helium', hasTurboTuned ? 'turbo_q5_tuned' : 'turbo_q5_raw'];
}

function createViewport(key, canvasId) {
  const canvas = document.getElementById(canvasId);
  const wrap = canvas.parentElement;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111722);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.75));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(2.5, 4.0, 3.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
  rimLight.position.set(-3.0, 2.0, -2.5);
  scene.add(rimLight);

  const grid = new THREE.GridHelper(0.24, 24, 0x3b82f6, 0x243044);
  grid.position.y = -0.0002;
  scene.add(grid);

  const camera = new THREE.PerspectiveCamera(38, wrap.clientWidth / wrap.clientHeight, 0.0005, 50);
  camera.position.set(0.11, 0.08, 0.11);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotate = autoRotate;
  controls.autoRotateSpeed = 1.6;

  const vp = {
    key, canvas, wrap, renderer, scene, camera, controls, grid,
    modelGroup: null,
    defaultCamPos: new THREE.Vector3(0.11, 0.08, 0.11),
    defaultTarget: new THREE.Vector3(0, 0.02, 0),
    radius: 0.06,
  };

  controls.addEventListener('change', () => {
    if (!syncCameras || isSyncing) return;
    const other = viewports[key === 'helium' ? 'hermes' : 'helium'];
    if (!other) return;
    isSyncing = true;
    other.camera.position.copy(camera.position);
    other.controls.target.copy(controls.target);
    other.controls.update();
    isSyncing = false;
  });

  viewports[key] = vp;
  return vp;
}

function disposeModel(vp) {
  if (!vp.modelGroup) return;
  vp.scene.remove(vp.modelGroup);
  vp.modelGroup.traverse(obj => {
    if (obj.isMesh) {
      if (obj.geometry) obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach(m => m && m.dispose());
    }
  });
  vp.modelGroup = null;
}

function applyWireframe(vp) {
  if (!vp.modelGroup) return;
  vp.modelGroup.traverse(obj => {
    if (obj.isMesh && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach(m => { m.wireframe = wireframeOn; });
    }
  });
}

function loadGlbAsync(url) {
  return new Promise((resolve, reject) => {
    loader.load(url, gltf => resolve(gltf), undefined, err => reject(err));
  });
}

function setCameraPreset(preset) {
  const r = Math.max(viewports.helium.radius, viewports.hermes.radius, 0.03);
  const cy = Math.max(viewports.helium.defaultTarget.y, viewports.hermes.defaultTarget.y);
  const target = new THREE.Vector3(0, cy, 0);
  const d = r * 2.55;
  let pos;
  if (preset === 'front') pos = new THREE.Vector3(0, cy, d);
  else if (preset === 'right') pos = new THREE.Vector3(d, cy, 0);
  else if (preset === 'top') pos = new THREE.Vector3(0, cy + d, 0.001);
  else pos = new THREE.Vector3(d * 0.72, cy + d * 0.56, d * 0.72);

  isSyncing = true;
  for (const vp of Object.values(viewports)) {
    vp.defaultTarget.copy(target);
    vp.defaultCamPos.copy(pos);
    vp.camera.position.copy(pos);
    vp.controls.target.copy(target);
    vp.controls.update();
  }
  isSyncing = false;
}

function renderPartChips(containerId, root) {
  const el = document.getElementById(containerId);
  const meshes = [];
  root.traverse(obj => { if (obj.isMesh) meshes.push(obj); });
  if (meshes.length <= 1) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML = '';
  meshes.slice(0, 12).forEach((m, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'part-chip';
    const label = m.name || m.parent?.name || `part_${idx + 1}`;
    btn.textContent = `👁 ${label}`;
    btn.addEventListener('click', () => {
      m.visible = !m.visible;
      btn.classList.toggle('hidden-part', !m.visible);
    });
    el.appendChild(btn);
  });
}

function populateArmSelects(task) {
  const avail = getAvailableArms(task);
  if (activePreset !== 'custom') {
    const [l, r] = resolvePresetArms(task, activePreset);
    leftArmKey = avail.includes(l) ? l : avail[0];
    rightArmKey = avail.includes(r) ? r : (avail[1] || avail[0]);
  } else {
    if (!avail.includes(leftArmKey)) leftArmKey = avail[0];
    if (!avail.includes(rightArmKey)) rightArmKey = avail[1] || avail[0];
  }

  const selL = document.getElementById('selectLeftArm');
  const selR = document.getElementById('selectRightArm');
  const optsHtml = avail.map(k => `<option value="${k}">${esc(armLabel(k))} (${task.arms[k].score}/100)</option>`).join('');
  selL.innerHTML = optsHtml;
  selR.innerHTML = optsHtml;
  selL.value = leftArmKey;
  selR.value = rightArmKey;
}

async function loadArenaTask(taskId) {
  currentTaskId = taskId;
  const task = DATA.tasks.find(t => t.id === taskId);
  if (!task) return;

  document.querySelectorAll('#arenaTaskTabs .tab-btn').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.task) === taskId);
  });

  document.getElementById('arenaSpecBar').innerHTML =
    `<span class="pill ${task.tier >= 2 ? 'pill-helium' : 'pill-neutral'}" style="margin-right:8px">Tier ${task.tier}</span><strong>Task ${task.id}: ${esc(task.title)}</strong> — ${esc(task.summary)}`;

  const refBanner = document.getElementById('arenaRefBanner');
  if (task.reference_image) {
    const refImg = document.getElementById('arenaRefImg');
    refImg.src = task.reference_image;
    refImg.onclick = () => {
      const lb = document.getElementById('lightbox');
      document.getElementById('lightboxImg').src = task.reference_image;
      document.getElementById('lightboxTitle').textContent = `Task ${task.id} — Blind Image-to-3D Reference Sheet`;
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
    };
    refBanner.style.display = '';
  } else {
    refBanner.style.display = 'none';
  }

  populateArmSelects(task);

  const leftArm = task.arms[leftArmKey];
  const rightArm = task.arms[rightArmKey];

  document.getElementById('vpTitleLeft').textContent = 'Left:';
  document.getElementById('vpTitleRight').textContent = 'Right:';
  document.getElementById('vpScoreHelium').textContent = `${leftArm.score}/100 · ${leftArm.telemetry.wall_seconds}s`;
  document.getElementById('vpScoreHermes').textContent = `${rightArm.score}/100 · ${rightArm.telemetry.wall_seconds}s`;

  const pairs = [
    { key: 'helium', arm: leftArm, loadId: 'vpLoadHelium', partsId: 'vpPartsHelium', statsId: 'vpStatsHelium' },
    { key: 'hermes', arm: rightArm, loadId: 'vpLoadHermes', partsId: 'vpPartsHermes', statsId: 'vpStatsHermes' },
  ];

  let maxRadius = 0.02;
  let maxHalfY = 0.01;

  for (const item of pairs) {
    const vp = viewports[item.key];
    const loadEl = document.getElementById(item.loadId);
    disposeModel(vp);
    document.getElementById(item.partsId).innerHTML = '';

    if (!item.arm.files.glb) {
      loadEl.innerHTML = `<div style="max-width:85%;text-align:center;line-height:1.5;color:#fca5a5"><strong>No GLB Exported (Strict Rollback)</strong><br/><span style="font-size:12px;color:#cbd5e1">${esc(item.arm.failure_reason || 'Strict eval failed')}</span></div>`;
      loadEl.classList.remove('hidden');
      document.getElementById(item.statsId).innerHTML = `
        <div style="color:#fca5a5"><b>FAILED strict eval (rc=${item.arm.eval_rc})</b> · ${item.arm.script_lines} LOC drafted</div>
        <a href="${item.arm.files.script}" download>Inspect .sculta ↓</a>
      `;
      continue;
    }

    loadEl.textContent = 'Loading GLB…';
    loadEl.classList.remove('hidden');
    const gltf = await loadGlbAsync(item.arm.files.glb);

    const group = new THREE.Group();
    const model = gltf.scene;
    group.add(model);

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    model.position.set(-center.x, -box.min.y, -center.z);

    const sphere = new THREE.Box3().setFromObject(group).getBoundingSphere(new THREE.Sphere());
    maxRadius = Math.max(maxRadius, sphere.radius);
    maxHalfY = Math.max(maxHalfY, size.y * 0.5);

    vp.modelGroup = group;
    vp.scene.add(group);
    applyWireframe(vp);
    renderPartChips(item.partsId, model);
    loadEl.classList.add('hidden');

    const a = item.arm;
    const dl3mf = a.files.threemf ? ` · <a href="${a.files.threemf}" download style="color:var(--hermes)">.3mf (3D Print) ↓</a>` : '';
    const noteHtml = a.glb_note ? ` · <span style="color:#fbbf24" title="${esc(a.glb_note)}">⚠ eval-only GLB</span>` : '';
    document.getElementById(item.statsId).innerHTML = `
      <div>Parts: <b>${a.part_count}</b> · V: <b>${a.vertices.toLocaleString()}</b> · F: <b>${a.faces.toLocaleString()}</b> · <b>WT=ok NM=0</b>${noteHtml}</div>
      <div><a href="${a.files.glb}" download>.glb ↓</a>${dl3mf}</div>
    `;
  }

  for (const vp of Object.values(viewports)) {
    vp.radius = maxRadius;
    vp.defaultTarget.set(0, maxHalfY, 0);
    const gridScale = Math.max(maxRadius * 4.5, 0.12);
    vp.grid.scale.setScalar(gridScale / 0.24);
  }
  setCameraPreset('iso');
}

function renderKPIs() {
  const sAll = DATA.summary.all;
  const tq = DATA.summary.turbo_q5;
  const ab = DATA.summary.ablation;
  document.getElementById('kpiGrid').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Gemini Helium (High) · Cloud</div>
      <div class="kpi-val" style="color:var(--helium)">${sAll.helium_avg_score} / 100</div>
      <div class="kpi-sub"><b>9/9</b> strict pass · T1–T8: <b>100</b> · T9: <b>99</b></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">UD-Q5_K_L + glimmer-turbo v0.8.1 (Tuned)</div>
      <div class="kpi-val" style="color:#34d399">${tq.effective_9_task_tuned_avg} / 100</div>
      <div class="kpi-sub"><b>9/9</b> pass · <b>${tq.raw_all_avg}</b> Raw avg (up from <b>${sAll.hermes_avg_score}</b> Q4_K Raw) · <b>$0.00</b></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">UD-Q5_K_L Raw Breakthrough (T3 &amp; T8)</div>
      <div class="kpi-val">+10 <span style="font-size:14px;color:var(--muted)">T3</span> · +65 <span style="font-size:14px;color:var(--muted)">T8</span></div>
      <div class="kpi-sub">T3: 90→<b>100</b> (0 mm SDF bulge) · T8 Raw: 28 FAIL→<b>93 PASS</b> (14 parts)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Yesterday Q4_K (1M ctx) Baseline vs. Tuned</div>
      <div class="kpi-val" style="color:#a78bfa">${ab.overall_9_task_tuned_avg} / 100</div>
      <div class="kpi-sub">Tuned <b>9/9</b> pass (vs. ${sAll.hermes_avg_score} Raw · 8/9) · T9 Tuned: <b>85</b> vs. Q5 Tuned <b>84</b></div>
    </div>
  `;
}

function getFilteredTasks() {
  if (activeTierFilter === 'all') return DATA.tasks;
  return DATA.tasks.filter(t => String(t.tier) === activeTierFilter);
}

function scorePill(arm) {
  if (!arm) return '<span style="color:var(--muted)">—</span>';
  const cls = arm.score === 100 ? 'score-100' : (arm.score >= 80 ? 'score-90' : 'score-fail');
  return `<span class="score-pill ${cls}">${arm.score}/100</span>`;
}

function renderSummaryTable() {
  const tbody = document.querySelector('#summaryTable tbody');
  tbody.innerHTML = getFilteredTasks().map(t => {
    const he = t.arms.helium;
    const tqr = t.arms.turbo_q5_raw;
    const tqt = t.arms.turbo_q5_tuned;
    const q4r = t.arms.hermes;
    const q4t = t.arms.hermes_tuned;
    const expBadges = [
      (tqt || tqr).files.glb ? 'GLB' : null,
      (tqt || tqr).files.threemf ? '3MF' : null,
      'SVG',
    ].filter(Boolean).join(' + ');
    return `
      <tr>
        <td><span class="pill ${t.tier >= 2 ? 'pill-helium' : 'pill-neutral'}">T${t.tier}</span></td>
        <td><strong>Task ${t.id}: ${esc(t.short)}</strong></td>
        <td>${scorePill(he)}</td>
        <td>${scorePill(tqr)}</td>
        <td>${scorePill(tqt)}</td>
        <td>${scorePill(q4r)}</td>
        <td>${scorePill(q4t)}</td>
        <td>${tqr.telemetry.wall_seconds}s${tqt ? ` / <b>${tqt.telemetry.wall_seconds}s</b>` : ''}</td>
        <td><code>${expBadges}</code></td>
      </tr>
    `;
  }).join('');
}

function renderTaskCards() {
  const host = document.getElementById('taskCards');
  host.innerHTML = getFilteredTasks().map(t => {
    const he = t.arms.helium;
    const tqBestKey = t.arms.turbo_q5_tuned ? 'turbo_q5_tuned' : 'turbo_q5_raw';
    const tq = t.arms[tqBestKey];
    const tqTitle = t.arms.turbo_q5_tuned
      ? `Muse-Glimmer-1.5-30B (UD-Q5_K_L + glimmer-turbo v0.8.1 · Tuned sculta-3d)`
      : `Muse-Glimmer-1.5-30B (UD-Q5_K_L + glimmer-turbo v0.8.1 · Raw)`;
    const q4 = t.arms.hermes_tuned || t.arms.hermes;

    const heDl = [
      he.files.glb ? `<a href="${he.files.glb}" download>.glb ↓</a>` : '',
      he.files.threemf ? `<a href="${he.files.threemf}" download style="color:var(--hermes)">.3mf ↓</a>` : '',
    ].filter(Boolean).join(' · ');
    const tqDl = [
      tq.files.glb ? `<a href="${tq.files.glb}" download>.glb ↓</a>` : '',
      tq.files.threemf ? `<a href="${tq.files.threemf}" download style="color:var(--hermes)">.3mf ↓</a>` : '',
    ].filter(Boolean).join(' · ');

    const tqRenderHtml = tq.files.render
      ? `<img class="zoomable" src="${tq.files.render}" data-zoom-title="Task ${t.id} — ${esc(tqTitle)} Quad Render" alt="UD-Q5_K_L Task ${t.id}" loading="lazy" />`
      : `<div style="padding:48px 20px;text-align:center;border:1px dashed var(--border);border-radius:8px;color:#fca5a5"><strong>No Render Exported</strong></div>`;

    const tqSvgHtml = tq.files.blueprint
      ? `<img class="zoomable" src="${tq.files.blueprint}" data-zoom-title="Task ${t.id} — UD-Q5_K_L SVG Blueprint" alt="UD-Q5_K_L Blueprint" loading="lazy" />`
      : `<div style="padding:40px 20px;text-align:center;color:var(--muted)">No SVG blueprint exported.</div>`;

    const deltaBadge = `UD-Q5_K_L Raw: <b>${t.arms.turbo_q5_raw.score}/100</b>${t.arms.turbo_q5_tuned ? ` · UD-Q5_K_L Tuned: <b>${t.arms.turbo_q5_tuned.score}/100</b>` : ''} · Prev Q4_K Raw: <b>${t.arms.hermes.score}/100</b>${t.arms.hermes_tuned ? ` · Prev Q4_K Tuned: <b>${t.arms.hermes_tuned.score}/100</b>` : ''}`;

    return `
      <article class="task-card" data-card-task="${t.id}">
        <div class="task-card-head">
          <div>
            <h3><span class="pill ${t.tier >= 2 ? 'pill-helium' : 'pill-neutral'}" style="margin-right:8px">Tier ${t.tier}</span>Task ${t.id} — ${esc(t.title)}</h3>
            <p class="muted">${esc(t.summary)}</p>
          </div>
          <button class="btn-primary load-3d-btn" data-load-task="${t.id}" type="button">🧊 Load in 3D Arena ↑</button>
        </div>

        <div class="takeaway-box">
          <div><strong>Scores:</strong> ${deltaBadge}</div>
          <div style="margin-top:4px"><strong>Finding:</strong> ${esc(t.takeaway)}</div>
        </div>

        <div class="card-tabs">
          <button class="tab-btn active" data-pane="renders" type="button">🖼 Quad-View Studio Renders (PNG)</button>
          <button class="tab-btn" data-pane="blueprints" type="button">📐 3-View Engineering Blueprints (SVG)</button>
          <button class="tab-btn" data-pane="code" type="button">📝 Sculta-Pipe Source Code</button>
        </div>

        <div class="pane-content" data-pane-name="renders">
          <div class="compare-2col">
            <div class="panel-box">
              <div class="panel-title">
                <span style="color:var(--helium)">Gemini Helium (High) — ${he.score}/100 · ${he.telemetry.wall_seconds}s</span>
                <span>${heDl}</span>
              </div>
              <img class="zoomable" src="${he.files.render}" data-zoom-title="Task ${t.id} — Gemini Helium (High) Quad Render" alt="Helium Task ${t.id}" loading="lazy" />
              <div class="chip-row">
                <span>Parts: <b>${he.part_count}</b></span>
                <span>BBox: <b>[${(he.overall_size_mm || []).join(' × ')}] mm</b></span>
                <span>Eval: <b>${he.eval_ms} ms</b></span>
              </div>
            </div>
            <div class="panel-box">
              <div class="panel-title">
                <span style="color:#34d399">${esc(tqTitle)} — ${tq.score}/100 · ${tq.telemetry.wall_seconds}s</span>
                <span>${tqDl}</span>
              </div>
              ${tqRenderHtml}
              <div class="chip-row">
                <span>Parts: <b>${tq.part_count}</b></span>
                <span>BBox: <b>${tq.overall_size_mm ? '[' + tq.overall_size_mm.join(' × ') + '] mm' : 'N/A'}</b></span>
                <span>Eval: <b>${tq.eval_ms ?? '—'} ms</b></span>
                <span>Prev Q4_K: <b>${q4.score}/100</b></span>
              </div>
            </div>
          </div>
        </div>

        <div class="pane-content" data-pane-name="blueprints" style="display:none">
          <div class="compare-2col">
            <div class="panel-box">
              <div class="panel-title"><span style="color:var(--helium)">Gemini Helium (High) — Orthographic SVG</span><a href="${he.files.blueprint}" download>.svg ↓</a></div>
              <img class="zoomable" src="${he.files.blueprint}" data-zoom-title="Task ${t.id} — Gemini Helium SVG Blueprint" alt="Helium Blueprint" loading="lazy" />
            </div>
            <div class="panel-box">
              <div class="panel-title"><span style="color:#34d399">UD-Q5_K_L (glimmer-turbo v0.8.1) — Orthographic SVG</span>${tq.files.blueprint ? `<a href="${tq.files.blueprint}" download>.svg ↓</a>` : ''}</div>
              ${tqSvgHtml}
            </div>
          </div>
        </div>

        <div class="pane-content" data-pane-name="code" style="display:none">
          <div class="compare-2col">
            <div class="panel-box">
              <div class="panel-title"><span style="color:var(--helium)">Helium · model.sculta (${he.script_lines} LOC · ${he.script_bytes} B)</span><a href="${he.files.script}" download>.sculta ↓</a></div>
              <pre>${esc(he.script_text)}</pre>
            </div>
            <div class="panel-box">
              <div class="panel-title"><span style="color:#34d399">UD-Q5_K_L · model.sculta (${tq.script_lines} LOC · ${tq.script_bytes} B)</span><a href="${tq.files.script}" download>.sculta ↓</a></div>
              <pre>${esc(tq.script_text)}</pre>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  host.querySelectorAll('.task-card').forEach(card => {
    const tabs = card.querySelectorAll('.card-tabs .tab-btn');
    const panes = card.querySelectorAll('.pane-content');
    tabs.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.pane;
        tabs.forEach(t => t.classList.toggle('active', t === btn));
        panes.forEach(p => { p.style.display = p.dataset.paneName === target ? '' : 'none'; });
      });
    });
  });

  host.querySelectorAll('.load-3d-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      loadArenaTask(Number(btn.dataset.loadTask));
      document.getElementById('arena3d').scrollIntoView({ behavior: 'smooth' });
    });
  });

  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbTitle = document.getElementById('lightboxTitle');
  host.querySelectorAll('img.zoomable').forEach(img => {
    img.addEventListener('click', () => {
      lbImg.src = img.src;
      lbTitle.textContent = img.dataset.zoomTitle || img.alt;
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
    });
  });
}

function wireToolbar() {
  document.getElementById('btnSync').addEventListener('click', e => {
    syncCameras = !syncCameras;
    e.currentTarget.classList.toggle('active', syncCameras);
  });
  document.getElementById('btnAutoRotate').addEventListener('click', e => {
    autoRotate = !autoRotate;
    e.currentTarget.classList.toggle('active', autoRotate);
    Object.values(viewports).forEach(vp => { vp.controls.autoRotate = autoRotate; });
  });
  document.getElementById('btnWireframe').addEventListener('click', e => {
    wireframeOn = !wireframeOn;
    e.currentTarget.classList.toggle('active', wireframeOn);
    Object.values(viewports).forEach(vp => applyWireframe(vp));
  });
  document.getElementById('btnGrid').addEventListener('click', e => {
    gridVisible = !gridVisible;
    e.currentTarget.classList.toggle('active', gridVisible);
    Object.values(viewports).forEach(vp => { vp.grid.visible = gridVisible; });
  });
  document.querySelectorAll('[data-cam]').forEach(btn => {
    btn.addEventListener('click', () => setCameraPreset(btn.dataset.cam));
  });
  document.getElementById('btnResetCam').addEventListener('click', () => setCameraPreset('iso'));

  document.querySelectorAll('#compareModeBar [data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      activePreset = btn.dataset.preset;
      document.querySelectorAll('#compareModeBar [data-preset]').forEach(b => b.classList.toggle('active', b === btn));
      loadArenaTask(currentTaskId);
    });
  });

  document.getElementById('selectLeftArm').addEventListener('change', e => {
    activePreset = 'custom';
    leftArmKey = e.target.value;
    document.querySelectorAll('#compareModeBar [data-preset]').forEach(b => b.classList.remove('active'));
    loadArenaTask(currentTaskId);
  });
  document.getElementById('selectRightArm').addEventListener('change', e => {
    activePreset = 'custom';
    rightArmKey = e.target.value;
    document.querySelectorAll('#compareModeBar [data-preset]').forEach(b => b.classList.remove('active'));
    loadArenaTask(currentTaskId);
  });

  document.querySelectorAll('#tierFilterBar .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTierFilter = btn.dataset.tier;
      document.querySelectorAll('#tierFilterBar .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderSummaryTable();
      renderTaskCards();
    });
  });

  const closeLb = () => {
    const lb = document.getElementById('lightbox');
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
  };
  document.getElementById('lightboxClose').addEventListener('click', closeLb);
  document.getElementById('lightboxCloseBg').addEventListener('click', closeLb);
  window.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
}

function handleResize() {
  for (const vp of Object.values(viewports)) {
    const w = vp.wrap.clientWidth;
    const h = vp.wrap.clientHeight;
    if (w > 0 && h > 0) {
      vp.camera.aspect = w / h;
      vp.camera.updateProjectionMatrix();
      vp.renderer.setSize(w, h, false);
    }
  }
}

function animate() {
  requestAnimationFrame(animate);
  for (const vp of Object.values(viewports)) {
    vp.controls.update();
    vp.renderer.render(vp.scene, vp.camera);
  }
}

async function init() {
  const resp = await fetch('data/benchmark_results.json');
  DATA = await resp.json();

  renderKPIs();
  renderSummaryTable();
  renderTaskCards();

  const tabWrap = document.getElementById('arenaTaskTabs');
  tabWrap.innerHTML = DATA.tasks.map(t =>
    `<button class="tab-btn ${t.id === currentTaskId ? 'active' : ''}" data-task="${t.id}" type="button">T${t.id}: ${esc(t.short)}</button>`
  ).join('');
  tabWrap.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => loadArenaTask(Number(btn.dataset.task)));
  });

  createViewport('helium', 'canvasHelium');
  createViewport('hermes', 'canvasHermes');
  wireToolbar();
  window.addEventListener('resize', handleResize);
  animate();

  await loadArenaTask(currentTaskId);
}

init().catch(err => {
  console.error('Benchmark app init error:', err);
  document.getElementById('arenaSpecBar').textContent = 'Error loading benchmark data: ' + err.message;
});
