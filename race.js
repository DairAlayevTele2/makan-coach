// Мини-игра «Трафик» по мотивам Traffic Racer: бесконечное шоссе на своей тюнингованной машине.
// Руль, газ, тормоз и нитро. Очки капают от 100 км/ч, обгон впритирку — бонус и заряд нитро, серия обгонов множит бонус.
// Режимы: «Попутка» (весь поток в одну сторону) и «Встречка» (левые полосы едут навстречу, очки ×2).
import { THREE, getCar, apply, trafficCar, blob } from './car3d.js';

const LANE = 1.15, LANES = [-1.5, -0.5, 0.5, 1.5].map((k) => k * LANE), ROAD = 4 * LANE;
const K = 7; // 1 ед/с ≈ 7 км/ч
const TRAFFIC = ['ae86', 'supra'];
const COLORS = [0xff3b30, 0x007aff, 0xf5f5f7, 0x1d1d1f, 0x8e8e93, 0xff9f0a, 0x34c759, 0xd1d1d6];
const SKY = 0xe9edf2, FAR = -135;
const tg = window.Telegram?.WebApp;
const buzz = (k) => { try { k === 'crash' ? tg?.HapticFeedback?.notificationOccurred('error') : tg?.HapticFeedback?.impactOccurred(k); } catch {} };
const fmt = (n) => Math.floor(n).toLocaleString('ru-RU');
const pts = (n) => { n = Math.floor(n); const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? 'очко' : d >= 2 && d <= 4 && (h < 12 || h > 14) ? 'очка' : 'очков'; };

