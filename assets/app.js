import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let DATA = null;
let currentTaskId = 8;
let activeTierFilter = 'all';
let activePreset = 'he_vs_gf042';
let leftArmKey = 'helium';
let rightArmKey = 'glimmer_forge_042_tuned';
let syncCameras = true;
let autoRotate = false;
let wireframeOn = false;
let gridVisible = true;
let isSyncing = false;

const ARM_ORDER = ['helium', 'glimmer_forge_042_tuned', 'glimmer_forge_042_raw', 'glimmer_forge_0311_raw', 'glimmer_ai5_3090_tuned', 'glimmer_ai5_3090_raw', 'nemochonk_ultra_5090_tuned', 'nemochonk_ultra_5090_raw', 'turbo_iq4xs_upgraded', 'nemochonk_iq3s_tuned', 'nemochonk_iq3s_raw', 'qwen4_35b_tuned', 'qwen4_35b_raw', 'qwen4_35b_q4kxl_tuned', 'qwen4_35b_q4kxl_raw', 'turbo_iq4xs_tuned', 'turbo_iq4xs_raw', 'turbo_q5m_tuned', 'turbo_q5m_raw', 'turbo_q5_tuned', 'turbo_q5_raw', 'hermes_tuned', 'hermes'];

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
  const bestOf = (rawK, tunedK) => (task.arms[tunedK] && task.arms[tunedK].score > task.arms[rawK].score) ? tunedK : rawK;
  const qwenBest = bestOf('qwen4_35b_raw', 'qwen4_35b_tuned');
  const qwenQ4Best = bestOf('qwen4_35b_q4kxl_raw', 'qwen4_35b_q4kxl_tuned');
  const iqBest = bestOf('turbo_iq4xs_raw', 'turbo_iq4xs_tuned');
  const q5mBest = bestOf('turbo_q5m_raw', 'turbo_q5m_tuned');
  const q5lBest = bestOf('turbo_q5_raw', 'turbo_q5_tuned');
  if (preset === 'he_vs_gf042') return ['helium', task.arms.glimmer_forge_042_tuned ? 'glimmer_forge_042_tuned' : (task.arms.glimmer_forge_042_raw ? 'glimmer_forge_042_raw' : iqBest)];
  if (preset === 'he_vs_glimmer') return ['helium', task.arms.glimmer_ai5_3090_tuned ? 'glimmer_ai5_3090_tuned' : (task.arms.glimmer_ai5_3090_raw ? 'glimmer_ai5_3090_raw' : iqBest)];
  if (preset === 'he_vs_verification') return ['helium', task.arms.turbo_iq4xs_upgraded ? 'turbo_iq4xs_upgraded' : iqBest];
  if (preset === 'iq4xs_versions') return task.arms.turbo_iq4xs_upgraded ? [iqBest, 'turbo_iq4xs_upgraded'] : ['turbo_iq4xs_raw', iqBest];
  if (preset === 'q6_vs_q4') return [qwenBest, qwenQ4Best];
  if (preset === 'he_vs_qwen4') return ['helium', qwenBest];
  if (preset === 'iq4xs_vs_qwen4') return [iqBest, qwenBest];
  if (preset === 'iq4xs_vs_q5m') return [iqBest, q5mBest];
  if (preset === 'iq4xs_raw_vs_tuned') return task.arms.turbo_iq4xs_tuned ? ['turbo_iq4xs_raw', 'turbo_iq4xs_tuned'] : ['turbo_iq4xs_raw', 'turbo_q5m_raw'];
  if (preset === 'iq4xs_vs_q5l') return [iqBest, q5lBest];
  return ['helium', iqBest];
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
  const up = DATA.summary.turbo_iq4xs_upgraded;
  const q4 = DATA.summary.qwen4_35b;
  const tqi = DATA.summary.turbo_iq4xs;
  const upBadge = up
    ? (up.completed_tasks === 9
        ? `<b>9/9</b> strict evaluations · T7 exited at turn 35 · T8 <b>${up.t8_score}</b> (${up.t8_wall_s}s) · T9 <b>${up.t9_score}</b> (${up.t9_wall_s}s) · <b>${up.vision_timeouts}</b> v-to`
        : `<b>${up.completed_tasks}/9</b> live (T2–T7 running) · T8 <b>${up.t8_score}</b> (${up.t8_wall_s}s) · T9 <b>${up.t9_score}</b> (${up.t9_wall_s}s) · <b>${up.vision_timeouts}</b> v-to`)
    : 'Pending';
  document.getElementById('kpiGrid').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">${esc(armFullLabel("helium"))}</div>
      <div class="kpi-val" style="color:var(--helium)">${sAll.helium_avg_score} / 100</div>
      <div class="kpi-sub"><b>9/9</b> strict pass · T1–T8: <b>100</b> · T9: <b>99</b></div>
    </div>
    <div class="kpi-card" style="border-color:rgba(236,72,153,0.55)">
      <div class="kpi-label">${esc(armFullLabel("turbo_iq4xs_upgraded"))}</div>
      <div class="kpi-val" style="color:#ec4899">${up ? up.all_avg : '—'} <span style="font-size:14px;color:var(--muted)">/ 100${up && up.completed_tasks < 9 ? ` (${up.completed_tasks}/9)` : ''}</span></div>
      <div class="kpi-sub">${upBadge}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">${esc(armFullLabel("turbo_iq4xs_raw"))} / Tuned</div>
      <div class="kpi-val" style="color:#f43f5e">${tqi.raw_all_avg} <span style="font-size:14px;color:var(--muted)">Raw</span> · ${tqi.best_9_task_avg} <span style="font-size:14px;color:var(--muted)">Best per task</span></div>
      <div class="kpi-sub">Tuned T8: <b>${tqi.tuned_t8_score}</b> (${tqi.tuned_t8_wall_s}s) · T9: <b>${tqi.tuned_t9_score}</b> (${tqi.tuned_t9_wall_s}s)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">${esc(armFullLabel("qwen4_35b_raw"))} / Tuned</div>
      <div class="kpi-val" style="color:#f59e0b">${q4.raw_all_avg} <span style="font-size:14px;color:var(--muted)">Raw</span> · ${q4.effective_9_task_tuned_avg} <span style="font-size:14px;color:var(--muted)">Tuned</span></div>
      <div class="kpi-sub">Tuned T8: <b>${q4.tuned_t8_score}</b> · T9: <b>${q4.tuned_t9_score}</b> (29 parts) · <b>${q4.avg_decode_tps} tok/s</b> avg</div>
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
  return `<span class="score-pill ${cls}">${arm.score}</span>`;
}

