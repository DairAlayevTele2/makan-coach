// Живая 3D-машина в гараже. Модели — серия TOON (LePointBAT, CC BY), лежат в cars/<id>.glb.
// Тюнинг меняет материалы модели на лету: Paint, Rims, Windows. Колёса — отдельные узлы, поэтому посадку можно менять.
// Грузится только в гараже и гонке, чтобы three.js не тормозил остальное приложение.
// Все модели приводятся к одной длине (LEN), колёса стоят на y = 0, морда смотрит в −Z.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const PAINT = { white: 0xe9e9ee, black: 0x17171c, red: 0xc8161d, blue: 0x1f5fd1, matte: 0x45454d };
const NEON = { red: 0xff453a, blue: 0x2f8bff };
// у этих машин своё заводское антикрыло — наше не ставим
const OWN_WING = new Set(['gt3rs', 'chiron']);
export const LEN = 1.9;
export { THREE };

const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/'));
const files = {}, cars = {};
const gltf = (id) => (files[id] ||= loader.loadAsync(`cars/${id}.glb`));
let renderer, scene, camera, controls, current, want, resumeTimer;

function init() {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  // тёплый ключевой свет и красный контровой — как у фигур упражнений
  const key = new THREE.DirectionalLight(0xfff2e0, 2.4); key.position.set(3, 5, -2);
  const rim = new THREE.DirectionalLight(0xff453a, 2.2); rim.position.set(-3, 2, 4);
  scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0x1a1a20, 0.9));
  camera = new THREE.PerspectiveCamera(28, 1, 0.05, 50);
  controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, autoRotate: true, autoRotateSpeed: 1.4, rotateSpeed: 0.7 });
  // вертикальный свайп листает страницу, горизонтальный крутит машину
  renderer.domElement.style.touchAction = 'pan-y';
  controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(resumeTimer); });
  controls.addEventListener('end', () => { resumeTimer = setTimeout(() => (controls.autoRotate = true), 3000); });
}

function tick() {
  const el = renderer.domElement;
  // гараж закрыли — не жжём батарею
  if (!el.isConnected) return renderer.setAnimationLoop(null);
  const w = el.parentElement.clientWidth, h = el.parentElement.clientHeight;
  if (el.width !== Math.round(w * renderer.getPixelRatio()) || el.height !== Math.round(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  controls.update();
  renderer.render(scene, camera);
}

// мягкое пятно на полу: тень или неон
export function blob(color, alpha) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, `rgba(${color},${alpha})`); r.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
export function floor(tex, w, l, y, additive) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.rotation.x = -Math.PI / 2; m.position.y = y;
  return m;
}

// антикрыло под размер машины: стойки на крышке багажника, лопасть, боковины
function wing(W, L) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x16161a, roughness: 0.45 });
  const g = new THREE.Group(), h = L * 0.045, box = (x, y, z) => new THREE.Mesh(new THREE.BoxGeometry(x, y, z), mat);
  const blade = box(W * 0.9, L * 0.012, L * 0.08); blade.position.set(0, h, L * 0.012); g.add(blade);
  for (const s of [-1, 1]) {
    const post = box(L * 0.01, h, L * 0.03); post.position.set(s * W * 0.28, h / 2, 0); g.add(post);
    const plate = box(L * 0.006, L * 0.045, L * 0.09); plate.position.set(s * W * 0.45, h, L * 0.012); g.add(plate);
  }
  return g;
}

// модель в единый масштаб: длина LEN, по центру, на земле
function normalize(root) {
  let box = new THREE.Box3().setFromObject(root);
  root.scale.multiplyScalar(LEN / box.getSize(new THREE.Vector3()).z);
  root.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(root);
  const mid = box.getCenter(new THREE.Vector3());
  root.position.x -= mid.x; root.position.z -= mid.z; root.position.y -= box.min.y;
  root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3());
}

