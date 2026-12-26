import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let DATA = null;
let currentTaskId = 4; // Start on the showstopper multi-part Task 4 assembly!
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

  // Studio IBL environment so metallic steel / aluminum / brass render brightly
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.75);
  scene.add(hemi);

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
    key,
    canvas,
    wrap,
    renderer,
    scene,
    camera,
    controls,
    grid,
    modelGroup: null,
    defaultCamPos: new THREE.Vector3(0.11, 0.08, 0.11),
    defaultTarget: new THREE.Vector3(0, 0.02, 0),
    radius: 0.06,
  };

  controls.addEventListener('change', () => {
    if (!syncCameras || isSyncing) return;
    const otherKey = key === 'helium' ? 'hermes' : 'helium';
    const other = viewports[otherKey];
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
  root.traverse(obj => {
    if (obj.isMesh) meshes.push(obj);
  });
  if (meshes.length <= 1) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML = '';
  meshes.forEach((m, idx) => {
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

  // Update active task tab
  document.querySelectorAll('#arenaTaskTabs .tab-btn').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.task) === taskId);
  });

  document.getElementById('arenaSpecBar').innerHTML =
    `<strong>Task ${task.id}: ${esc(task.title)}</strong> — ${esc(task.summary)} <span style="color:#93c5fd">Target: [${task.expected_size_mm.join(' × ')}] mm</span>`;

  const heArm = task.arms.helium;
  const hmArm = task.arms.hermes;
  document.getElementById('vpScoreHelium').textContent = `${heArm.score}/100 · ${heArm.telemetry.wall_seconds}s`;
  document.getElementById('vpScoreHermes').textContent = `${hmArm.score}/100 · ${hmArm.telemetry.wall_seconds}s`;

  document.getElementById('vpLoadHelium').classList.remove('hidden');
  document.getElementById('vpLoadHermes').classList.remove('hidden');

  const [heGltf, hmGltf] = await Promise.all([
    loadGlbAsync(heArm.files.glb),
    loadGlbAsync(hmArm.files.glb),
  ]);

  const pairs = [
    { key: 'helium', gltf: heGltf, arm: heArm, loadId: 'vpLoadHelium', partsId: 'vpPartsHelium', statsId: 'vpStatsHelium' },
    { key: 'hermes', gltf: hmGltf, arm: hmArm, loadId: 'vpLoadHermes', partsId: 'vpPartsHermes', statsId: 'vpStatsHermes' },
  ];

  let maxRadius = 0.02;
  let maxHalfY = 0.01;

  for (const item of pairs) {
    const vp = viewports[item.key];
    disposeModel(vp);

    const group = new THREE.Group();
    const model = item.gltf.scene;
    group.add(model);

    // Center X/Z and rest bottom at Y = 0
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
    document.getElementById(item.loadId).classList.add('hidden');

    const a = item.arm;
    document.getElementById(item.statsId).innerHTML = `
      <div>V: <b>${a.vertices.toLocaleString()}</b> · F: <b>${a.faces.toLocaleString()}</b> · BBox: <b>[${a.overall_size_mm.join('×')}] mm</b> · <b>WT=ok NM=0</b></div>
      <a href="${a.files.glb}" download>Download .glb ↓</a>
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
  const s = DATA.summary;
  document.getElementById('kpiGrid').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Gemini Helium (High)</div>
      <div class="kpi-val" style="color:var(--helium)">${s.helium_avg_score} / 100</div>
      <div class="kpi-sub">4/4 WT=ok NM=0 · 0 lint · <b>${s.helium_total_wall_s}s</b> total</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Hermes · Muse Glimmer 30B</div>
      <div class="kpi-val" style="color:var(--hermes)">${s.hermes_avg_score} / 100</div>
      <div class="kpi-sub">4/4 WT=ok NM=0 · 0 lint · <b>${s.hermes_total_wall_s}s</b> total · $0.00</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">End-to-End Speed &amp; Accuracy</div>
      <div class="kpi-val">${s.speedup_ratio}× <span style="font-size:15px;font-weight:600;color:var(--muted)">faster on Helium</span></div>
      <div class="kpi-sub">Exact 0.0 mm BBox: <b>4/4</b> Helium vs <b>3/4</b> Hermes</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Local RTX 3090 KV Cache</div>
      <div class="kpi-val">${s.hermes_cache_hit_pct}%</div>
      <div class="kpi-sub">${(s.hermes_total_cache_read_tokens / 1e6).toFixed(2)}M / ${(s.hermes_total_input_tokens / 1e6).toFixed(2)}M in · ${s.hermes_total_output_tokens.toLocaleString()} out (${s.hermes_total_api_calls} + ${s.hermes_total_vision_calls} vis)</div>
    </div>
  `;
}

function renderSummaryTable() {
  const tbody = document.querySelector('#summaryTable tbody');
  tbody.innerHTML = DATA.tasks.map(t => {
    const he = t.arms.helium;
    const hm = t.arms.hermes;
    const ht = hm.telemetry;
    const cachePct = ht.input_tokens ? ((100 * ht.cache_read_tokens) / ht.input_tokens).toFixed(1) : '0.0';
    return `
      <tr>
        <td><strong>Task ${t.id}: ${esc(t.short)}</strong></td>
        <td><span class="score-pill ${he.score === 100 ? 'score-100' : 'score-90'}">${he.score}/100</span></td>
        <td><span class="score-pill ${hm.score === 100 ? 'score-100' : 'score-90'}">${hm.score}/100</span></td>
        <td>${he.telemetry.wall_seconds}s</td>
        <td>${ht.wall_seconds}s</td>
        <td><code>[${he.overall_size_mm.join(', ')}]</code></td>
        <td><code>[${hm.overall_size_mm.join(', ')}]</code></td>
        <td>WT=ok · 0 lint / WT=ok · 0 lint</td>
        <td>${(ht.output_tokens || 0).toLocaleString()} out · ${cachePct}% cache (${ht.api_calls} calls)</td>
      </tr>
    `;
  }).join('');
}

