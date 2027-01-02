import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let DATA = null;
let leftKey = 'cloud';
let rightKey = 'glimmer_forge_042';
let syncCameras = true;
let autoRotate = false;
let wireframeOn = false;
let isSyncing = false;
let soloMode = false;

const PREFERRED_ARM_ORDER = ['cloud', 'glimmer_forge_042', 'glimmer_forge_0311', 'glimmer_ai5_3090', 'nemochonk_ultra_5090', 'hermes_iq4xs_upgraded', 'hermes_iq4xs_ab_best', 'hermes_iq4xs', 'nemochonk_iq3s', 'qwen4_35b', 'qwen4_35b_q4kxl', 'hermes_iq4xs_sp_xhigh', 'hermes_iq4xs_sp_high'];
const loader = new GLTFLoader();
const vps = {};

const LIGHT_PRESETS = {
  sunny: { topColor: 0x38bdf8, bottomColor: 0xe0f2fe, sunColor: 0xfff8e7, sunIntensity: 2.3, sunPos: [16, 22, 14], hemiSky: 0xbae6fd, hemiGround: 0x64748b, hemiIntensity: 1.05, exposure: 1.12, cloudOpacity: 0.85 },
  golden: { topColor: 0x1e3a8a, bottomColor: 0xfdba74, sunColor: 0xff9e5e, sunIntensity: 2.5, sunPos: [24, 9, 10], hemiSky: 0xfed7aa, hemiGround: 0x334155, hemiIntensity: 0.9, exposure: 1.05, cloudOpacity: 0.72 },
  night: { topColor: 0x090d1a, bottomColor: 0x1e293b, sunColor: 0x93c5fd, sunIntensity: 0.75, sunPos: [-12, 18, -10], hemiSky: 0x334155, hemiGround: 0x0f172a, hemiIntensity: 0.45, exposure: 0.88, cloudOpacity: 0.18 },
};

function makeSkyTexture(topHex, bottomHex) {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#' + topHex.toString(16).padStart(6, '0'));
  g.addColorStop(0.65, '#' + bottomHex.toString(16).padStart(6, '0'));
  g.addColorStop(1, '#' + bottomHex.toString(16).padStart(6, '0'));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addStylizedClouds(scene) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1.0, metalness: 0.0, transparent: true, opacity: 0.85 });
  const clusters = [
    [-12, 11, -18, 2.8], [-9, 12.2, -18.5, 2.2], [-15, 10.6, -17.5, 2.0],
    [10, 12.5, -20, 3.0], [13.5, 11.8, -19.5, 2.3], [7, 11.4, -19, 1.9],
    [-2, 14.5, -22, 2.6], [1.2, 14.0, -21.8, 2.1],
  ];
  const geo = new THREE.SphereGeometry(1, 14, 10);
  clusters.forEach(([x, y, z, s]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(s * 1.4, s * 0.72, s * 0.85);
    group.add(m);
  });
  scene.add(group);
  return { group, mat };
}

function createDioramaViewport(slotKey, canvasId) {
  const canvas = document.getElementById(canvasId);
  const wrap = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = makeSkyTexture(LIGHT_PRESETS.sunny.topColor, LIGHT_PRESETS.sunny.bottomColor);
  const hemi = new THREE.HemisphereLight(0xbae6fd, 0x64748b, 1.05);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff8e7, 2.3);
  sun.position.set(16, 22, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 80;
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0x93c5fd, 0.55);
  fill.position.set(-14, 10, -12);
  scene.add(fill);

  const clouds = addStylizedClouds(scene);
  const camera = new THREE.PerspectiveCamera(36, wrap.clientWidth / wrap.clientHeight, 0.1, 200);
  camera.position.set(11, 7.5, 17);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 3.2, 0);

  const vp = { slotKey, canvas, wrap, renderer, scene, camera, controls, hemi, sun, clouds, modelGroup: null, radius: 9 };
  controls.addEventListener('change', () => {
    if (!syncCameras || isSyncing) return;
    const other = vps[slotKey === 'left' ? 'right' : 'left'];
    if (!other) return;
    isSyncing = true;
    other.camera.position.copy(camera.position);
    other.controls.target.copy(controls.target);
    other.controls.update();
    isSyncing = false;
  });

  vps[slotKey] = vp;
  return vp;
}

function disposeModel(vp) {
  if (!vp.modelGroup) return;
  vp.scene.remove(vp.modelGroup);
  vp.modelGroup.traverse(o => {
    if (o.isMesh) {
      o.geometry?.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m?.dispose());
    }
  });
  vp.modelGroup = null;
}