function prep(id, { scene: root }) {
  const mats = {};
  // загрузчик клонирует материал для разных мешей, поэтому по имени — список всех копий
  root.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) (mats[m.name] ||= new Set()).add(m); });
  // кузов — узел, у которого дети-колёса
  let body; root.traverse((o) => { if (!body && o.children.some((c) => /wheel/i.test(c.name))) body = o; });
  const wheels = body.children.filter((c) => /wheel/i.test(c.name));
  const size = normalize(root), L = size.z, W = size.x;
  // во сколько раз уменьшен кузов и его родитель — сдвиги посадки и спойлер считаем в их единицах
  const bs = body.getWorldScale(new THREE.Vector3()).y, ps = body.parent.getWorldScale(new THREE.Vector3()).y;

  // спойлер ставим туда, где луч сверху упирается в крышку багажника (зад модели — +Z)
  const shell = []; body.traverse((o) => { if (o.isMesh && !wheels.some((w) => w === o || w.getObjectById(o.id))) shell.push(o); });
  const ray = new THREE.Raycaster(new THREE.Vector3(0, size.y * 2, L * 0.41), new THREE.Vector3(0, -1, 0));
  const hit = ray.intersectObjects(shell, false)[0];
  const sp = wing(W, L); sp.scale.setScalar(1 / bs); sp.position.copy(body.worldToLocal((hit?.point || new THREE.Vector3(0, size.y * 0.6, L * 0.41)).clone()));
  body.add(sp);

  const shadow = floor(blob('0,0,0', 0.6), W * 1.7, L * 1.25, 0.002);
  const neon = floor(blob('255,255,255', 1), W * 1.6, L * 1.15, 0.004, true);
  const car = new THREE.Group(); car.add(root, shadow, neon);
  const rims = mats.Rims && [...mats.Rims][0].color.clone();
  return { id, car, mats, body, wheels, sp, neon, L, W, H: size.y, bs, ps, by: body.position.y, wy: wheels.map((w) => w.position.y), rims };
}

// подготовленная машина игрока (одна на гараж и гонку)
export const getCar = (id) => (cars[id] ||= gltf(id).then((g) => prep(id, g)));

// машина трафика: копия модели в своей краске, без тюнинга
export async function trafficCar(id, color) {
  const root = (await gltf(id)).scene.clone(true), paint = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
  const swap = (m) => (m.name === 'Paint' ? paint : m);
  root.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material); });
  root.position.set(0, 0, 0); root.scale.setScalar(1); root.rotation.set(0, 0, 0);
  const size = normalize(root), g = new THREE.Group();
  g.add(root, floor(blob('0,0,0', 0.55), size.x * 1.6, size.z * 1.2, 0.002));
  g.userData.size = size; g.userData.paint = paint;
  return g;
}

export function apply(c, cfg) {
  const each = (name, f) => c.mats[name]?.forEach(f);
  each('Paint', (m) => { m.color.setHex(PAINT[cfg.paint] ?? PAINT.white); m.roughness = cfg.paint === 'matte' ? 1 : 0.62; m.metalness = 0; });
  const r = { chrome: [0xe3e6ec, 1, 0.12], forged: [0x1b1b20, 0.6, 0.35] }[cfg.rims];
  each('Rims', (m) => { if (r) { m.color.setHex(r[0]); m.metalness = r[1]; m.roughness = r[2]; } else { m.color.copy(c.rims); m.metalness = 0.3; m.roughness = 0.4; } });
  each('Windows', (m) => { m.transparent = true; m.roughness = 0.08; m.color.setHex(cfg.tint === 'tint' ? 0x050507 : 0x34434f); m.opacity = cfg.tint === 'tint' ? 0.95 : 0.6; });
  // заниженная: кузов садится, колёса остаются на земле
  const d = cfg.low === 'low' ? c.L * 0.022 : 0;
  c.body.position.y = c.by - d / c.ps; c.wheels.forEach((w, i) => (w.position.y = c.wy[i] + d / c.bs));
  c.sp.visible = cfg.spoiler === 'wing' && !OWN_WING.has(c.id);
  c.neon.visible = cfg.neon in NEON;
  if (c.neon.visible) c.neon.material.color.setHex(NEON[cfg.neon]);
}

function fit(c) {
  // 3/4 спереди (морда модели смотрит в −Z), вращение только по кругу
  const dist = c.L * 1.75;
  controls.target.set(0, c.H * 0.38, 0);
  camera.position.set(dist * 0.62, c.H * 0.38 + dist * 0.3, -dist * 0.72);
  controls.update();
  const polar = controls.getPolarAngle(); controls.minPolarAngle = controls.maxPolarAngle = polar;
}

// показать машину cfg = { model, paint, rims, tint, low, spoiler, neon } внутри el
export async function showCar(el, cfg) {
  if (!renderer) init();
  want = cfg.model;
  el.prepend(renderer.domElement);
  renderer.setAnimationLoop(tick);
  const c = await getCar(cfg.model);
  if (want !== cfg.model) return; // пока грузилась, выбрали другую
  // машину могла забрать гонка — возвращаем на подиум
  if (current !== c || c.car.parent !== scene) { if (current) scene.remove(current.car); c.car.position.set(0, 0, 0); c.car.rotation.set(0, 0, 0); scene.add(c.car); current = c; fit(c); }
  apply(c, cfg);
  el.classList.add('ready');
}