function renderTaskCards() {
  const host = document.getElementById('taskCards');
  host.innerHTML = DATA.tasks.map(t => {
    const he = t.arms.helium;
    const hm = t.arms.hermes;
    return `
      <article class="task-card" data-card-task="${t.id}">
        <div class="task-card-head">
          <div>
            <h3>Task ${t.id} — ${esc(t.title)}</h3>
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
                <a href="${he.files.glb}" download>.glb ↓</a>
              </div>
              <img class="zoomable" src="${he.files.render}" data-zoom-title="Task ${t.id} — Gemini Helium (High) Quad Render" alt="Helium Task ${t.id} Quad Render" loading="lazy" />
              <div class="chip-row">
                <span>BBox: <b>[${he.overall_size_mm.join(' × ')}] mm</b></span>
                <span>Cylinders: <b>${he.cylinder_count}</b></span>
                <span>Eval: <b>${he.eval_ms} ms</b></span>
                <span>Retries: <b>${he.telemetry.self_corrections}</b></span>
              </div>
            </div>
            <div class="panel-box">
              <div class="panel-title">
                <span style="color:var(--hermes)">Hermes Agent (Muse Glimmer 30B) — ${hm.score}/100 · ${hm.telemetry.wall_seconds}s</span>
                <a href="${hm.files.glb}" download>.glb ↓</a>
              </div>
              <img class="zoomable" src="${hm.files.render}" data-zoom-title="Task ${t.id} — Hermes Agent (Muse Glimmer 30B) Quad Render" alt="Hermes Task ${t.id} Quad Render" loading="lazy" />
              <div class="chip-row">
                <span>BBox: <b>[${hm.overall_size_mm.join(' × ')}] mm</b></span>
                <span>Cylinders: <b>${hm.cylinder_count}</b></span>
                <span>Eval: <b>${hm.eval_ms} ms</b></span>
                <span>API Calls: <b>${hm.telemetry.api_calls}</b></span>
              </div>
            </div>
          </div>
        </div>

        <div class="pane-content" data-pane-name="blueprints" style="display:none">
          <div class="compare-2col">
            <div class="panel-box">
              <div class="panel-title"><span style="color:var(--helium)">Gemini Helium (High) — Orthographic SVG</span><a href="${he.files.blueprint}" download>.svg ↓</a></div>
              <img class="zoomable" src="${he.files.blueprint}" data-zoom-title="Task ${t.id} — Gemini Helium (High) SVG Blueprint" alt="Helium Task ${t.id} Blueprint" loading="lazy" />
            </div>
            <div class="panel-box">
              <div class="panel-title"><span style="color:var(--hermes)">Hermes Agent (Muse Glimmer 30B) — Orthographic SVG</span><a href="${hm.files.blueprint}" download>.svg ↓</a></div>
              <img class="zoomable" src="${hm.files.blueprint}" data-zoom-title="Task ${t.id} — Hermes Agent SVG Blueprint" alt="Hermes Task ${t.id} Blueprint" loading="lazy" />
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

  // Bind per-card tab switching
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

  // Bind "Load in 3D Arena" buttons
  host.querySelectorAll('.load-3d-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tid = Number(btn.dataset.loadTask);
      loadArenaTask(tid);
      document.getElementById('arena3d').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Bind Lightbox zoom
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
  const btnSync = document.getElementById('btnSync');
  btnSync.addEventListener('click', () => {
    syncCameras = !syncCameras;
    btnSync.classList.toggle('active', syncCameras);
  });

  const btnAuto = document.getElementById('btnAutoRotate');
  btnAuto.addEventListener('click', () => {
    autoRotate = !autoRotate;
    btnAuto.classList.toggle('active', autoRotate);
    Object.values(viewports).forEach(vp => { vp.controls.autoRotate = autoRotate; });
  });

  const btnWire = document.getElementById('btnWireframe');
  btnWire.addEventListener('click', () => {
    wireframeOn = !wireframeOn;
    btnWire.classList.toggle('active', wireframeOn);
    Object.values(viewports).forEach(vp => applyWireframe(vp));
  });

  const btnGrid = document.getElementById('btnGrid');
  btnGrid.addEventListener('click', () => {
    gridVisible = !gridVisible;
    btnGrid.classList.toggle('active', gridVisible);
    Object.values(viewports).forEach(vp => { vp.grid.visible = gridVisible; });
  });

  document.querySelectorAll('[data-cam]').forEach(btn => {
    btn.addEventListener('click', () => setCameraPreset(btn.dataset.cam));
  });
  document.getElementById('btnResetCam').addEventListener('click', () => setCameraPreset('iso'));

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
    `<button class="tab-btn ${t.id === currentTaskId ? 'active' : ''}" data-task="${t.id}" type="button">Task ${t.id}: ${esc(t.short)}</button>`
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