function pairPill(rawArm, tunedArm) {
  if (!tunedArm) return scorePill(rawArm);
  return `${scorePill(rawArm)} <span style="color:var(--muted)">/</span> ${scorePill(tunedArm)}`;
}

function renderSummaryTable() {
  const tbody = document.querySelector('#summaryTable tbody');
  tbody.innerHTML = getFilteredTasks().map(t => {
    const he = t.arms.helium;
    const up = t.arms.turbo_iq4xs_upgraded;
    const qw4r = t.arms.qwen4_35b_raw;
    const qw4t = t.arms.qwen4_35b_tuned;
    const qw4q4r = t.arms.qwen4_35b_q4kxl_raw;
    const qw4q4t = t.arms.qwen4_35b_q4kxl_tuned;
    const iqr = t.arms.turbo_iq4xs_raw;
    const iqt = t.arms.turbo_iq4xs_tuned;
    const q5mr = t.arms.turbo_q5m_raw;
    const q5mt = t.arms.turbo_q5m_tuned;
    const q5lr = t.arms.turbo_q5_raw;
    const q5lt = t.arms.turbo_q5_tuned;
    const q4r = t.arms.hermes;
    const q4t = t.arms.hermes_tuned;
    const speedCell = up
      ? `${up.telemetry.wall_seconds}s${up.telemetry.decode_tps ? ` · <b>${up.telemetry.decode_tps} tok/s</b>` : ''}`
      : `<span style="color:var(--muted)">⏳ running</span>`;
    return `
      <tr>
        <td><span class="pill ${t.tier >= 2 ? 'pill-helium' : 'pill-neutral'}">T${t.tier}</span></td>
        <td><strong>Task ${t.id}: ${esc(t.short)}</strong></td>
        <td>${scorePill(he)}</td>
        <td>${up ? scorePill(up) : '<span style="color:var(--muted)" title="Running on RTX 3090">⏳</span>'}</td>
        <td>${pairPill(qw4r, qw4t)}</td>
        <td>${pairPill(qw4q4r, qw4q4t)}</td>
        <td>${pairPill(iqr, iqt)}</td>
        <td>${pairPill(q5mr, q5mt)}</td>
        <td>${pairPill(q5lr, q5lt)}</td>
        <td>${pairPill(q4r, q4t)}</td>
        <td>${speedCell}</td>
      </tr>
    `;
  }).join('');
}

