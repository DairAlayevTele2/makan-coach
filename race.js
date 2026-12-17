// Мини-игра «Трафик»: бесконечная трасса на своей тюнингованной машине.
// Свайп или тап по краю экрана — смена полосы, газ всегда в пол, скорость растёт. Обгон впритирку — бонус.
import { THREE, LEN, getCar, apply, trafficCar } from './car3d.js';

const LANE = 1.15, LANES = [-1.5, -0.5, 0.5, 1.5].map((k) => k * LANE);
const TRAFFIC = ['ae86', 'supra'];
const COLORS = [0xd8342a, 0x2c5fdc, 0xf2b705, 0x27b257, 0xf4f2ec, 0x26272e, 0xff7a1a, 0x7c3aed];
const SKY = 0x1a1d2b;
const tg = window.Telegram?.WebApp;
const buzz = (k) => { try { k === 'crash' ? tg?.HapticFeedback?.notificationOccurred('error') : tg?.HapticFeedback?.impactOccurred(k); } catch {} };

// полотно: асфальт, пунктир между полосами, сплошные по краям, красно-белые бордюры
function roadTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d'), W = 256, road = W * (4 * LANE) / (4 * LANE + 0.9), x0 = (W - road) / 2;
  g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, W, 256);
  for (let y = 0; y < 256; y += 64) { g.fillStyle = '#d8342a'; g.fillRect(0, y, x0, 32); g.fillRect(W - x0, y, x0, 32); }
  g.fillStyle = '#2b2d36'; g.fillRect(x0, 0, road, 256);
  g.fillStyle = '#f2b705'; g.fillRect(x0 + 4, 0, 5, 256); g.fillRect(W - x0 - 9, 0, 5, 256);
  g.fillStyle = '#f4f2ec';
  for (let i = 1; i < 4; i++) { const x = x0 + (road / 4) * i - 2.5; g.fillRect(x, 0, 5, 110); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

const html = `<canvas></canvas>
  <div class="r-hud"><button class="icon-btn r-x" data-r="exit" aria-label="Выйти из гонки"><svg class="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div class="r-dist num">0<small> м</small></div><div class="r-speed num">0<small> км/ч</small></div></div>
  <div class="r-pop" aria-live="polite"></div>
  <div class="r-card"></div>`;

// opts: { car, best, cashLeft, onEnd({ dist, near }) → { earned, best, record, left }, onExit() }
export async function startRace(opts) {
  const el = document.createElement('div'); el.id = 'race'; el.innerHTML = html; document.body.append(el);
  const $ = (s) => el.querySelector(s), card = $('.r-card'), pop = $('.r-pop');
  try { tg?.disableVerticalSwipes?.(); } catch {}

  const renderer = new THREE.WebGLRenderer({ canvas: $('canvas'), antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(SKY); scene.fog = new THREE.Fog(SKY, 38, 92);
  const key = new THREE.DirectionalLight(0xfff2e0, 2.6); key.position.set(3, 6, 2);
  scene.add(key, new THREE.HemisphereLight(0xdfe6ff, 0x2a2420, 1.3));
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 140);

  // дорога и обочины
  const tex = roadTexture(), roadW = 4 * LANE + 0.9;
  tex.repeat.set(1, 220 / 9);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(roadW, 220), new THREE.MeshBasicMaterial({ map: tex }));
  road.rotation.x = -Math.PI / 2; road.position.z = -90; scene.add(road);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 220), new THREE.MeshBasicMaterial({ color: 0x15171f }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.01, -90); scene.add(ground);
  // кварталы по краям: плоские цветные коробки, крутятся по кругу
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), 64);
  const bm = new THREE.Matrix4(), bpal = [0x2b2f3d, 0x34384a, 0x3c2a33, 0x24324a, 0x4a3a1e].map((c) => new THREE.Color(c)), bz = [];
  for (let i = 0; i < 64; i++) {
    const side = i % 2 ? 1 : -1, h = 1.5 + Math.random() * 6, w = 2 + Math.random() * 3;
    bz.push({ side, h, w, d: 3 + Math.random() * 3, x: side * (roadW / 2 + 1.6 + w / 2 + Math.random() * 2), z: -Math.floor(i / 2) * 7 });
    blocks.setColorAt(i, bpal[i % bpal.length]);
  }
  scene.add(blocks);

  // машина игрока — та же, что в гараже, со всем тюнингом
  const me = await getCar(opts.car.model); apply(me, opts.car);
  me.car.position.set(0, 0, 0); me.car.rotation.set(0, 0, 0); scene.add(me.car);
  // пул трафика
  const pool = [];
  for (let i = 0; i < 10; i++) { const g = await trafficCar(TRAFFIC[i % TRAFFIC.length], COLORS[i % COLORS.length]); g.visible = false; scene.add(g); pool.push({ g, on: false }); }

  let state = 'ready', speed, dist, near, lane, x, gap, last = 0, raf, shake = 0;
  const reset = () => {
    speed = 14; dist = 0; near = 0; lane = 1; x = LANES[1]; gap = 0; shake = 0;
    pool.forEach((t) => { t.on = false; t.g.visible = false; });
    me.car.position.set(x, 0, 0); me.car.rotation.set(0, 0, 0);
  };
  reset();

  // трафик едет в ту же сторону медленнее нас; в ряду не больше двух машин — всегда есть дыра
  function spawn() {
    const free = pool.filter((t) => !t.on); if (!free.length) return;
    const n = Math.random() < 0.35 ? 2 : 1, lanes = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, n);
    for (const l of lanes) {
      const t = free.pop(); if (!t) break;
      Object.assign(t, { on: true, lane: l, z: -95 - Math.random() * 6, v: 6 + Math.random() * 5, passed: false });
      t.g.position.set(LANES[l], 0, t.z); t.g.visible = true;
      t.g.userData.paint.color.setHex(COLORS[Math.floor(Math.random() * COLORS.length)]);
    }
  }

  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // на узком экране держим в кадре все четыре полосы
    camera.fov = Math.min(80, Math.max(50, (2 * Math.atan(Math.tan((21 * Math.PI) / 180) / camera.aspect) * 180) / Math.PI));
    camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  function hud() {
    $('.r-dist').innerHTML = `${Math.floor(dist).toLocaleString('ru-RU')}<small> м</small>`;
    $('.r-speed').innerHTML = `${Math.round(speed * 7)}<small> км/ч</small>`;
  }
  function popText(t) { pop.textContent = t; pop.classList.remove('go'); void pop.offsetWidth; pop.classList.add('go'); }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (state === 'run') {
      speed = Math.min(36, speed + dt * 0.32);
      const step = speed * dt; dist += step * 1.94; gap -= step; // 1 ед/с ≈ 7 км/ч
      if (gap <= 0) { spawn(); gap = Math.max(7, 17 - speed * 0.28) + Math.random() * 6; }
      for (const t of pool) if (t.on) {
        const prev = t.z; t.z += (speed - t.v) * dt; t.g.position.z = t.z;
        const dx = Math.abs(LANES[t.lane] - x), w = (me.W + t.g.userData.size.x) / 2;
        if (dx < w * 0.86 && Math.abs(t.z) < LEN * 0.9) { crash(); break; }
        if (!t.passed && prev < 0 && t.z >= 0) { t.passed = true; if (dx < LANE * 1.15) { near++; dist += 50; buzz('light'); popText('Впритирку! +50 м'); } }
        if (t.z > 10) { t.on = false; t.g.visible = false; }
      }
      tex.offset.y += step / 9;
      for (const w of me.wheels) w.rotation.x -= step / 0.33;
      for (const b of bz) { b.z += step; if (b.z > 12) b.z -= 224; }
    }
    // руль: плавно к своей полосе, нос чуть уводит в сторону поворота
    const tx = LANES[lane]; x += (tx - x) * Math.min(1, dt * 9);
    me.car.position.x = x; me.car.rotation.y = (x - tx) * 0.22;
    if (shake > 0) { shake -= dt; me.car.rotation.z = Math.sin(now / 30) * shake * 0.15; }
    bz.forEach((b, i) => { bm.makeScale(b.w, b.h, b.d).setPosition(b.x, b.h / 2, b.z); blocks.setMatrixAt(i, bm); });
    blocks.instanceMatrix.needsUpdate = true;
    camera.position.set(x * 0.5, 2.7, 5.2); camera.lookAt(x * 0.6, 0.4, -8);
    renderer.render(scene, camera);
    if (state === 'run') hud();
  }

  function crash() {
    state = 'over'; shake = 0.6; buzz('crash');
    const res = opts.onEnd({ dist: Math.floor(dist), near });
    card.innerHTML = `<h2 class="r-title">${res.record ? 'Новый рекорд!' : 'Авария'}</h2>
      <div class="r-big num">${Math.floor(dist).toLocaleString('ru-RU')}<small> м</small></div>
      <div class="r-stats"><span>Впритирку: <b class="num">${near}</b></span><span>Рекорд: <b class="num">${res.best.toLocaleString('ru-RU')} м</b></span></div>
      <p class="r-cash">${res.earned ? `+${res.earned} кэша` : res.left ? 'Кэш капает с каждых 100 м — проедь дальше' : 'Лимит кэша за гонки на сегодня выбран — завтра ещё 100'}</p>
      <button class="btn full" data-r="go">Ещё заезд</button><button class="btn sec full" data-r="exit">В гараж</button>`;
    card.hidden = false;
  }

  function ready() {
    card.innerHTML = `<h2 class="r-title">Трафик</h2>
      <p class="mu">Свайп или тап по краю экрана — смена полосы. Обгоняй впритирку — бонус к дистанции.</p>
      <div class="r-stats"><span>Рекорд: <b class="num">${opts.best.toLocaleString('ru-RU')} м</b></span><span>Кэш сегодня: <b class="num">ещё ${opts.cashLeft}</b></span></div>
      <button class="btn full" data-r="go">Погнали</button>`;
    card.hidden = false;
  }

  function go() { reset(); card.hidden = true; state = 'run'; last = 0; buzz('medium'); hud(); }
  function steer(d) { if (state !== 'run') return; const n = Math.max(0, Math.min(3, lane + d)); if (n !== lane) { lane = n; buzz('light'); } }

  // управление: свайп, тап по половине экрана, стрелки на клавиатуре
  let sx = 0, sy = 0;
  el.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  el.addEventListener('pointerup', (e) => {
    if (e.target.closest('button, .r-card')) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(e.clientY - sy)) steer(Math.sign(dx));
    else steer(e.clientX < el.clientWidth / 2 ? -1 : 1);
  });
  const onKey = (e) => { if (e.key === 'ArrowLeft') steer(-1); if (e.key === 'ArrowRight') steer(1); if (e.key === 'Escape') exit(); };
  addEventListener('keydown', onKey);
  el.addEventListener('click', (e) => { const a = e.target.closest('[data-r]')?.dataset.r; if (a === 'go') go(); if (a === 'exit') exit(); });
  const onHide = () => { if (document.hidden && state === 'run') { state = 'paused'; card.innerHTML = '<h2 class="r-title">Пауза</h2><button class="btn full" data-r="resume">Продолжить</button><button class="btn sec full" data-r="exit">В гараж</button>'; card.hidden = false; } };
  document.addEventListener('visibilitychange', onHide);
  el.addEventListener('click', (e) => { if (e.target.closest('[data-r="resume"]')) { card.hidden = true; state = 'run'; last = 0; } });

  function exit() {
    cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide);
    scene.remove(me.car); renderer.dispose(); el.remove();
    try { tg?.enableVerticalSwipes?.(); } catch {}
    opts.onExit();
  }

  ready(); hud();
  raf = requestAnimationFrame(frame);
}