// полотно: асфальт, белый пунктир между полосами, сплошные по краям; на встречке — двойная сплошная посередине
function roadTexture(two) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d'), W = 256, road = W * ROAD / (ROAD + 0.9), x0 = (W - road) / 2;
  g.fillStyle = '#d5d9df'; g.fillRect(0, 0, W, 256);
  g.fillStyle = '#45484f'; g.fillRect(x0, 0, road, 256);
  g.fillStyle = '#ffffff'; g.fillRect(x0 + 4, 0, 4, 256); g.fillRect(W - x0 - 8, 0, 4, 256);
  for (let i = 1; i < 4; i++) {
    const x = x0 + (road / 4) * i;
    if (two && i === 2) { g.fillRect(x - 6, 0, 4, 256); g.fillRect(x + 2, 0, 4, 256); } else g.fillRect(x - 2.5, 0, 5, 110);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// светящееся пятно (стоп-сигнал, поворотник, нитро), стоит вертикально
function glow(rgb, s) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: blob(rgb, 1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.visible = false; return m;
}

const svg = (d, w = 26) => `<svg class="ic" viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const html = `<canvas></canvas>
  <div class="r-hud">
    <button class="icon-btn r-x" data-r="pause" aria-label="Пауза">${svg('<path d="M9 6v12M15 6v12"/>', 18)}</button>
    <div class="r-score"><div class="num r-pts">0</div><div class="r-mult"></div></div>
    <div class="r-lane"></div>
  </div>
  <div class="r-pop" aria-live="polite"></div>
  <div class="r-pad">
    <div class="r-steer"><button class="r-key" data-k="left" aria-label="Руль влево">${svg('<path d="m15 5-7 7 7 7"/>')}</button><button class="r-key" data-k="right" aria-label="Руль вправо">${svg('<path d="m9 5 7 7-7 7"/>')}</button></div>
    <div class="r-meter"><div class="num r-kmh">0</div><small>км/ч</small><div class="r-nitro"><i></i></div></div>
    <div class="r-pedals"><button class="r-key r-nos" data-k="nitro" aria-label="Нитро">N₂O</button><button class="r-key r-brake" data-k="brake">Тормоз</button><button class="r-key r-gas" data-k="gas">Газ</button></div>
  </div>
  <div class="r-card"></div>`;

// opts: { car, drive: { top, acc, grip }, best: { one, two }, cashLeft, onEnd(result) → { earned, best, record, left }, onExit() }
export async function startRace(opts) {
  const el = document.createElement('div'); el.id = 'race'; el.innerHTML = html; document.body.append(el);
  const $ = (s) => el.querySelector(s), card = $('.r-card'), pop = $('.r-pop');
  try { tg?.disableVerticalSwipes?.(); } catch {}
  let mode = 'one';
  try { mode = localStorage.getItem('race-mode') === 'two' ? 'two' : 'one'; } catch {}

  const renderer = new THREE.WebGLRenderer({ canvas: $('canvas'), antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(SKY); scene.fog = new THREE.Fog(SKY, 50, 128);
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 6, 2);
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0xb8bcc4, 1.4));
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 170);

  // дорога и обочины
  const roadW = ROAD + 0.9, texes = { one: roadTexture(false), two: roadTexture(true) };
  for (const t of Object.values(texes)) t.repeat.set(1, 240 / 9);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(roadW, 240), new THREE.MeshBasicMaterial({ map: texes[mode] }));
  road.rotation.x = -Math.PI / 2; road.position.z = -100; scene.add(road);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 240), new THREE.MeshBasicMaterial({ color: 0xe3e6eb }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.01, -100); scene.add(ground);
  // отбойники вдоль края — в них можно чиркнуть, это не авария, но тормозит
  const railMat = new THREE.MeshLambertMaterial({ color: 0xc7ccd4 });
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 240), railMat); r.position.set(s * (roadW / 2 + 0.05), 0.2, -100); scene.add(r); }
  // кварталы по краям: белые и серые коробки
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), 72);
  const bm = new THREE.Matrix4(), bpal = [0xffffff, 0xf2f2f7, 0xe5e5ea, 0xd8dbe0, 0xc9cdd3].map((c) => new THREE.Color(c)), bz = [];
  for (let i = 0; i < 72; i++) {
    const side = i % 2 ? 1 : -1, h = 1.5 + Math.random() * 6, w = 2 + Math.random() * 3;
    bz.push({ h, w, d: 3 + Math.random() * 3, x: side * (roadW / 2 + 1.6 + w / 2 + Math.random() * 2), z: 12 - Math.floor(i / 2) * 7 });
    blocks.setColorAt(i, bpal[i % bpal.length]);
  }
  scene.add(blocks);

  // машина игрока — та же, что в гараже, со всем тюнингом; плюс стоп-сигналы и пламя нитро
  const me = await getCar(opts.car.model); apply(me, opts.car);
  me.car.position.set(0, 0, 0); me.car.rotation.set(0, 0, 0); scene.add(me.car);
  const stops = [-1, 1].map((s) => { const g = glow('255,40,30', 0.42); g.position.set(s * me.W * 0.32, me.H * 0.5, me.L / 2 + 0.03); me.car.add(g); return g; });
  const flame = glow('90,170,255', 0.6); flame.position.set(0, me.H * 0.22, me.L / 2 + 0.12); me.car.add(flame);
  const top = opts.drive.top / K, acc = opts.drive.acc, grip = opts.drive.grip;

  // пул трафика; у попутных машин сзади поворотники
  const pool = [];
  for (let i = 0; i < 14; i++) {
    const g = await trafficCar(TRAFFIC[i % TRAFFIC.length], COLORS[i % COLORS.length]), s = g.userData.size;
    const blink = [-1, 1].map((d) => { const b = glow('255,160,20', 0.34); b.position.set(d * s.x * 0.42, s.y * 0.5, s.z / 2 + 0.03); g.add(b); return b; });
    g.visible = false; scene.add(g); pool.push({ g, blink, on: false });
  }

  let state = 'ready', v, x, vx, steer, score, dist, near, combo, comboT, bestCombo, topSeen, nitro, nos, gap, time, last = 0, raf, shake, scrape, oncomingT;
  const keys = { left: 0, right: 0, gas: 0, brake: 0 };
  const reset = () => {
    v = 60 / K; x = LANES[mode === 'two' ? 2 : 1]; vx = 0; steer = 0; score = 0; dist = 0; near = 0; combo = 0; comboT = 0; bestCombo = 0; topSeen = 0;
    nitro = 0.5; nos = false; gap = 4; time = 0; shake = 0; scrape = 0; oncomingT = 0;
    pool.forEach((t) => { t.on = false; t.g.visible = false; });
    me.car.position.set(x, 0, 0); me.car.rotation.set(0, 0, 0);
    road.material.map = texes[mode];
  };
  reset();

  const oncomingLane = (l) => mode === 'two' && l < 2;
  const blocked = (l, z, d) => pool.some((t) => t.on && (t.lane === l || t.to === l) && Math.abs(t.z - z) < d);

  // ряд машин далеко впереди; занято не больше двух полос из четырёх — проезд есть всегда
  function spawn() {
    const free = pool.filter((t) => !t.on);
    const n = Math.random() < Math.min(0.55, 0.25 + time / 300) ? 2 : 1, lanes = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, n);
    for (const l of lanes) {
      const z = FAR - Math.random() * 8; if (blocked(l, z, 9)) continue;
      const t = free.pop(); if (!t) break;
      const back = oncomingLane(l);
      Object.assign(t, { on: true, lane: l, to: l, x: LANES[l], z, back, v: (back ? 9 : 8) + Math.random() * 5, passed: false, think: 2 + Math.random() * 4, wait: 0 });
      t.g.position.set(t.x, 0, z); t.g.rotation.y = back ? Math.PI : 0; t.g.visible = true;
      t.blink.forEach((b) => (b.visible = false));
      t.g.userData.paint.color.setHex(COLORS[Math.floor(Math.random() * COLORS.length)]);
    }
  }

  // попутные машины иногда перестраиваются: сначала секунду мигают поворотником
  function traffic(t, dt) {
    if (t.back) return;
    if (t.to === t.lane) {
      t.think -= dt;
      if (t.think <= 0) {
        t.think = 3 + Math.random() * 5;
        const to = t.lane + (Math.random() < 0.5 ? -1 : 1), min = mode === 'two' ? 2 : 0;
        if (to >= min && to <= 3 && !blocked(to, t.z, 10)) { t.to = to; t.wait = 1.1; }
      }
    } else if (t.wait > 0) {
      t.wait -= dt; t.blink[t.to > t.lane ? 1 : 0].visible = Math.floor(t.wait * 5) % 2 === 0;
    } else {
      const tx = LANES[t.to], d = Math.sign(tx - t.x); t.x += d * 1.1 * dt;
      t.blink[d > 0 ? 1 : 0].visible = Math.floor(time * 5) % 2 === 0;
      t.g.rotation.y = -d * 0.08;
      if ((tx - t.x) * d <= 0) { t.x = tx; t.lane = t.to; t.g.rotation.y = 0; t.blink.forEach((b) => (b.visible = false)); }
    }
    // не въезжает в машину впереди своей полосы
    for (const o of pool) if (o !== t && o.on && !o.back && (o.lane === t.lane || o.to === t.lane) && o.z < t.z && t.z - o.z < 7) t.v = Math.min(t.v, o.v);
  }

  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // на узком экране держим в кадре все четыре полосы
    camera.userData.fov = Math.min(80, Math.max(50, (2 * Math.atan(Math.tan((21 * Math.PI) / 180) / camera.aspect) * 180) / Math.PI));
  }
  resize(); addEventListener('resize', resize);

  function hud() {
    const kmh = v * K;
    $('.r-pts').textContent = fmt(score);
    $('.r-mult').textContent = combo > 1 ? `серия ×${Math.min(5, combo)}` : '';
    $('.r-kmh').textContent = Math.round(kmh);
    $('.r-meter').classList.toggle('hot', kmh >= 100);
    $('.r-nitro i').style.width = `${nitro * 100}%`;
    $('.r-nos').classList.toggle('ready', nitro >= 0.25 && !nos);
    $('.r-nos').classList.toggle('on', nos);
    $('.r-lane').textContent = oncomingT > 0 ? 'Встречка ×2' : kmh < 100 ? 'Очки от 100 км/ч' : '';
    $('.r-lane').classList.toggle('two', oncomingT > 0);
  }
  function popText(t) { pop.textContent = t; pop.classList.remove('go'); void pop.offsetWidth; pop.classList.add('go'); }

  function drive(dt) {
    // руль: ввод нарастает плавно, на скорости руль острее, на месте машина не поворачивает
    steer += (keys.right - keys.left - steer) * Math.min(1, dt * 7);
    const lat = steer * grip * 3.4 * Math.min(1, v / 12);
    vx += (lat - vx) * Math.min(1, dt * 9);
    x += vx * dt;
    const edge = ROAD / 2 - me.W / 2 + 0.06;
    if (Math.abs(x) > edge) {
      x = Math.sign(x) * edge; vx = 0;
      if (scrape <= 0) { buzz('heavy'); popText('Отбойник!'); }
      scrape = 0.25; if (v > 9) v -= 9 * dt; shake = Math.max(shake, 0.2);
    } else scrape -= dt;

    // газ, тормоз, накат; нитро поднимает потолок и разгон
    const cap = top * (nos ? 1.2 : 1);
    if (keys.brake) v = Math.max(0, v - 10 * dt);
    else if (keys.gas || nos) v += (nos ? acc * 2.2 : acc) * Math.max(0, 1 - (v / cap) ** 2) * dt;
    else v = Math.max(0, v - (0.6 + v * 0.025) * dt);
    if (v > cap) v -= 6 * dt;
    if (nos) { nitro -= dt / 4; if (nitro <= 0) { nitro = 0; nos = false; } }
    stops.forEach((s) => (s.visible = !!keys.brake));
    flame.visible = nos; if (nos) flame.scale.setScalar(0.8 + Math.random() * 0.5);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (state === 'run') {
      time += dt; drive(dt);
      const step = v * dt; dist += step * 2.2;
      const kmh = v * K, onc = mode === 'two' && x < 0;
      oncomingT = onc && kmh >= 100 ? 0.3 : oncomingT - dt;
      if (kmh >= 100) score += dt * (kmh / 10) * (onc ? 2 : 1);
      topSeen = Math.max(topSeen, kmh);
      if (comboT > 0 && (comboT -= dt) <= 0) combo = 0;
      gap -= step;
      if (gap <= 0 && v > 4) { spawn(); gap = Math.max(9, 20 - time * 0.06) + Math.random() * 8; }
      for (const t of pool) if (t.on) {
        traffic(t, dt);
        const prev = t.z; t.z += (t.back ? v + t.v : v - t.v) * dt; t.g.position.set(t.x, 0, t.z);
        const dx = Math.abs(t.x - x), w = (me.W + t.g.userData.size.x) / 2;
        if (dx < w * 0.84 && Math.abs(t.z) < ((me.L + t.g.userData.size.z) / 2) * 0.9) { crash(); break; }
        // впритирку: обгон от 100 км/ч с зазором сбоку меньше полуполосы
        if (!t.passed && prev < 0 && t.z >= 0) {
          t.passed = true;
          if (dx - w < LANE * 0.45 && kmh >= 100) {
            near++; combo++; comboT = 2.5; bestCombo = Math.max(bestCombo, combo);
            const bonus = 50 * Math.min(5, combo) * (t.back ? 2 : 1);
            score += bonus; nitro = Math.min(1, nitro + 0.2); buzz('light');
            popText(`${t.back ? 'Встречка!' : 'Впритирку!'} +${bonus}${combo > 1 ? ` · ×${Math.min(5, combo)}` : ''}`);
          }
        }
        if (t.z > 12 || t.z < FAR - 20) { t.on = false; t.g.visible = false; }
      }
      road.material.map.offset.y += step / 9;
      for (const w of me.wheels) w.rotation.x -= step / 0.33;
      for (const b of bz) { b.z += step; if (b.z > 12) b.z -= 252; }
    }
    // кузов: нос в сторону поворота, лёгкий крен
    me.car.position.x = x;
    me.car.rotation.y = -Math.atan2(vx, Math.max(v, 6)) * 1.4;
    me.car.rotation.z = -vx * 0.012;
    if (shake > 0) { shake -= dt; me.car.rotation.z += Math.sin(now / 30) * shake * 0.12; }
    bz.forEach((b, i) => { bm.makeScale(b.w, b.h, b.d).setPosition(b.x, b.h / 2, b.z); blocks.setMatrixAt(i, bm); });
    blocks.instanceMatrix.needsUpdate = true;
    // камера догоняет машину; на скорости и с нитро кадр раскрывается шире
    const fov = camera.userData.fov + Math.min(10, (v * K) / 32) + (nos ? 6 : 0);
    camera.fov += (fov - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix();
    camera.position.set(camera.position.x + (x * 0.55 - camera.position.x) * Math.min(1, dt * 5), 2.6, 5.2);
    camera.lookAt(camera.position.x + x * 0.1, 0.4, -8);
    camera.rotation.z -= steer * 0.025;
    renderer.render(scene, camera);
    if (state === 'run') hud();
  }

  function crash() {
    state = 'over'; shake = 0.6; buzz('crash'); release(); el.classList.remove('playing'); stops.forEach((s) => (s.visible = false)); flame.visible = false;
    const res = opts.onEnd({ score: Math.floor(score), dist: Math.floor(dist), near, mode, top: Math.round(topSeen) });
    card.innerHTML = `<h2 class="r-title">${res.record ? 'Новый рекорд!' : 'Авария'}</h2>
      <div class="r-big num">${fmt(score)}<small> ${pts(score)}</small></div>
      <div class="r-stats"><span>Проехал <b class="num">${(dist / 1000).toFixed(1).replace('.', ',')} км</b></span><span>Макс. <b class="num">${Math.round(topSeen)} км/ч</b></span>
        <span>Впритирку <b class="num">${near}</b></span><span>Лучшая серия <b class="num">×${Math.max(1, Math.min(5, bestCombo))}</b></span><span>Рекорд <b class="num">${fmt(res.best)}</b></span></div>
      <p class="r-cash">${res.earned ? `+${res.earned} кэша` : res.left ? 'Кэш — за каждые 40 очков. Держи от 100 км/ч' : 'Лимит кэша за гонки на сегодня выбран — завтра ещё 100'}</p>
      <button class="btn full" data-r="go">Ещё заезд</button><button class="btn sec full" data-r="exit">В гараж</button>`;
    card.hidden = false;
  }

  function ready() {
    card.innerHTML = `<h2 class="r-title">Трафик</h2>
      <div class="chips" role="radiogroup"><button class="chip ${mode === 'one' ? 'on' : ''}" data-r="mode" data-m="one" role="radio" aria-checked="${mode === 'one'}">Попутка</button><button class="chip ${mode === 'two' ? 'on' : ''}" data-r="mode" data-m="two" role="radio" aria-checked="${mode === 'two'}">Встречка</button></div>
      <p class="mu">${mode === 'two' ? 'Две левые полосы едут навстречу. Там очки и бонусы ×2.' : 'Весь поток едет в одну сторону и иногда перестраивается — следи за поворотниками.'}</p>
      <ul class="r-help"><li><b>Стрелки слева</b> — руль</li><li><b>Газ и тормоз справа</b> — держи пальцем</li><li><b>Очки</b> идут от 100 км/ч. Обгон впритирку — бонус, серия обгонов множит его до ×5</li><li><b>N₂O</b> заряжается от обгонов впритирку</li></ul>
      <div class="r-stats"><span>Макс. скорость <b class="num">${opts.drive.top} км/ч</b></span><span>Рекорд <b class="num">${fmt(opts.best[mode])}</b></span><span>Кэш сегодня <b class="num">ещё ${opts.cashLeft}</b></span></div>
      <button class="btn full" data-r="go">Погнали</button><button class="btn sec full" data-r="exit">В гараж</button>`;
    card.hidden = false;
  }

  function go() { reset(); card.hidden = true; state = 'run'; last = 0; el.classList.add('playing'); buzz('medium'); hud(); }
  function resume() { card.hidden = true; state = 'run'; last = 0; el.classList.add('playing'); }
  function pause() {
    if (state !== 'run') return;
    state = 'paused'; release(); el.classList.remove('playing'); stops.forEach((s) => (s.visible = false));
    card.innerHTML = '<h2 class="r-title">Пауза</h2><button class="btn full" data-r="resume">Продолжить</button><button class="btn sec full" data-r="exit">В гараж</button>';
    card.hidden = false;
  }
  function nitroOn() { if (state === 'run' && !nos && nitro >= 0.25) { nos = true; buzz('heavy'); popText('Нитро!'); } }

  // педали и руль: держишь — работает; несколько пальцев одновременно
  const held = new Map();
  function release() { held.clear(); for (const k in keys) keys[k] = 0; el.querySelectorAll('.r-key.down').forEach((b) => b.classList.remove('down')); }
  const press = (b, on) => { keys[b.dataset.k] = on ? 1 : 0; b.classList.toggle('down', on); };
  el.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.r-key'); if (!b || state !== 'run') return;
    e.preventDefault();
    if (b.dataset.k === 'nitro') { nitroOn(); return; }
    held.set(e.pointerId, b); press(b, true); buzz('light');
    try { b.releasePointerCapture(e.pointerId); } catch {}
  });
  // палец можно сдвинуть с газа на тормоз или с левой стрелки на правую, не отрывая
  el.addEventListener('pointermove', (e) => {
    const was = held.get(e.pointerId); if (!was) return;
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.r-key');
    if (b && b !== was && b.dataset.k !== 'nitro') { held.set(e.pointerId, b); if (![...held.values()].includes(was)) press(was, false); press(b, true); }
  });
  const up = (e) => { const b = held.get(e.pointerId); if (!b) return; held.delete(e.pointerId); if (![...held.values()].includes(b)) press(b, false); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('contextmenu', (e) => e.preventDefault());

  const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake' };
  const onKey = (e) => {
    const k = KEYMAP[e.code];
    if (k) { keys[k] = e.type === 'keydown' ? 1 : 0; e.preventDefault(); }
    if (e.type !== 'keydown' || e.repeat) return;
    if (e.code === 'Space' || e.code === 'ShiftLeft') nitroOn();
    if (e.code === 'Escape') state === 'run' ? pause() : exit();
    if (e.code === 'Enter' && state !== 'run') state === 'paused' ? resume() : go();
  };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    const a = b.dataset.r;
    if (a === 'go') go(); if (a === 'exit') exit(); if (a === 'pause') pause(); if (a === 'resume') resume();
    if (a === 'mode') { mode = b.dataset.m; try { localStorage.setItem('race-mode', mode); } catch {} reset(); ready(); buzz('light'); }
  });
  const onHide = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onHide);

  function exit() {
    cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); document.removeEventListener('visibilitychange', onHide);
    me.car.remove(...stops, flame); me.car.rotation.set(0, 0, 0);
    scene.remove(me.car); renderer.dispose(); el.remove();
    try { tg?.enableVerticalSwipes?.(); } catch {}
    opts.onExit();
  }

  camera.fov = camera.userData.fov; camera.position.set(x * 0.55, 2.6, 5.2);
  ready(); hud();
  raf = requestAnimationFrame(frame);
}