function setLighting(mode) {
  const p = LIGHT_PRESETS[mode] || LIGHT_PRESETS.sunny;
  for (const vp of Object.values(vps)) {
    vp.scene.background = makeSkyTexture(p.topColor, p.bottomColor);
    vp.sun.color.setHex(p.sunColor);
    vp.sun.intensity = p.sunIntensity;
    vp.sun.position.set(...p.sunPos);
    vp.hemi.color.setHex(p.hemiSky);
    vp.hemi.groundColor.setHex(p.hemiGround);
    vp.hemi.intensity = p.hemiIntensity;
    vp.renderer.toneMappingExposure = p.exposure;
    vp.clouds.mat.opacity = p.cloudOpacity;
  }
}

function setCamera(preset) {
  const r = Math.max(...Object.values(vps).map(v => v.radius), 8);
  const cy = r * 0.36;
  const target = new THREE.Vector3(0, cy, 0);
  const d = r * 2.25;
  let pos;
  if (preset === 'front') pos = new THREE.Vector3(0, cy + d * 0.08, d);
  else if (preset === 'back') pos = new THREE.Vector3(0, cy + d * 0.12, -d);
  else if (preset === 'top') pos = new THREE.Vector3(0, cy + d * 1.15, 0.01);
  else if (preset === 'iso') pos = new THREE.Vector3(d * 0.72, cy + d * 0.56, d * 0.72);
  else pos = new THREE.Vector3(d * 0.28, cy + d * 0.22, d * 0.96);

  isSyncing = true;
  for (const vp of Object.values(vps)) {
    vp.camera.position.copy(pos);
    vp.controls.target.copy(target);
    vp.controls.update();
  }
  isSyncing = false;
}

async function loadSlot(slotKey, armKey) {
  const vp = vps[slotKey];
  const a = DATA.arms[armKey];
  disposeModel(vp);

  const scoreId = slotKey === 'left' ? 'scoreCloud' : 'scoreHermes';
  const paramsId = slotKey === 'left' ? 'paramsCloud' : 'paramsHermes';
  const metaId = slotKey === 'left' ? 'metaCloud' : 'metaHermes';
  const dlId = slotKey === 'left' ? 'dlCloud' : 'dlHermes';
  const rt = a.runtime || {};
  const tpsTag = a.decode_avg_tps ? ` · ${a.decode_avg_tps} tok/s` : '';
  const callsTag = rt.api_calls ? ` · ${rt.api_calls} calls${rt.vision_calls ? ` (${rt.vision_calls} vis)` : ''}` : '';
  const exitTag = a.turn_exit_reason ? ` · ${a.turn_exit_reason}` : '';
  const eng = a.eng_score ?? a.eng_score_50 ?? '—';
  const vis = a.visual_score ?? a.visual_score_50 ?? '—';
  document.getElementById(scoreId).textContent = `${a.score}/100 (E:${eng} V:${vis}) · ${a.wall_seconds}s`;
  document.getElementById(paramsId).textContent = [
    rt.quant,
    rt.engine,
    rt.context_len,
    rt.kv_cache,
    rt.vision,
    rt.reasoning_effort ? `effort=${rt.reasoning_effort}` : null,
    rt.sampling,
  ].filter(Boolean).join(' · ');
  document.getElementById(metaId).textContent = `${a.part_count} parts · WT=ok · 0 lint · ${a.eval_ms} ms${tpsTag}${callsTag}${exitTag}`;
  document.getElementById(dlId).innerHTML = `<a href="${a.files.glb}" download>.glb ↓</a><a href="${a.files.threemf}" download>.3mf ↓</a><a href="${a.files.script}" download>.sculta ↓</a>`;

  const gltf = await new Promise((res, rej) => loader.load(a.files.glb, res, undefined, rej));
  const group = new THREE.Group();
  const root = gltf.scene;
  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material) {
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.wireframe = wireframeOn; });
      }
    }
  });
  group.add(root);

  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  root.position.set(-center.x, -box.min.y, -center.z);

  const sphere = new THREE.Box3().setFromObject(group).getBoundingSphere(new THREE.Sphere());
  vp.radius = sphere.radius;
  vp.modelGroup = group;
  vp.scene.add(group);
}

