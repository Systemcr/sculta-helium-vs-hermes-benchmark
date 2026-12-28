import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let syncCameras = true;
let autoRotate = false;
let wireframeOn = false;
let isSyncing = false;
let soloMode = false;

const loader = new GLTFLoader();
const vps = {};

const LIGHT_PRESETS = {
  sunny: {
    topColor: 0x38bdf8,
    bottomColor: 0xe0f2fe,
    sunColor: 0xfff8e7,
    sunIntensity: 2.3,
    sunPos: [16, 22, 14],
    hemiSky: 0xbae6fd,
    hemiGround: 0x64748b,
    hemiIntensity: 1.05,
    exposure: 1.12,
    cloudOpacity: 0.85,
  },
  golden: {
    topColor: 0x1e3a8a,
    bottomColor: 0xfdba74,
    sunColor: 0xff9e5e,
    sunIntensity: 2.5,
    sunPos: [24, 9, 10],
    hemiSky: 0xfed7aa,
    hemiGround: 0x334155,
    hemiIntensity: 0.9,
    exposure: 1.05,
    cloudOpacity: 0.72,
  },
  night: {
    topColor: 0x090d1a,
    bottomColor: 0x1e293b,
    sunColor: 0x93c5fd,
    sunIntensity: 0.75,
    sunPos: [-12, 18, -10],
    hemiSky: 0x334155,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.45,
    exposure: 0.88,
    cloudOpacity: 0.18,
  },
};

function makeSkyTexture(topHex, bottomHex) {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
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

function createDioramaViewport(key, canvasId) {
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
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 80;
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16;
  sun.shadow.camera.bottom = -16;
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

  const vp = { key, canvas, wrap, renderer, scene, camera, controls, hemi, sun, clouds, modelGroup: null, radius: 9 };

  controls.addEventListener('change', () => {
    if (!syncCameras || isSyncing) return;
    const other = vps[key === 'cloud' ? 'hermes_iq4xs' : 'cloud'];
    if (!other) return;
    isSyncing = true;
    other.camera.position.copy(camera.position);
    other.controls.target.copy(controls.target);
    other.controls.update();
    isSyncing = false;
  });

  vps[key] = vp;
  return vp;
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
  else pos = new THREE.Vector3(d * 0.28, cy + d * 0.22, d * 0.96); // Hero 3/4 matching reference

  isSyncing = true;
  for (const vp of Object.values(vps)) {
    vp.camera.position.copy(pos);
    vp.controls.target.copy(target);
    vp.controls.update();
  }
  isSyncing = false;
}

async function loadModel(vp, url) {
  if (vp.modelGroup) {
    vp.scene.remove(vp.modelGroup);
    vp.modelGroup.traverse(o => {
      if (o.isMesh) {
        if (o.geometry) o.geometry.dispose();
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach(m => m && m.dispose());
      }
    });
    vp.modelGroup = null;
  }
  const gltf = await new Promise((res, rej) => loader.load(url, res, undefined, rej));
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
  const data = await (await fetch('data/house_diorama.json')).json();
  createDioramaViewport('cloud', 'canvasCloud');
  createDioramaViewport('hermes_iq4xs', 'canvasHermes');

  const armOrder = ['cloud', 'hermes_iq4xs_sp_xhigh', 'hermes_iq4xs_sp_high', 'hermes_iq4xs'].filter(k => Boolean(data.arms[k]));
  const armTitle = k => data.arms[k].short || data.arms[k].label || (k === 'cloud' ? 'Cloud Frontier · Gemini' : 'Local 3090 · Hermes + UD-IQ4_XS (-p sculta-3d)');

  const selL = document.getElementById('selLeft');
  const selR = document.getElementById('selRight');
  const opts = armOrder.map(k => `<option value="${k}">${armTitle(k)} (${data.arms[k].score}/100)</option>`).join('');
  selL.innerHTML = opts;
  selR.innerHTML = opts;
  selL.value = 'cloud';
  selR.value = armOrder.includes('hermes_iq4xs_sp_xhigh') ? 'hermes_iq4xs_sp_xhigh' : (armOrder.includes('hermes_iq4xs_sp_high') ? 'hermes_iq4xs_sp_high' : 'hermes_iq4xs');

  async function applySide(vpKey, armKey, scoreId, metaId, dlId) {
    const a = data.arms[armKey];
    document.getElementById(scoreId).textContent = `${a.score}/100 · ${a.wall_seconds}s`;
    document.getElementById(metaId).textContent = `${a.part_count} parts · WT=ok · ${a.lint_warnings || 0} lint · ${a.eval_ms} ms eval${armKey === 'cloud' ? '' : ' · $0.00'}`;
    document.getElementById(dlId).innerHTML = `<a href="${a.files.glb}" download>.glb ↓</a>${a.files.threemf ? `<a href="${a.files.threemf}" download>.3mf ↓</a>` : ''}<a href="${a.files.script}" download>.sculta ↓</a>`;
    await loadModel(vps[vpKey], a.files.glb);
  }

  function updateSummary() {
    document.getElementById('refMeta').innerHTML = `
      <strong>Sculta v0.5.1 Japanese House Diorama — Cloud vs. Local 3090 (including Superpowers ablation):</strong><br/>
      ${armOrder.map(k => {
        const a = data.arms[k];
        return `<b>${armTitle(k)} (${a.score}/100, ${a.wall_seconds}s):</b> ${a.visual_notes}`;
      }).join('<br/>')}
    `;
  }

  updateSummary();
  await Promise.all([
    applySide('cloud', selL.value, 'scoreCloud', 'metaCloud', 'dlCloud'),
    applySide('hermes_iq4xs', selR.value, 'scoreHermes', 'metaHermes', 'dlHermes'),
  ]);
  setCamera('hero');

  selL.addEventListener('change', async () => {
    await applySide('cloud', selL.value, 'scoreCloud', 'metaCloud', 'dlCloud');
  });
  selR.addEventListener('change', async () => {
    await applySide('hermes_iq4xs', selR.value, 'scoreHermes', 'metaHermes', 'dlHermes');
  });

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