function renderTaskCards() {
  const host = document.getElementById('taskCards');
  host.innerHTML = getFilteredTasks().map(t => {
    const he = t.arms.helium;
    const up = t.arms.turbo_iq4xs_upgraded;
    const iqr = t.arms.turbo_iq4xs_raw;
    const iqt = t.arms.turbo_iq4xs_tuned;
    const q5mr = t.arms.turbo_q5m_raw;
    const q5mt = t.arms.turbo_q5m_tuned;
    const tqBest = up || ((iqt && iqt.score > iqr.score) ? iqt : iqr);
    const tqColor = up ? '#f472b6' : '#22c55e';
    const tqTitle = armFullLabel(up ? 'turbo_iq4xs_upgraded' : (tqBest === iqt ? 'turbo_iq4xs_tuned' : 'turbo_iq4xs_raw'));
    const q5lBest = t.arms.turbo_q5_tuned || t.arms.turbo_q5_raw;

    const heDl = [
      he.files.glb ? `<a href="${he.files.glb}" download>.glb ↓</a>` : '',
      he.files.threemf ? `<a href="${he.files.threemf}" download style="color:var(--hermes)">.3mf ↓</a>` : '',
    ].filter(Boolean).join(' · ');
    const tqDl = [
      tqBest.files.glb ? `<a href="${tqBest.files.glb}" download>.glb ↓</a>` : '',
      tqBest.files.threemf ? `<a href="${tqBest.files.threemf}" download style="color:var(--hermes)">.3mf ↓</a>` : '',
    ].filter(Boolean).join(' · ');

    const tqRenderHtml = tqBest.files.render
      ? `<img class="zoomable" src="${tqBest.files.render}" data-zoom-title="Task ${t.id} — ${esc(tqTitle)} Quad Render" alt="${esc(tqTitle)} Task ${t.id}" loading="lazy" />`
      : `<div style="padding:48px 20px;text-align:center;border:1px dashed var(--border);border-radius:8px;color:#fca5a5"><strong>No Render Exported</strong></div>`;

    const tqSvgHtml = tqBest.files.blueprint
      ? `<img class="zoomable" src="${tqBest.files.blueprint}" data-zoom-title="Task ${t.id} — ${esc(tqTitle)} SVG Blueprint" alt="${esc(tqTitle)} Blueprint" loading="lazy" />`
      : `<div style="padding:40px 20px;text-align:center;color:var(--muted)">No SVG blueprint exported.</div>`;

    const upBadge = up
      ? `<span style="color:#f472b6">${esc(armLabel('turbo_iq4xs_upgraded'))}: <b>${up.score}/100</b> (${up.telemetry.wall_seconds}s)</span> · `
      : `<span style="color:var(--muted)">Verification: ⏳ running</span> · `;
    const deltaBadge = `${upBadge}UD-IQ4_XS v0.8.1: <b>${iqr.score}</b>${iqt ? `/${iqt.score}` : ''} · UD-Q5_K_M: <b>${q5mr.score}</b>${q5mt ? `/${q5mt.score}` : ''} · UD-Q5_K_L: <b>${t.arms.turbo_q5_raw.score}</b>${t.arms.turbo_q5_tuned ? `/${t.arms.turbo_q5_tuned.score}` : ''} · UD-Q4_K_XL v0.7.3: <b>${t.arms.hermes.score}</b>${t.arms.hermes_tuned ? `/${t.arms.hermes_tuned.score}` : ''}`;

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
                <span style="color:${tqColor}">${esc(tqTitle)} — ${tqBest.score}/100 · ${tqBest.telemetry.wall_seconds}s</span>
                <span>${tqDl}</span>
              </div>
              ${tqRenderHtml}
              <div class="chip-row">
                <span>Parts: <b>${tqBest.part_count}</b></span>
                <span>Decode: <b>${tqBest.telemetry.decode_tps || '—'} tok/s</b></span>
                <span>BBox: <b>${tqBest.overall_size_mm ? '[' + tqBest.overall_size_mm.join(' × ') + '] mm' : 'N/A'}</b></span>
                <span>UD-IQ4_XS v0.8.1: <b>${(iqt && iqt.score > iqr.score ? iqt : iqr).score}/100</b></span>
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
              <div class="panel-title"><span style="color:${tqColor}">${esc(tqTitle)} — Orthographic SVG</span>${tqBest.files.blueprint ? `<a href="${tqBest.files.blueprint}" download>.svg ↓</a>` : ''}</div>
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
              <div class="panel-title"><span style="color:${tqColor}">${esc(tqTitle)} · model.sculta (${tqBest.script_lines} LOC · ${tqBest.script_bytes} B)</span><a href="${tqBest.files.script}" download>.sculta ↓</a></div>
              <pre>${esc(tqBest.script_text)}</pre>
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