function handleResize() {
  for (const vp of Object.values(vps)) {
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
  for (const vp of Object.values(vps)) {
    vp.controls.autoRotate = autoRotate;
    vp.controls.update();
    vp.renderer.render(vp.scene, vp.camera);
  }
}

async function init() {
  DATA = await (await fetch('data/house_diorama.json')).json();
  createDioramaViewport('left', 'canvasCloud');
  createDioramaViewport('right', 'canvasHermes');

  const allKeys = [
    ...PREFERRED_ARM_ORDER.filter(k => DATA.arms[k]),
    ...Object.keys(DATA.arms).filter(k => !PREFERRED_ARM_ORDER.includes(k)),
  ];
  const optsHtml = allKeys.map(k => `<option value="${k}">${DATA.arms[k].label} (${DATA.arms[k].score}/100)</option>`).join('');
  const selL = document.getElementById('selLeft');
  const selR = document.getElementById('selRight');
  selL.innerHTML = optsHtml; selR.innerHTML = optsHtml;
  selL.value = allKeys.includes(leftKey) ? leftKey : allKeys[0];
  selR.value = allKeys.includes(rightKey) ? rightKey : (allKeys[1] || allKeys[0]);

  selL.addEventListener('change', async e => { leftKey = e.target.value; await loadSlot('left', leftKey); });
  selR.addEventListener('change', async e => { rightKey = e.target.value; await loadSlot('right', rightKey); });

  const tableRows = allKeys.map(k => {
    const a = DATA.arms[k];
    const rt = a.runtime || {};
    const eng = a.eng_score ?? a.eng_score_50 ?? '—';
    const vis = a.visual_score ?? a.visual_score_50 ?? '—';
    const tps = a.decode_avg_tps ? `${a.decode_avg_tps} tok/s` : '—';
    const calls = rt.api_calls ? `${rt.api_calls}${rt.vision_calls ? ` (${rt.vision_calls}v)` : ''}` : '—';
    const toks = rt.total_tokens ? `${(rt.total_tokens / 1e6).toFixed(2)}M` : '—';
    return `
      <tr>
        <td><b>${a.label}</b><br/><span style="color:#94a3b8">${rt.model_id || a.label}</span></td>
        <td><b>${rt.quant || '—'}</b></td>
        <td>${rt.engine || '—'}<br/><span style="color:#94a3b8">${rt.gpu_vram || ''}</span></td>
        <td>${rt.context_len || '—'}<br/><span style="color:#94a3b8">${rt.kv_cache || ''}</span></td>
        <td>${rt.vision || '—'}</td>
        <td>${rt.harness || '—'}<br/><span style="color:#94a3b8">effort=${rt.reasoning_effort || '—'} · ${rt.sampling || ''}</span></td>
        <td>${a.part_count} parts · WT=ok · 0 lint${a.turn_exit_reason ? `<br/><span style="color:#fbbf24">${a.turn_exit_reason}</span>` : ''}</td>
        <td>${a.wall_seconds}s · <b>${tps}</b><br/><span style="color:#94a3b8">${calls} calls · ${toks} tok</span></td>
        <td><b>${a.score}/100</b><br/><span style="color:#94a3b8">E:${eng}/50 · V:${vis}/50</span></td>
      </tr>
    `;
  }).join('');
  const summaryNotes = allKeys.map((k, idx) => {
    const a = DATA.arms[k];
    return `<div><b>${idx + 1}. ${a.label} (${a.score}/100):</b> ${a.visual_notes || ''}</div>`;
  }).join('');
  document.getElementById('refMeta').innerHTML = `
    <strong style="font-size:14px">${allKeys.length}-Arm Sculta v0.5.1 Japanese House Diorama Showdown — Full Model, Quant &amp; Runtime Parameters</strong>
    <table class="spec-table">
      <thead>
        <tr>
          <th>Arm / Model ID</th>
          <th>Quant</th>
          <th>Engine &amp; VRAM</th>
          <th>Context &amp; KV</th>
          <th>Vision</th>
          <th>Harness / Effort / Sampling</th>
          <th>Geometry &amp; Exit</th>
          <th>Wall / Speed / Calls</th>
          <th>Score</th>
        </tr>
      </thead>
      <tbody>${tableRows}</tbody>
    </table>
    <div class="notes-list">${summaryNotes}</div>
  `;

  await Promise.all([loadSlot('left', leftKey), loadSlot('right', rightKey)]);
  setCamera('hero');

  document.querySelectorAll('[data-cam]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cam]').forEach(b => b.classList.toggle('active', b === btn));
      setCamera(btn.dataset.cam);
    });
  });
  document.querySelectorAll('[data-light]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-light]').forEach(b => b.classList.toggle('active', b === btn));
      setLighting(btn.dataset.light);
    });
  });
  document.getElementById('btnSync').addEventListener('click', e => {
    syncCameras = !syncCameras;
    e.currentTarget.classList.toggle('active', syncCameras);
  });
  document.getElementById('btnRotate').addEventListener('click', e => {
    autoRotate = !autoRotate;
    e.currentTarget.classList.toggle('active', autoRotate);
  });
  document.getElementById('btnWire').addEventListener('click', e => {
    wireframeOn = !wireframeOn;
    e.currentTarget.classList.toggle('active', wireframeOn);
    for (const vp of Object.values(vps)) {
      vp.modelGroup?.traverse(o => {
        if (o.isMesh && o.material) {
          (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.wireframe = wireframeOn; });
        }
      });
    }
  });
  document.getElementById('btnSolo').addEventListener('click', e => {
    soloMode = !soloMode;
    document.getElementById('boxHermes').style.display = soloMode ? 'none' : '';
    document.getElementById('stageWrap').classList.toggle('single', soloMode);
    e.currentTarget.classList.toggle('active', soloMode);
    handleResize();
  });

  window.addEventListener('resize', handleResize);
  animate();
}

init().catch(err => console.error('Diorama viewer error:', err));
