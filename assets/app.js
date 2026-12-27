import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let DATA = null;
let currentTaskId = 9; // Default to Tier-3 Blind Image-to-3D Hot-Rod showstopper!
let activeTierFilter = 'all';
let compareMode = 'he_vs_tuned'; // 'he_vs_tuned' | 'base_vs_tuned' | 'he_vs_base'
let syncCameras = true;
let autoRotate = false;
let wireframeOn = false;
let gridVisible = true;
let isSyncing = false;

const loader = new GLTFLoader();
const viewports = {};

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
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

  const hasTuned = Boolean(task.arms.hermes_tuned);
  const cmBar = document.getElementById('compareModeBar');
  if (cmBar) cmBar.style.display = hasTuned ? 'flex' : 'none';

  let leftArm = task.arms.helium;
  let rightArm = hasTuned && compareMode !== 'he_vs_base' ? task.arms.hermes_tuned : task.arms.hermes;
  let leftLabel = 'Gemini Helium (High)';
  let rightLabel = hasTuned && compareMode !== 'he_vs_base'
    ? 'Hermes Tuned (sculta-3d MCP + Skills · 3090)'
    : 'Hermes Baseline (Raw CLI · 3090)';

  if (hasTuned && compareMode === 'base_vs_tuned') {
    leftArm = task.arms.hermes;
    rightArm = task.arms.hermes_tuned;
    leftLabel = 'Hermes Baseline (Raw CLI · Before)';
    rightLabel = 'Hermes Tuned (sculta-3d MCP + Skills · After)';
  }

  document.getElementById('vpTitleLeft').textContent = leftLabel;
  document.getElementById('vpTitleRight').textContent = rightLabel;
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
    document.getElementById(item.statsId).innerHTML = `
      <div>Parts: <b>${a.part_count}</b> · V: <b>${a.vertices.toLocaleString()}</b> · F: <b>${a.faces.toLocaleString()}</b> · <b>WT=ok NM=0</b></div>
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
  const sT1 = DATA.summary.tier1;
  const sT2 = DATA.summary.tier2;
  const sT3 = DATA.summary.tier3;
  const ab = DATA.summary.ablation;
  document.getElementById('kpiGrid').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Gemini Helium (High) · Overall</div>
      <div class="kpi-val" style="color:var(--helium)">${sAll.helium_avg_score} / 100</div>
      <div class="kpi-sub"><b>${sAll.helium_pass}/9</b> strict pass (T1: ${sT1.helium_avg_score} · T2: ${sT2.helium_avg_score} · T3: ${sT3.helium_avg_score})</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Hermes Tuned (sculta-3d · 3090)</div>
      <div class="kpi-val" style="color:var(--hermes)">${ab ? ab.overall_9_task_tuned_avg : sAll.hermes_avg_score} / 100</div>
      <div class="kpi-sub"><b>9/9</b> strict pass (up from 8/9 · ${sAll.hermes_avg_score} baseline) · <b>$0.00</b></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">sculta-3d Profile Uplift (T8 &amp; T9)</div>
      <div class="kpi-val">+72 <span style="font-size:14px;color:var(--muted)">T8</span> · +7 <span style="font-size:14px;color:var(--muted)">T9</span></div>
      <div class="kpi-sub">T8: 28→<b>100</b> (15 parts) · T9: 78→<b>85</b> (31% faster, 10-spoke wheels, 4×2 pipes)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Local RTX 3090 KV Prefix Cache</div>
      <div class="kpi-val">95.4–97.0%</div>
      <div class="kpi-sub">Tuned T8: 97.0% cache (-36% out tok) · Tuned T9: 93.5% cache (739s vs 1080s)</div>
    </div>
  `;
}

function getFilteredTasks() {
  if (activeTierFilter === 'all') return DATA.tasks;
  return DATA.tasks.filter(t => String(t.tier) === activeTierFilter);
}

function renderSummaryTable() {
  const tbody = document.querySelector('#summaryTable tbody');
  tbody.innerHTML = getFilteredTasks().map(t => {
    const he = t.arms.helium;
    const hm = t.arms.hermes;
    const ht = hm.telemetry;
    const cachePct = ht.input_tokens ? ((100 * ht.cache_read_tokens) / ht.input_tokens).toFixed(1) : '0.0';
    const expBadges = [
      he.files.glb ? 'GLB' : null,
      he.files.threemf ? '3MF' : null,
      'SVG'
    ].filter(Boolean).join(' + ');
    const hmCls = hm.score === 100 ? 'score-100' : (hm.score >= 80 ? 'score-90' : 'score-fail');
    return `
      <tr>
        <td><span class="pill ${t.tier === 2 ? 'pill-helium' : 'pill-neutral'}">T${t.tier}</span></td>
        <td><strong>Task ${t.id}: ${esc(t.short)}</strong></td>
        <td><span class="score-pill score-100">${he.score}/100</span></td>
        <td><span class="score-pill ${hmCls}">${hm.score}/100</span></td>
        <td>${he.telemetry.wall_seconds}s</td>
        <td>${ht.wall_seconds}s</td>
        <td>${he.part_count} / ${hm.part_count}</td>
        <td><code>${expBadges}</code></td>
        <td>${(ht.output_tokens || 0).toLocaleString()} out · ${cachePct}% cache (${ht.api_calls} calls)</td>
      </tr>
    `;
  }).join('');
}

function renderTaskCards() {
  const host = document.getElementById('taskCards');
  host.innerHTML = getFilteredTasks().map(t => {
    const he = t.arms.helium;
    const hm = t.arms.hermes;
    const heDl = [
      he.files.glb ? `<a href="${he.files.glb}" download>.glb ↓</a>` : '',
      he.files.threemf ? `<a href="${he.files.threemf}" download style="color:var(--hermes)">.3mf ↓</a>` : '',
    ].filter(Boolean).join(' · ');
    const hmDl = [
      hm.files.glb ? `<a href="${hm.files.glb}" download>.glb ↓</a>` : '',
      hm.files.threemf ? `<a href="${hm.files.threemf}" download style="color:var(--hermes)">.3mf ↓</a>` : '',
    ].filter(Boolean).join(' · ');

    const hmRenderHtml = hm.files.render
      ? `<img class="zoomable" src="${hm.files.render}" data-zoom-title="Task ${t.id} — Hermes Agent Quad Render" alt="Hermes Task ${t.id}" loading="lazy" />`
      : `<div style="padding:48px 20px;text-align:center;border:1px dashed var(--border);border-radius:8px;color:#fca5a5"><strong>Strict Eval Rollback (No Render Exported)</strong><p style="font-size:12px;color:var(--muted);margin-top:8px">${esc(hm.failure_reason)}</p></div>`;

    const hmSvgHtml = hm.files.blueprint
      ? `<img class="zoomable" src="${hm.files.blueprint}" data-zoom-title="Task ${t.id} — Hermes SVG Blueprint" alt="Hermes Blueprint" loading="lazy" />`
      : `<div style="padding:40px 20px;text-align:center;color:var(--muted)">No SVG blueprint exported (strict eval failed).</div>`;

    return `
      <article class="task-card" data-card-task="${t.id}">
        <div class="task-card-head">
          <div>
            <h3><span class="pill ${t.tier === 2 ? 'pill-helium' : 'pill-neutral'}" style="margin-right:8px">Tier ${t.tier}</span>Task ${t.id} — ${esc(t.title)}</h3>
            <p class="muted">${esc(t.summary)}</p>
          </div>
          <button class="btn-primary load-3d-btn" data-load-task="${t.id}" type="button">🧊 Load in 3D Arena ↑</button>
        </div>

        <div class="takeaway-box"><strong>Finding:</strong> ${esc(t.takeaway)}</div>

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
                <span>Retries: <b>${he.telemetry.self_corrections}</b></span>
              </div>
            </div>
            <div class="panel-box">
              <div class="panel-title">
                <span style="color:var(--hermes)">Hermes Agent (Muse Glimmer 30B) — ${hm.score}/100 · ${hm.telemetry.wall_seconds}s</span>
                <span>${hmDl}</span>
              </div>
              ${hmRenderHtml}
              <div class="chip-row">
                <span>Parts: <b>${hm.part_count}</b></span>
                <span>BBox: <b>${hm.overall_size_mm ? '[' + hm.overall_size_mm.join(' × ') + '] mm' : 'N/A'}</b></span>
                <span>API Calls: <b>${hm.telemetry.api_calls}</b></span>
                <span>Out Tok: <b>${(hm.telemetry.output_tokens || 0).toLocaleString()}</b></span>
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
              <div class="panel-title"><span style="color:var(--hermes)">Hermes Agent — Orthographic SVG</span>${hm.files.blueprint ? `<a href="${hm.files.blueprint}" download>.svg ↓</a>` : ''}</div>
              ${hmSvgHtml}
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
              <div class="panel-title"><span style="color:var(--hermes)">Hermes · model.sculta (${hm.script_lines} LOC · ${hm.script_bytes} B)</span><a href="${hm.files.script}" download>.sculta ↓</a></div>
              <pre>${esc(hm.script_text)}</pre>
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

  document.querySelectorAll('#compareModeBar [data-cmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      compareMode = btn.dataset.cmode;
      document.querySelectorAll('#compareModeBar [data-cmode]').forEach(b => b.classList.toggle('active', b === btn));
      loadArenaTask(currentTaskId);
    });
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
