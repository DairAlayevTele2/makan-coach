import { avatar } from './avatar.js';
import { EXERCISES, FINISHERS, SPLITS, FOODS, LINES } from './data.js';
import { TECH, PATTERN_MUSCLES } from './technique.js';
import { KNOWLEDGE } from './knowledge.js';
import { OWNER_ID } from './config.js';
import { icon } from './icons.js';
import { reward, liveEarned, level, frame, CARS, MODS, STYLE, initGame, migrateGame } from './game.js';

const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); try { tg.setHeaderColor('#f2f2f7'); tg.setBackgroundColor('#f2f2f7'); tg.setBottomBarColor?.('#f2f2f7'); } catch {} }
const haptic = (t = 'light') => { try { tg?.HapticFeedback?.impactOccurred(t); } catch {} };

// ---------- storage ----------
const KEY = 'makan-coach-v1';
const blank = () => ({ profile: null, program: null, sessions: [], weights: [], goals: [], food: {}, water: {}, nextDay: 0, active: null });
let S;
try { S = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { S = blank(); }
const save = () => {
  S.updatedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  cloudPushSoon();
};

// Облако Telegram (CloudStorage): данные привязаны к аккаунту и переживают переустановку.
// Лимит — 4096 символов на ключ, поэтому состояние режется на куски c0, c1, … и счётчик cn.
const cloud = tg?.CloudStorage && tg.isVersionAtLeast?.('6.9') ? tg.CloudStorage : null;
const CHUNK = 4000;
const cs = (method, ...args) => new Promise((ok, fail) => cloud[method](...args, (err, res) => (err ? fail(err) : ok(res))));
let pushTimer = null, lastChunks = 0;
function cloudPushSoon() {
  if (!cloud) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(cloudPush, 1500);
}
async function cloudPush() {
  const json = JSON.stringify(S);
  const n = Math.ceil(json.length / CHUNK);
  try {
    for (let i = 0; i < n; i++) await cs('setItem', `c${i}`, json.slice(i * CHUNK, (i + 1) * CHUNK));
    await cs('setItem', 'cn', String(n));
    if (lastChunks > n) await cs('removeItems', Array.from({ length: lastChunks - n }, (_, i) => `c${n + i}`));
    lastChunks = n;
  } catch (e) { console.warn('cloud push', e); }
}
async function cloudPull() {
  if (!cloud) return false;
  try {
    const n = +(await cs('getItem', 'cn')) || 0;
    lastChunks = n;
    if (!n) return false;
    const parts = await cs('getItems', Array.from({ length: n }, (_, i) => `c${i}`));
    const remote = JSON.parse(Array.from({ length: n }, (_, i) => parts[`c${i}`] || '').join(''));
    if ((remote.updatedAt || 0) <= (S.updatedAt || 0)) return false;
    S = { ...blank(), ...remote };
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
    return true;
  } catch (e) { console.warn('cloud pull', e); return false; }
}

// ---------- helpers ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => isoLocal(new Date());
const exById = (id) => EXERCISES.find((e) => e.id === id);
// 3D-рендеры упражнений из open-exercise-illustrations (CC0), зафиксированы на коммите; кадр 0 — старт, 1 — финиш
const IMG = 'https://cdn.jsdelivr.net/gh/hitmanrepo/open-exercise-illustrations@2786aefa4b36a08faeca8114e0d1eb0af3ef6732/images/';
const img = (ex, frame = 0) => `${IMG}${ex.img}/${frame ? 'end' : 'start'}.webp`;
// фоновый рендер для заполненной плитки бенто
const art = (slug, frame = 'end') => `<img class="t-img" src="${IMG}${slug}/${frame}.webp" alt="" loading="lazy">`;
const e1rm = (w, r) => w * (1 + r / 30);
const fmt = (n) => (Math.round(n * 10) / 10).toString().replace('.', ',');
const daysAgo = (iso) => Math.round((new Date(today() + 'T00:00') - new Date(iso + 'T00:00')) / 864e5);

// ---------- программа ----------
// Отдых ≥ 90 с (Singer 2024), база — 2–3 мин; повторы по цели — см. knowledge.js
const SCHEMES = {
  strength: { main: { sets: 4, reps: [4, 6], rest: 180 }, acc: { sets: 3, reps: [8, 12], rest: 90 } },
  mass:     { main: { sets: 4, reps: [6, 10], rest: 150 }, acc: { sets: 3, reps: [10, 15], rest: 90 } },
  recomp:   { main: { sets: 3, reps: [8, 12], rest: 150 }, acc: { sets: 3, reps: [10, 15], rest: 90 } },
  cut:      { main: { sets: 3, reps: [8, 12], rest: 150 }, acc: { sets: 3, reps: [10, 15], rest: 90 } },
};

// Цикл 6 недель: запас повторов снижается 3 → 2 → 2 → 1 → 1, шестая — разгрузка
const CYCLE_RIR = [3, 2, 2, 1, 1];
function cycleWeek() {
  if (!S.program) return 1;
  return (Math.floor(daysAgo(S.program.createdAt) / 7) % 6) + 1;
}
const isDeload = () => cycleWeek() === 6;
function rirFor(item) {
  if (isDeload()) return '3–4';
  const base = CYCLE_RIR[cycleWeek() - 1];
  const main = item.rest >= 150;
  const r = main ? base + (S.profile.goal === 'strength' ? 1 : 0) : Math.max(0, base - 1);
  return r === 0 ? '0–1' : String(r);
}
function weeklyVolume(program) {
  const vol = {};
  program.days.forEach((d) => d.items.forEach((it) => {
    Object.entries(PATTERN_MUSCLES[exById(it.ex).pattern] || {}).forEach(([m, k]) => (vol[m] = (vol[m] || 0) + it.sets * k));
  }));
  return vol;
}
const MAIN = new Set(['squat', 'hinge', 'hpush', 'incline', 'vpush', 'vpull', 'hpull']);

function buildProgram(p) {
  const split = SPLITS[p.days] || SPLITS[3];
  const cap = Math.min({ beginner: 5, mid: 6, pro: 7 }[p.level], { 45: 5, 60: 6, 75: 7, 90: 7 }[p.minutes]);
  const scheme = SCHEMES[p.goal];
  const used = {};
  const days = split.days.map((d, di) => {
    const items = d.slots.slice(0, cap).map((pat, si) => {
      let pool = EXERCISES.filter((e) => e.pattern === pat);
      if (p.level === 'beginner') pool = [...pool.filter((e) => !e.compound), ...pool.filter((e) => e.compound)];
      const ex = pool[(used[pat] = (used[pat] ?? -1) + 1) % pool.length];
      const sc = MAIN.has(pat) && si < 3 ? scheme.main : scheme.acc;
      return { ex: ex.id, ...sc };
    });
    const finisher = (p.goal === 'cut' || p.goal === 'recomp') ? FINISHERS[di % FINISHERS.length].id : null;
    return { title: d.title, items, finisher };
  });
  const program = { name: split.name, createdAt: today(), days };
  balanceVolume(program, p.level === 'beginner' ? 6 : 10, p.minutes >= 60);
  return program;
}

// Добираем подходы мышцам ниже минимума: +1 подход к упражнениям с прямой нагрузкой (база до 4, изоляция до 5)
function balanceVolume(program, min, allowAdd) {
  const items = program.days.flatMap((d) => d.items);
  for (const m of ['Грудь', 'Спина', 'Плечи', 'Бицепс', 'Трицепс', 'Квадрицепс', 'Задняя бедра', 'Ягодицы']) {
    let guard = 10;
    while ((weeklyVolume(program)[m] || 0) < min && guard--) {
      const it = items.filter((i) => PATTERN_MUSCLES[exById(i.ex).pattern]?.[m] === 1 && i.sets < (i.rest >= 150 ? 4 : 5)).sort((a, b) => a.sets - b.sets)[0];
      if (it) { it.sets++; continue; }
      // прямого упражнения нет (обрезалось по времени) — добавляем изоляцию в самый короткий день
      const iso = { 'Бицепс': 'cable_curl', 'Трицепс': 'pushdown', 'Грудь': 'pec_deck', 'Задняя бедра': 'leg_curl', 'Квадрицепс': 'leg_ext', 'Плечи': 'db_lateral' }[m];
      if (!iso || min < 10 || !allowAdd) break;
      const day = [...program.days].sort((a, b) => a.items.length - b.items.length)[0];
      const sc = { sets: 2, reps: [10, 15], rest: 90 };
      day.items.push({ ex: iso, ...sc }); items.push(day.items.at(-1));
    }
  }
}

// подсказка веса по прошлой тренировке (двойная прогрессия)
function lastSets(exId) {
  for (let i = S.sessions.length - 1; i >= 0; i--) {
    const sets = S.sessions[i].sets[exId];
    if (sets?.length) return sets;
  }
  return null;
}
function suggest(item) {
  const ex = exById(item.ex);
  const last = lastSets(item.ex);
  const [lo, hi] = item.reps;
  if (!last) return { w: '', text: ex.bodyweight ? `Начни со своего веса, ${lo}–${hi} повторов` : `Первый раз — подбери вес под целевой запас повторов` };
  const w = Math.max(...last.map((s) => +s.w || 0));
  const planned = typeof item.sets === 'number' ? item.sets : item.plan; // в активной тренировке sets — массив
  const allTop = last.length >= planned && last.every((s) => +s.r >= hi);
  if (allTop && ex.step) {
    const nw = Math.max(0, w + ex.step);
    return { w: nw, text: ex.step < 0 ? `Ты сделал все повторы — уменьшай противовес до ${fmt(nw)} кг` : `Ты сделал все повторы — ставь ${fmt(nw)} кг` };
  }
  return { w, text: `${fmt(w)} кг — добей до ${hi} повторов во всех подходах` };
}

// ---------- реплики Макана ----------
function greeting() {
  const last = S.sessions.at(-1);
  if (last && daysAgo(last.date) > 5) return { mood: 'serious', text: pick(LINES.missed) };
  if (last && last.date === today()) return { mood: 'hype', text: pick(LINES.rest) };
  const h = new Date().getHours();
  return { mood: 'chill', text: pick(h < 12 ? LINES.morning : h < 18 ? LINES.day : LINES.evening) };
}
const coach = (text, mood = 'chill', size = 44) => `<div class="coach">${avatar(mood, size)}<div class="bubble glass">${esc(text)}</div></div>`;
const head = (title, sub = '') => `<header class="top"><div class="grow">${SUB[tab] ? `<button class="back-btn" data-a="go" data-t="${SUB[tab]}">${icon('chevron', 20)}Профиль</button>` : ''}<h1 class="large">${title}</h1>${sub ? `<p class="date">${sub}</p>` : ''}</div></header>`;
const section = (title, right = '') => `<div class="section"><h2>${title}</h2>${right}</div>`;
const thumb = (ex, cls = 'thumb') => `<img class="${cls}" src="${img(ex)}" alt="" loading="lazy">`;
const finisherName = (id) => FINISHERS.find((f) => f.id === id)?.name || '';

// ---------- навигация ----------
let tab = 'today';
// подстраницы профиля: в таббаре их нет, подсвечивается «Профиль»
const SUB = { food: 'profile', learn: 'profile', me: 'profile', garage: 'profile', style: 'profile' };
// прямая ссылка на раздел: ?tab=food
{ const q = new URLSearchParams(location.search).get('tab'); if (['today', 'program', 'progress', 'profile', ...Object.keys(SUB)].includes(q)) tab = q; }
document.querySelectorAll('#tabs button').forEach((b) => {
  b.insertAdjacentHTML('afterbegin', icon(b.dataset.i));
  b.onclick = () => { tab = b.dataset.tab; haptic(); render(); };
});

function render() {
  // игра появилась позже остальных данных — заводим её при первом показе, засчитав прошлые тренировки
  if (S.profile && !S.game) S.game = initGame(S.sessions);
  if (S.game) migrateGame(S.game);
  document.body.classList.toggle('working', !!S.active || !S.profile);
  document.querySelectorAll('#tabs button').forEach((b) => { const on = b.dataset.tab === (SUB[tab] || tab); b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
  const v = $('#view');
  if (!S.profile) v.innerHTML = viewOnboarding();
  else if (S.active) v.innerHTML = viewWorkout();
  else v.innerHTML = { today: viewToday, program: viewProgram, progress: viewProgress, profile: viewProfile, food: viewFood, learn: viewLearn, me: viewMe, garage: viewGarage, style: viewStyle }[tab]();
  // наверх — только при смене экрана, а не при каждой отметке подхода
  const key = !S.profile ? 'onb' : S.active ? 'work' : tab;
  if (key !== lastView) window.scrollTo(0, 0);
  lastView = key;
  const stage = $('#car3d');
  if (stage) import('./car3d.js').then((m) => m.showCar(stage, S.game.car)).catch(() => stage.classList.add('fail'));
}
let lastView = null;

// ---------- онбординг / профиль ----------
const GOALS = { cut: 'Похудеть', recomp: 'Рельеф', mass: 'Масса', strength: 'Сила' };
const LEVELS = { beginner: 'Новичок', mid: 'Средний', pro: 'Опытный' };
function profileForm(p = {}) {
  const chips = (name, opts, val) => `<div class="chips" role="radiogroup" data-field="${name}">${Object.entries(opts).map(([k, l]) => `<button type="button" role="radio" aria-checked="${String(val) === k}" class="chip ${String(val) === k ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}</div>`;
  return `<form id="pf">
    <div class="group group-pad">
      <label for="pfName">Как тебя звать</label><input id="pfName" name="name" autocomplete="given-name" value="${esc(p.name || tg?.initDataUnsafe?.user?.first_name || '')}" required>
      <label>Пол</label>${chips('sex', { m: 'Мужской', f: 'Женский' }, p.sex || 'm')}
      <div class="row" style="align-items:flex-end">
        <div class="grow"><label for="pfAge">Возраст</label><input id="pfAge" name="age" type="number" inputmode="numeric" value="${p.age || ''}" required></div>
        <div class="grow"><label for="pfH">Рост, см</label><input id="pfH" name="height" type="number" inputmode="numeric" value="${p.height || ''}" required></div>
        <div class="grow"><label for="pfW">Вес, кг</label><input id="pfW" name="weight" type="number" step="0.1" inputmode="decimal" value="${p.weight || ''}" required></div>
      </div>
    </div>
    <div class="group group-pad" style="margin-top:var(--gap)">
      <label>Цель</label>${chips('goal', GOALS, p.goal || 'recomp')}
      <label for="pfT">Целевой вес, кг</label><input id="pfT" name="targetWeight" type="number" step="0.1" inputmode="decimal" placeholder="необязательно" value="${p.targetWeight || ''}">
      <label>Опыт</label>${chips('level', LEVELS, p.level || 'beginner')}
      <label>Тренировок в неделю</label>${chips('days', { 2: '2', 3: '3', 4: '4', 5: '5' }, p.days || 3)}
      <label>Минут на тренировку</label>${chips('minutes', { 45: '45', 60: '60', 75: '75', 90: '90' }, p.minutes || 60)}
    </div>
    <button class="btn full" style="margin-top:18px">${p.name ? 'Сохранить и пересобрать план' : 'Погнали, Макан'}</button></form>`;
}
function readProfile(form) {
  const f = new FormData(form);
  const p = Object.fromEntries(['name', 'age', 'height', 'weight', 'targetWeight'].map((k) => [k, f.get(k)]));
  ['age', 'height', 'weight', 'targetWeight'].forEach((k) => (p[k] = p[k] ? +p[k] : null));
  form.querySelectorAll('.chips').forEach((c) => { const v = c.querySelector('.on')?.dataset.v; p[c.dataset.field] = ['days', 'minutes'].includes(c.dataset.field) ? +v : v; });
  return p;
}
function viewOnboarding() {
  return `<div class="hero">${avatar('hype', 112)}<h1 class="large">Салам, брат</h1><p>Я Макан, твой тренер. Расскажи о себе — соберу программу под тренажёры твоего зала.</p></div>
  ${profileForm()}`;
}
function viewProfile() {
  const p = S.profile;
  const id = tg?.initDataUnsafe?.user?.id;
  const t = targets(); const kcal = (S.food[today()] || []).reduce((a, f) => a + f.kcal, 0);
  const row = (to, ic, title, sub) => `<div class="li tap" data-a="go" data-t="${to}" role="button">${icon(ic, 20)}<span class="grow"><div class="t">${title}</div><div class="s">${sub}</div></span>${icon('chevron')}</div>`;
  const g = S.game, car = CARS.find((c) => c.id === g.car.model);
  const bought = g.owned.filter((k) => STYLE[k.split(':')[0]] && !k.endsWith(':none') && k !== 'chain:silver').length;
  return `${head('Профиль')}
  ${charCard()}
  <div class="group" style="margin-top:var(--gap)">
    ${row('garage', 'car', 'Гараж', `${car.name} · ${g.owned.filter((k) => k.startsWith('car:')).length} из ${CARS.length} машин`)}
    ${row('style', 'chain', 'Стиль', bought ? `Куплено вещей: ${bought}` : 'Цепь, кепка, очки, часы')}
  </div>
  ${section('Ты')}
  <div class="group">
    ${row('me', 'profile', esc(p.name), `${GOALS[p.goal]} · ${p.days} трен. в неделю · ${p.minutes} мин`)}
    ${row('food', 'food', 'Питание', `Сегодня ${kcal} из ${t.kcal} ккал`)}
    ${row('learn', 'learn', 'Знания', `${KNOWLEDGE.length} тем с источниками`)}
  </div>
  ${section('Данные')}
  <div class="group">
    <div class="li"><span class="grow"><div class="t">${cloud ? 'Облако Telegram' : 'Только это устройство'}</div><div class="s">${cloud ? 'Синхронизируется — не пропадёт при смене телефона' : 'Облако доступно, когда приложение открыто из бота'}</div></span></div>
    ${id ? `<div class="li"><span class="grow t">Telegram ID</span><span class="v">${id}</span></div>` : ''}
    <div class="li tap" data-a="export" role="button">${icon('download', 20)}<span class="grow t">Скачать копию</span>${icon('chevron')}</div>
    <div class="li tap" data-a="reset" role="button" style="color:var(--red)">${icon('trash', 20)}<span class="grow t">Сбросить всё</span></div>
  </div>`;
}

// ---------- прокачка ----------
const cash = () => `<span class="cash">${icon('coin', 18)}<span class="num">${S.game.cash.toLocaleString('ru-RU')}</span></span>`;
function charCard() {
  const g = S.game, lv = level(g.xp);
  const worn = Object.entries(g.style).filter(([, v]) => v !== 'none').map(([slot, v]) => `<span class="pill">${icon(slot, 15)}${esc(STYLE[slot].opts.find((o) => o[0] === v)[1])}</span>`).join('');
  return `<div class="tile char-card">
    <div class="row"><div class="ava-frame ${frame(lv.lvl)}">${avatar('chill', 76)}<span class="lvl">${lv.lvl}</span></div>
      <div class="grow"><div class="char-name">${esc(S.profile.name)}</div><div class="mu">${lv.title}</div>${cash()}</div></div>
    <div><div class="row between faint" style="margin-bottom:6px"><span>Уровень ${lv.lvl}</span><span class="num">${lv.into.toLocaleString('ru-RU')} / ${lv.span.toLocaleString('ru-RU')} опыта</span></div><div class="bar"><i style="width:${lv.pct}%"></i></div></div>
    ${worn ? `<div class="meta">${worn}</div>` : ''}
    <p class="faint">Кэш капает за каждый подход: +10, за упражнение целиком +20, за тренировку +50, за рекорд +50, за норму недели +150.${g.back ? ` За прошлые тренировки начислено ${g.back.toLocaleString('ru-RU')}.` : ''}</p>
  </div>`;
}
// кнопка-вариант в магазине: куплено / выбрано / цена / закрыто уровнем
function opt(kind, slot, [v, name, price, lvl = 1], on) {
  const g = S.game, key = `${kind === 'car' ? 'car' : slot}:${v}`, own = g.owned.includes(key), locked = !own && level(g.xp).lvl < lvl;
  const tag = on ? `${icon('check', 15)}Стоит` : own ? 'Есть' : locked ? `${icon('lock', 14)}Ур. ${lvl}` : `${icon('coin', 14)}${price.toLocaleString('ru-RU')}`;
  return `<button class="opt ${on ? 'on' : ''} ${locked ? 'locked' : ''} ${!own && !locked && price > g.cash ? 'poor' : ''}" data-a="buy" data-k="${kind}" data-slot="${slot}" data-v="${v}" ${locked ? 'aria-disabled="true"' : ''}><span class="o-name">${esc(name)}</span><span class="o-tag">${tag}</span></button>`;
}
function viewGarage() {
  const g = S.game, car = CARS.find((c) => c.id === g.car.model);
  return `${head('Гараж')}
  <div class="tile garage-hero"><div class="row between"><div><div class="char-name">${esc(car.name)}</div><div class="mu">${esc(car.note)}</div></div>${cash()}</div>
    <div id="car3d" class="car3d"><img class="car-poster" src="cars/${car.id}.webp" alt="${esc(car.name)}"></div><p class="faint" style="text-align:center">Крути пальцем</p></div>
  <div class="tile fill amber race-tile" style="margin-top:var(--gap)">
    <div class="t-head">${icon('bolt', 18)}Гонка «Трафик»</div>
    <div class="row between"><div><div class="num mid">${Math.max(g.race.best, g.race.best2).toLocaleString('ru-RU')}<small>рекорд</small></div><div class="t-foot">Руль, газ, тормоз и нитро на ${esc(car.name)} · до ${car.drive.top} км/ч. Кэш за гонки: ещё ${raceCashLeft()} сегодня</div></div></div>
    <button class="btn full" data-a="race">${icon('play', 18)}Погнали</button></div>
  ${section('Машины')}
  <div class="group">${CARS.map((c) => { const own = g.owned.includes(`car:${c.id}`), on = c.id === g.car.model, locked = !own && level(g.xp).lvl < c.lvl;
    return `<div class="li tap ${locked ? 'locked' : ''}" data-a="buy" data-k="car" data-slot="model" data-v="${c.id}" role="button"><div class="car-thumb"><img src="cars/${c.id}.webp" alt="" loading="lazy"></div>
      <div class="grow"><div class="t">${esc(c.name)}</div><div class="s">${on ? 'Сейчас твоя' : own ? 'В гараже' : locked ? `Откроется на уровне ${c.lvl}` : esc(c.note)}</div></div>
      <span class="v">${on ? icon('check', 18) : own ? '' : locked ? icon('lock', 18) : `${c.price.toLocaleString('ru-RU')}`}</span></div>`; }).join('')}</div>
  ${Object.entries(MODS).map(([slot, m]) => `${section(m.title)}<div class="opts">${m.opts.map((o) => opt('mod', slot, o, g.car[slot] === o[0])).join('')}</div>`).join('')}
  <p class="faint" style="margin:14px 4px 0">Тюнинг покупается один раз и переезжает на любую машину.</p>
  <p class="faint credit" style="margin:8px 4px 0">3D-модели: серия TOON от <a href="https://sketchfab.com/LePointBAT" target="_blank" rel="noopener">LePointBAT</a>, лицензия <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. ${CARS.map((c) => `<a href="${c.src}" target="_blank" rel="noopener">${esc(c.name)}</a>`).join(', ')}.</p>`;
}
function viewStyle() {
  const g = S.game;
  return `${head('Стиль')}
  ${charCard()}
  ${Object.entries(STYLE).map(([slot, m]) => `${section(m.title)}<div class="opts">${m.opts.map((o) => opt('style', slot, o, g.style[slot] === o[0])).join('')}</div>`).join('')}`;
}
function buy(kind, slot, v) {
  const g = S.game, cat = kind === 'car' ? CARS.map((c) => [c.id, c.name, c.price, c.lvl]) : (kind === 'mod' ? MODS : STYLE)[slot].opts;
  const [, name, price, lvl = 1] = cat.find((o) => o[0] === v);
  const key = `${kind === 'car' ? 'car' : slot}:${v}`;
  if (!g.owned.includes(key)) {
    if (level(g.xp).lvl < lvl) { notify('error'); return; }
    if (g.cash < price) { notify('error'); modal(`<div class="center">${avatar('serious', 96)}<h2>Не хватает ${(price - g.cash).toLocaleString('ru-RU')} кэша</h2><p class="mu">«${esc(name)}» стоит ${price.toLocaleString('ru-RU')}. Пара тренировок — и заберёшь, брат.</p></div><button class="btn full" data-a="close">Пошёл пахать</button>`); return; }
    g.cash -= price; g.owned.push(key); notify('success');
  } else haptic();
  if (kind === 'car') g.car.model = v; else if (kind === 'mod') g.car[slot] = v; else g.style[slot] = v;
  save(); render();
}
// гонка: кэш за очки (1 за каждые 40), но не больше RACE_CAP в день — главный заработок всё равно в зале
const RACE_CAP = 100;
const raceCashLeft = () => (S.game.race.day === today() ? RACE_CAP - S.game.race.cash : RACE_CAP);
function race() {
  const g = S.game;
  const drive = CARS.find((c) => c.id === g.car.model).drive;
  import('./race.js').then((m) => m.startRace({ car: g.car, drive, best: { one: g.race.best, two: g.race.best2 }, cashLeft: raceCashLeft(),
    onEnd({ score, mode }) {
      const r = g.race, k = mode === 'two' ? 'best2' : 'best'; if (r.day !== today()) Object.assign(r, { day: today(), cash: 0 });
      const earned = Math.min(RACE_CAP - r.cash, Math.floor(score / 40));
      const record = score > r[k]; if (record) r[k] = score;
      r.cash += earned; g.cash += earned; g.xp += earned; save();
      return { earned, best: r[k], record, left: RACE_CAP - r.cash };
    },
    onExit: () => render() })).catch(() => notify('error'));
}
const notify = (t) => { try { tg?.HapticFeedback?.notificationOccurred(t); } catch {} };

function viewMe() {
  return `${head('Обо мне')}${profileForm(S.profile)}`;
}

// ---------- сегодня ----------
function weekStrip() {
  const now = new Date(); const dow = (now.getDay() + 6) % 7;
  const monday = new Date(now); monday.setDate(now.getDate() - dow);
  const names = ['П', 'В', 'С', 'Ч', 'П', 'С', 'В'];
  const done = new Set(S.sessions.map((s) => s.date));
  return `<div class="week">${names.map((n, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); const iso = isoLocal(d);
    return `<i class="${done.has(iso) ? 'done' : ''} ${i === dow ? 'now' : ''}">${n}</i>`; }).join('')}</div>`;
}
function sessionsThisWeek() {
  const dow = (new Date().getDay() + 6) % 7;
  return S.sessions.filter((s) => daysAgo(s.date) <= dow).length;
}
function workoutMinutes(day) { return Math.round(day.items.reduce((a, i) => a + i.sets * (i.rest + 45), 0) / 60 + (day.finisher ? 10 : 0)); }
function viewToday() {
  const g = greeting();
  const day = S.program.days[S.nextDay % S.program.days.length];
  const wk = sessionsThisWeek();
  const date = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  return `<header class="top"><div class="grow"><h1 class="large">Салам, ${esc(S.profile.name)}</h1><p class="date">${date}</p></div></header>
  ${coach(g.text, g.mood)}
  <div class="bento">
    <div class="tile hero-tile span2 fill">
      ${art(exById(day.items[0].ex).img)}
      <div class="row between"><div class="title">${esc(day.title)}</div><span class="pill red">Следующая</span></div>
      <div class="meta"><span class="pill">${icon('program')}${day.items.length} упр.</span><span class="pill">${icon('timer')}~${workoutMinutes(day)} мин</span></div>
      <div class="head-gap"></div>
      <div class="ex-strip">${day.items.slice(1).map((i) => `<img src="${img(exById(i.ex))}" alt="${esc(exById(i.ex).name)}" loading="lazy">`).join('')}</div>
      <button class="btn full" data-a="start">${icon('play')}Начать</button>
    </div>
    <div class="tile fill blue span2 week-tile">${art('jump-rope')}
      <div class="t-head">${icon('target', 18)}Эта неделя</div>
      <div class="num mid">${wk}<small>из ${S.profile.days} тренировок</small></div>
      ${weekStrip()}
    </div>
  </div>`;
}

// ---------- тренировка ----------
function startWorkout(dayIdx = S.nextDay % S.program.days.length) {
  const day = S.program.days[dayIdx];
  const deload = isDeload();
  S.active = { dayIdx, title: day.title, start: Date.now(), deload, items: day.items.map((it) => {
    const sg = suggest(it);
    const n = deload ? Math.ceil(it.sets / 2) : it.sets;
    return { ...it, rir: rirFor(it), sets: Array.from({ length: n }, () => ({ w: sg.w, r: '', ok: false })), plan: n };
  }), finisher: deload ? null : day.finisher, finisherDone: false, rest: null, lastAt: null };
  lastCurX = 0; save(); render();
}
function viewWorkout() {
  const a = S.active;
  const total = a.items.reduce((n, it) => n + it.sets.length, 0);
  const done = a.items.reduce((n, it) => n + it.sets.filter((s) => s.ok).length, 0);
  const cur = nextSet();
  return `<div class="wk-head float"><div class="row between">
      <div class="grow"><div class="t">${esc(a.title)}</div><div class="mu"><span class="num" id="elapsed">${clock(Date.now() - a.start)}</span> · ${done} из ${total} подходов</div></div>
      <span class="cash-pill">${icon('coin', 16)}<span class="num">+${liveEarned(a)}</span></span>
      <button class="btn sm sec" data-a="cancel">Выйти</button></div>
    <div class="bar"><i style="width:${total ? (done / total) * 100 : 0}%"></i></div></div>
  ${a.deload
    ? coach('Разгрузочная неделя, брат. Веса те же, подходов в два раза меньше, 3–4 повтора в запасе. Восстанавливаемся, чтобы потом рвануть.', 'chill')
    : coach(`Неделя ${cycleWeek()} из 6. Разминка: 5 минут кардио, потом разминочные подходы в первом упражнении. Погнали!`, 'hype')}
  ${a.items.map((it, xi) => { const ex = exById(it.ex); const sg = suggest(it);
    const w = +sg.w || +it.sets[0]?.w;
    const allOk = it.sets.length && it.sets.every((s) => s.ok);
    const warm = xi === 0 && w && !ex.bodyweight ? `<div class="cue">Разминка: <span class="num">${[[0.5, 8], [0.7, 4], [0.85, 2]].map(([k, r]) => `${fmt(Math.round(w * k / 2.5) * 2.5)}×${r}`).join(' · ')}</span></div>` : '';
    return `<section class="ex-card ${allOk ? 'done' : ''} ${cur?.x === xi ? 'now' : ''}" id="ex${xi}">
      <div class="ex-top"><img src="${img(ex)}" data-a="photo" data-x="${xi}" alt="Техника: ${esc(ex.name)}">
        <div class="grow"><div class="n">${esc(ex.name)}</div><div class="mu">${esc(ex.eq)}</div></div>
        <button class="icon-btn" data-a="photo" data-x="${xi}" aria-label="Техника">${icon('info')}</button></div>
      <div class="meta"><span class="pill">${it.plan}×${it.reps[0]}–${it.reps[1]}</span><span class="pill">запас ${it.rir ?? rirFor(it)}</span><span class="pill">${icon('timer')}${fmt(Math.round(it.rest / 60 * 2) / 2)} мин</span></div>
      <div class="sug">${icon('progress')}<span>${esc(a.deload ? 'Вес как обычно, просто меньше подходов' : sg.text)}</span></div>
      ${warm}<div class="cue">${esc(ex.cue)}</div>
      <div class="sets"><div class="set head"><span></span><span>${ex.bodyweight ? '+кг' : 'кг'}</span><span>повторы</span><span></span></div>
      ${it.sets.map((s, si) => `<div class="set ${s.ok ? 'ok' : ''} ${cur && cur.x === xi && cur.s === si ? 'cur' : ''}"><span class="i">${si + 1}</span>
        <input type="number" step="0.5" inputmode="decimal" value="${s.w}" data-x="${xi}" data-s="${si}" data-f="w" aria-label="Подход ${si + 1}, вес">
        <input type="number" inputmode="numeric" value="${s.r}" placeholder="${it.reps[1]}" data-x="${xi}" data-s="${si}" data-f="r" aria-label="Подход ${si + 1}, повторы">
        <button class="tick" data-a="tick" data-x="${xi}" data-s="${si}" aria-pressed="${s.ok}" aria-label="Подход ${si + 1} сделан">${icon('check')}</button></div>${s.ok && s.at ? `<div class="set-note">${new Date(s.at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}${s.rest ? ` · отдых ${mmss(s.rest)}` : ''}</div>` : ''}`).join('')}</div>
      <div class="ex-actions"><button class="btn sm sec" data-a="addset" data-x="${xi}">${icon('plus')}Подход</button><button class="btn sm sec" data-a="swap" data-x="${xi}">${icon('swap')}Заменить</button></div></section>`; }).join('')}
  ${a.finisher ? `<section class="ex-card"><div class="row between"><div class="grow"><div class="t-head red" style="display:flex;gap:7px;align-items:center;font-weight:600">${icon('today', 18)}Финишер</div>
    <p style="margin-top:6px">${esc(finisherName(a.finisher))}</p></div>
    <button class="tick" style="${a.finisherDone ? 'background:var(--green);color:#fff' : ''}" data-a="fin" aria-pressed="${a.finisherDone}" aria-label="Финишер сделан">${icon('check')}</button></div></section>` : ''}
  <button class="btn full" data-a="finish" style="margin-top:6px">${icon('check')}Завершить тренировку</button>`;
}

// ---------- живой учёт: часы, отдых, следующий подход ----------
// Состояние отдыха лежит в S.active.rest, поэтому таймер переживает перезапуск приложения
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const clock = (ms) => { const t = Math.floor(ms / 1000), h = Math.floor(t / 3600); return h ? `${h}:${mmss(t % 3600).padStart(5, '0')}` : mmss(t); };
function nextSet() {
  const A = S.active; if (!A) return null;
  for (let x = 0; x < A.items.length; x++) { const s = A.items[x].sets.findIndex((q) => !q.ok); if (s >= 0) return { x, s }; }
  return null;
}
function startRest(sec, total = sec) {
  S.active.rest = { end: Date.now() + sec * 1000, total, notified: false };
  save(); liveTick();
}
function stopRest() { if (S.active) { S.active.rest = null; save(); } liveTick(); }
function liveTick() {
  const el = $('#rest');
  const r = S.active?.rest;
  const e = $('#elapsed'); if (e && S.active) e.textContent = clock(Date.now() - S.active.start);
  if (!r) { el.hidden = true; return; }
  if (!el.dataset.built) {
    el.innerHTML = `<div class="grow"><div class="lbl" id="rLbl"></div><div class="num" id="rNum"></div><div class="bar"><i id="rBar"></i></div><div class="nx" id="rNx"></div></div>
      <div class="rbtns"><button class="btn sm sec" data-a="addrest">+30 с</button><button class="btn sm" data-a="skiprest">Готов</button></div>`;
    el.dataset.built = '1';
  }
  const left = Math.round((r.end - Date.now()) / 1000);
  if (left <= 0 && !r.notified) { r.notified = true; save(); haptic('heavy'); try { tg?.HapticFeedback?.notificationOccurred('success'); } catch {} }
  el.classList.toggle('over', left < 0);
  $('#rLbl').textContent = left >= 0 ? 'Отдых' : 'Пора, брат';
  $('#rNum').textContent = left >= 0 ? mmss(left) : `+${mmss(-left)}`;
  $('#rBar').style.width = `${Math.min(100, (1 - Math.max(0, left) / r.total) * 100)}%`;
  const nx = nextSet();
  if (nx) { const it = S.active.items[nx.x]; const w = it.sets[nx.s].w; $('#rNx').textContent = `Дальше: ${exById(it.ex).name}, подход ${nx.s + 1}${w ? ` · ${fmt(+w)} кг` : ''}`; }
  else $('#rNx').textContent = 'Все подходы сделаны — завершай тренировку';
  el.hidden = false;
}
setInterval(liveTick, 1000);
// когда упражнение закончено — плавно подводим к следующему
let lastCurX = null;
function focusCurrent() {
  const nx = nextSet(); if (!nx) return;
  if (lastCurX !== null && nx.x !== lastCurX) document.getElementById(`ex${nx.x}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  lastCurX = nx.x;
}

function finishWorkout() {
  const a = S.active;
  const sets = {}; const prs = [];
  a.items.forEach((it) => {
    const done = it.sets.filter((s) => s.ok && +s.r > 0).map((s) => ({ w: +s.w || 0, r: +s.r }));
    if (!done.length) return;
    const prev = S.sessions.flatMap((x) => x.sets[it.ex] || []);
    const best = Math.max(0, ...prev.map((s) => e1rm(s.w, s.r)));
    const now = Math.max(...done.map((s) => e1rm(s.w, s.r)));
    if (prev.length && now > best && !exById(it.ex).bodyweight && exById(it.ex).step > 0) prs.push(exById(it.ex).name);
    sets[it.ex] = done;
  });
  const doneSets = a.items.flatMap((it) => it.sets.filter((s) => s.ok && +s.r > 0));
  const vol = Math.round(doneSets.reduce((t, s) => t + (+s.w || 0) * +s.r, 0));
  const rests = doneSets.map((s) => s.rest).filter((x) => x > 0);
  const restAvg = rests.length ? Math.round(rests.reduce((t, x) => t + x, 0) / rests.length) : 0;
  if (!Object.keys(sets).length) { modal(`<div class="center">${avatar('serious', 96)}<h2>Брат, ты ни одного подхода не отметил</h2><p class="mu">Жми галочку после каждого подхода. Выйти без сохранения — кнопка «Выйти» сверху.</p></div><button class="btn full" data-a="close">Понял</button>`); return; }
  S.sessions.push({ date: today(), dayIdx: a.dayIdx, title: a.title, sets, min: Math.round((Date.now() - a.start) / 6e4), vol, restAvg, finisher: a.finisherDone });
  const g = S.game, lvlBefore = level(g.xp).lvl;
  const rw = reward(a, prs.length, sessionsThisWeek() === S.profile.days, S.sessions.filter((x) => x.date === today()).length === 1);
  g.cash += rw.total; g.xp += rw.total; S.sessions.at(-1).cash = rw.total;
  const lv = level(g.xp);
  S.nextDay = (a.dayIdx + 1) % S.program.days.length;
  S.active = null; save(); liveTick();
  tab = 'today'; render();
  try { tg?.HapticFeedback?.notificationOccurred('success'); } catch {}
  const last = S.sessions.at(-1);
  modal(`<div class="center">${avatar('hype', 112)}<h2>${esc(prs.length ? pick(LINES.pr) : pick(LINES.done))}</h2>
    <div class="bento" style="width:100%;margin-top:6px">
      <div class="tile" style="min-height:0"><div class="t-head">${icon('check', 18)}Подходов</div><div class="num mid">${Object.values(sets).flat().length}</div></div>
      <div class="tile" style="min-height:0"><div class="t-head">${icon('timer', 18)}Время</div><div class="num mid">${last.min}<small>мин</small></div></div>
      <div class="tile" style="min-height:0"><div class="t-head">${icon('scale', 18)}Тоннаж</div><div class="num mid">${vol.toLocaleString('ru-RU')}<small>кг</small></div></div>
      <div class="tile" style="min-height:0"><div class="t-head">${icon('moon', 18)}Средний отдых</div><div class="num mid">${restAvg ? mmss(restAvg) : '—'}</div></div>
      ${prs.length ? `<div class="tile span2" style="min-height:0;text-align:left"><div class="t-head amber">${icon('trophy', 18)}Рекорд</div><div>${prs.map(esc).join(', ')}</div></div>` : ''}
      <div class="tile span2" style="min-height:0;text-align:left"><div class="row between"><div class="t-head amber">${icon('coin', 18)}Заработано</div><span class="num cash-big">+${rw.total}</span></div>
        <div class="earn">${rw.lines.map(([t, n, v]) => `<div class="row between"><span>${t}${n > 1 ? ` × ${n}` : ''}</span><span class="num">+${v}</span></div>`).join('')}</div>
        ${lv.lvl > lvlBefore ? `<div class="lvl-up">${icon('bolt', 18)}Новый уровень ${lv.lvl} — «${lv.title}»</div>` : ''}</div>
    </div></div><button class="btn full" data-a="close">Красава</button>`);
}

// ---------- программа ----------
function viewProgram() {
  const pr = S.program;
  const wk = cycleWeek();
  const vol = weeklyVolume(pr);
  const volRows = ['Грудь', 'Спина', 'Плечи', 'Бицепс', 'Трицепс', 'Квадрицепс', 'Задняя бедра', 'Ягодицы', 'Пресс'].map((m) => {
    const v = vol[m] || 0; const cls = v >= 10 && v <= 20 ? 'ok' : v > 20 ? '' : 'low';
    return `<div class="li"><div class="grow"><div class="row between"><span class="t">${m}</span><span class="v">${fmt(v)}</span></div><div class="bar ${cls}"><i style="width:${Math.min(100, (v / 20) * 100)}%"></i></div></div></div>`;
  }).join('');
  return `${head('План', `${esc(pr.name)} · ${GOALS[S.profile.goal]} · с ${pr.createdAt.split('-').reverse().join('.')}`)}
  <div class="bento">
    <div class="tile span2" style="min-height:0">
      <div class="row between"><div class="t-head ${wk === 6 ? 'blue' : 'red'}">${icon('target', 18)}${wk === 6 ? 'Разгрузочная неделя' : `Неделя ${wk} из 6`}</div><span class="pill">${wk === 6 ? 'запас 3–4' : `запас ${CYCLE_RIR[wk - 1]}`}</span></div>
      <div><div class="cycle">${[1, 2, 3, 4, 5, 6].map((n) => `<i class="${n === 6 ? 'deload' : ''} ${n < wk ? 'past' : n === wk ? 'now' : ''}"></i>`).join('')}</div>
      <div class="cycle-labels"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>разгр.</span></div></div>
      <p class="mu">С каждой неделей подходы ближе к отказу, шестая — лёгкая. <a data-a="learn" data-id="failure">Почему так</a></p>
    </div>
  </div>
  ${pr.days.map((d, di) => `${section(esc(d.title), di === S.nextDay % pr.days.length ? '<span class="pill red">Следующая</span>' : '')}
    <div class="group">${d.items.map((it) => { const ex = exById(it.ex); return `<div class="li tap" data-a="photoex" data-id="${ex.id}" role="button">${thumb(ex)}
      <div class="grow"><div class="t">${esc(ex.name)}</div><div class="s">${esc(ex.eq)}</div></div><span class="v">${it.sets}×${it.reps[0]}–${it.reps[1]}</span></div>`; }).join('')}
    ${d.finisher ? `<div class="li"><span class="t-head red">${icon('today', 20)}</span><div class="grow"><div class="t">Финишер</div><div class="s">${esc(finisherName(d.finisher))}</div></div></div>` : ''}</div>`).join('')}
  ${section('Подходов в неделю', `<a data-a="learn" data-id="volume">Норма 10–20</a>`)}
  <div class="group">${volRows}</div>
  ${S.profile.level === 'beginner' ? '<p class="faint" style="margin:10px 4px 0">Новичку хватает 6–10 подходов: прогресс идёт и от меньшего объёма.</p>' : ''}
  <button class="btn full sec" data-a="rebuild" style="margin-top:22px">Пересобрать программу</button>
  <p class="faint" style="margin:10px 4px 0;text-align:center">Меняй программу раз в 6–8 недель — прогресс любит постоянство.</p>`;
}

// ---------- прогресс и цели ----------
function chart(points, unit = '', color = '#ff3b30') {
  if (points.length < 2) return '<p class="empty">Нужно хотя бы 2 записи, чтобы построить график.</p>';
  const W = 320, H = 150, P = 6;
  const ys = points.map((p) => p.y); const min = Math.min(...ys), max = Math.max(...ys), span = max - min || 1;
  const xy = points.map((p, i) => [P + (i / (points.length - 1)) * (W - 2 * P), 18 + (1 - (p.y - min) / span) * (H - 40)]);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const [lx, ly] = xy.at(-1);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="График: от ${fmt(ys[0])} до ${fmt(ys.at(-1))}${unit}">
    <line x1="0" x2="${W}" y1="18" y2="18" stroke="rgba(0,0,0,.08)"/><line x1="0" x2="${W}" y1="${H - 22}" y2="${H - 22}" stroke="rgba(0,0,0,.08)"/>
    <path d="${d} L${xy.at(-1)[0]} ${H - 22} L${xy[0][0]} ${H - 22}Z" fill="${color}" opacity=".12"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${lx}" cy="${ly}" r="4.5" fill="${color}" stroke="#fff" stroke-width="2"/>
    <text x="${W}" y="12" text-anchor="end" fill="#86868b" font-size="11">${fmt(max)}${unit}</text><text x="${W}" y="${H - 6}" text-anchor="end" fill="#86868b" font-size="11">${fmt(min)}${unit}</text></svg>`;
}
let progEx = null;
function viewProgress() {
  const p = S.profile;
  const curW = S.weights.at(-1)?.kg ?? p.weight;
  const doneEx = [...new Set(S.sessions.flatMap((s) => Object.keys(s.sets)))].filter((id) => !exById(id)?.bodyweight);
  progEx = progEx && doneEx.includes(progEx) ? progEx : doneEx[0];
  const exPts = progEx ? S.sessions.filter((s) => s.sets[progEx]).map((s) => ({ y: Math.max(...s.sets[progEx].map((x) => e1rm(x.w, x.r))) })) : [];
  const best = (id) => Math.max(0, ...S.sessions.flatMap((s) => (s.sets[id] || []).map((x) => e1rm(x.w, x.r))));
  const goalRow = (title, cur, start, target, unit, del = '') => {
    const pct = Math.max(0, Math.min(100, target === start ? 100 : ((cur - start) / (target - start)) * 100));
    return `<div class="li"><div class="grow"><div class="row between"><span class="t">${esc(title)}</span><span class="v">${fmt(cur)} / ${fmt(target)} ${unit}</span></div><div class="bar ${pct >= 100 ? 'ok' : ''}"><i style="width:${pct}%"></i></div></div>${del}</div>`;
  };
  const totalSets = S.sessions.reduce((a, s) => a + Object.values(s.sets).flat().length, 0);
  const minutes = S.sessions.reduce((a, s) => a + (s.min || 0), 0);
  return `${head('Прогресс')}
  <div class="bento">
    <div class="tile fill">${art('box-jump')}<div class="t-head red">${icon('today', 18)}Тренировок</div><div class="num big">${S.sessions.length}</div><div class="t-foot">${Math.round(minutes / 60)} ч в зале</div></div>
    <div class="tile fill green">${art('burpees')}<div class="t-head green">${icon('check', 18)}Подходов</div><div class="num big">${totalSets}</div><div class="t-foot">всего отмечено</div></div>
    <div class="tile span2"><div class="row between"><div class="t-head blue">${icon('scale', 18)}Вес тела</div><span class="num" style="font-size:20px">${fmt(curW)} <span class="faint">кг</span></span></div>
      ${p.targetWeight ? `<div><div class="row between faint" style="margin-bottom:6px"><span>Цель ${fmt(p.targetWeight)} кг</span><span>${fmt(Math.abs(p.targetWeight - curW))} кг осталось</span></div><div class="bar blue"><i style="width:${Math.max(0, Math.min(100, p.targetWeight === p.weight ? 100 : ((curW - p.weight) / (p.targetWeight - p.weight)) * 100))}%"></i></div></div>` : ''}
      ${chart(S.weights.map((w) => ({ y: w.kg })), ' кг', '#007aff')}
      <div class="row"><input id="wIn" type="number" step="0.1" inputmode="decimal" placeholder="Вес сегодня, кг" aria-label="Вес сегодня, кг"><button class="btn sec" data-a="weigh" style="height:48px">Записать</button></div></div>
    ${trendTile()}
    <div class="tile span2"><div class="t-head amber">${icon('trophy', 18)}Сила · расчётный максимум</div>
      ${doneEx.length ? `<select id="pEx" aria-label="Упражнение">${doneEx.map((id) => `<option value="${id}" ${id === progEx ? 'selected' : ''}>${esc(exById(id).name)}</option>`).join('')}</select>${chart(exPts, ' кг', '#ff9500')}` : '<p class="empty">Сделай первую тренировку — тут появятся графики.</p>'}</div>
  </div>
  ${section('Цели по силе')}
  <div class="group">
    ${S.goals.map((g, gi) => goalRow(exById(g.ex).name, best(g.ex), g.start, g.target, 'кг', `<button class="icon-btn" data-a="delgoal" data-g="${gi}" aria-label="Удалить цель">${icon('close')}</button>`)).join('')}
    <div class="li"><div class="grow"><select id="gEx" aria-label="Упражнение для цели">${EXERCISES.filter((e) => !e.bodyweight && e.step > 0).map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select>
      <div class="goal-add"><input id="gT" type="number" inputmode="decimal" placeholder="Цель, кг" aria-label="Целевой вес"><button class="icon-btn" data-a="addgoal" aria-label="Добавить цель" style="width:48px;height:48px;background:var(--red)">${icon('plus')}</button></div>
      <div class="s" style="margin-top:8px">Цель по расчётному максимуму на 1 повтор.</div></div></div>
  </div>
  ${section('История')}
  <div class="group">${S.sessions.slice(-10).reverse().map((s) => `<div class="li"><div class="grow"><div class="t">${esc(s.title)}</div><div class="s">${new Date(s.date + 'T00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}${s.min ? ` · ${s.min} мин` : ''}</div></div><span class="v">${Object.values(s.sets).flat().length} подх.</span></div>`).join('') || '<div class="li empty">Пока пусто — первая тренировка появится здесь.</div>'}</div>`;
}

// ---------- питание ----------
function targets() {
  const p = S.profile; const w = S.weights.at(-1)?.kg ?? p.weight;
  const bmr = 10 * w + 6.25 * p.height - 5 * p.age + (p.sex === 'f' ? -161 : 5);
  const tdee = bmr * (1.3 + 0.05 * p.days);
  const kcal = Math.round(tdee * { cut: 0.8, recomp: 0.95, mass: 1.1, strength: 1.05 }[p.goal] / 10) * 10;
  const protein = Math.round(w * (p.goal === 'cut' ? 2.2 : 2));
  const fat = Math.round(w * 0.9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, fat, carbs };
}
// Темп изменения веса: среднее за последние 7 дней vs предыдущие 7 (Helms 2014: на сушке 0,5–1%/нед)
function trendTile() {
  const avg = (from, to) => { const xs = S.weights.filter((w) => { const d = daysAgo(w.date); return d >= from && d < to; }).map((w) => w.kg); return xs.length ? xs.reduce((a, b) => a + b) / xs.length : null; };
  const now = avg(0, 7), prev = avg(7, 14);
  if (now == null || prev == null) return `<div class="tile span2" style="min-height:0"><div class="t-head blue">${icon('progress', 18)}Темп веса</div><p class="mu">Взвешивайся утром натощак хотя бы 3 раза в неделю — через 2 недели здесь появится темп. <a data-a="learn" data-id="${S.profile.goal === 'mass' ? 'bulk' : 'cut'}">Почему это важно</a></p></div>`;
  const pct = ((now - prev) / prev) * 100;
  const goal = S.profile.goal;
  let verdict, good;
  if (goal === 'cut') { good = pct <= -0.3 && pct >= -1.1; verdict = pct > -0.3 ? 'Медленно. Убери 100–150 ккал или добавь шагов.' : pct < -1.1 ? 'Слишком быстро — рискуешь мышцами. Добавь 100–200 ккал.' : 'Идеальный темп для сушки.'; }
  else if (goal === 'mass') { good = pct >= 0.05 && pct <= 0.5; verdict = pct < 0.05 ? 'Вес стоит. Добавь 100–200 ккал.' : pct > 0.5 ? 'Набираешь быстро — часть уходит в жир. Убери 100–150 ккал.' : 'Нормальный темп набора.'; }
  else { good = Math.abs(pct) <= 0.3; verdict = good ? 'Вес стабилен — для рекомпозиции то что надо.' : pct < 0 ? 'Вес снижается. Если цель — рельеф, это нормально.' : 'Вес растёт. Проверь калории.'; }
  return `<div class="tile span2" style="min-height:0"><div class="row between"><div class="t-head blue">${icon('progress', 18)}Темп веса</div><span class="pill ${good ? 'green' : ''}"><span class="num">${pct > 0 ? '+' : ''}${fmt(pct)}%</span>&nbsp;в неделю</span></div>
    <p>${verdict}</p><p class="faint">Среднее: ${fmt(prev)} → ${fmt(now)} кг</p></div>`;
}

// ---------- знания ----------
function viewLearn() {
  return `${head('Знания', 'Выжимка из мета-анализов — всё это уже заложено в план')}
  <div class="group">${KNOWLEDGE.map((k) => `<div class="li tap" data-a="learn" data-id="${k.id}" role="button"><div class="grow"><div class="t">${esc(k.title)}</div><div class="s">${esc(k.summary)}</div></div>${icon('chevron')}</div>`).join('')}</div>
  <p class="credit">Иллюстрации упражнений: <a href="https://github.com/hitmanrepo/open-exercise-illustrations" target="_blank" rel="noopener">open-exercise-illustrations</a> (CC0)</p>`;
}
function learnModal(id) {
  const k = KNOWLEDGE.find((x) => x.id === id); if (!k) return;
  modal(`<h2>${esc(k.title)}</h2><p style="margin-top:10px;font-weight:600">${esc(k.summary)}</p>
    <div class="block"><ul class="steps">${k.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
    ${k.app !== '—' ? `<div class="note">${icon('info')}<span>${esc(k.app)}</span></div>` : ''}
    <div class="block"><h3>Источники</h3><ul class="steps src">${k.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></div>`);
}

function viewFood() {
  const t = targets(); const log = S.food[today()] || [];
  const kcal = log.reduce((a, f) => a + f.kcal, 0), prot = log.reduce((a, f) => a + f.p, 0);
  const water = S.water[today()] || 0;
  const h = new Date().getHours();
  const low = log.length && h >= 15 && prot < t.protein * 0.5;
  const line = low ? LINES.food_low_protein[0] : log.length ? LINES.food_ok[0] : 'Записывай всё, что ешь, брат. Без учёта — это гадание.';
  const left = t.kcal - kcal;
  return `${head('Питание')}
  ${coach(line, low ? 'serious' : 'chill')}
  <div class="bento">
    <div class="tile span2">
      <div class="row between"><div class="t-head amber">${icon('food', 18)}Калории</div><span class="faint">${left >= 0 ? `осталось ${left}` : `перебор ${-left}`}</span></div>
      <div class="num big">${kcal}<small>из ${t.kcal} ккал</small></div>
      <div class="bar low"><i style="width:${Math.min(100, (kcal / t.kcal) * 100)}%"></i></div>
      <div class="row between faint"><span>Жиры ~${t.fat} г</span><span>Углеводы ~${t.carbs} г</span></div>
    </div>
    <div class="tile fill green">${art('biceps-curl')}<div class="t-head green">${icon('target', 18)}Белок</div><div class="num mid">${prot}<small>/ ${t.protein} г</small></div><div class="bar ok" style="margin-top:auto"><i style="width:${Math.min(100, (prot / t.protein) * 100)}%"></i></div></div>
    <div class="tile fill blue">${art('jumping-jacks')}<div class="t-head blue">${icon('drop', 18)}Вода</div><div class="num mid">${fmt(water * 0.25)}<small>л</small></div>
      <div class="row" style="margin-top:auto"><button class="icon-btn" data-a="water" data-d="-1" aria-label="Убрать стакан">${icon('minus')}</button><button class="btn sm sec grow" data-a="water" data-d="1">${icon('plus')}Стакан</button></div></div>
  </div>
  ${section('Быстро добавить')}
  <div class="food-chips">${FOODS.map((f, i) => `<button data-a="food" data-i="${i}">${esc(f.name)} <span class="k">${f.kcal}</span></button>`).join('')}</div>
  <div class="group group-pad" style="margin-top:var(--gap)">
    <label for="fN">Своё блюдо</label><input id="fN" placeholder="Название">
    <div class="row" style="margin-top:8px"><input id="fK" type="number" inputmode="numeric" placeholder="ккал" aria-label="Калории"><input id="fP" type="number" inputmode="numeric" placeholder="белок, г" aria-label="Белок"><button class="icon-btn" data-a="foodc" aria-label="Добавить блюдо" style="width:48px;height:48px;background:var(--red)">${icon('plus')}</button></div>
  </div>
  ${section('Сегодня')}
  <div class="group">${log.map((f, i) => `<div class="li"><div class="grow"><div class="t">${esc(f.name)}</div><div class="s"><span class="num">${f.kcal}</span> ккал · <span class="num">${f.p}</span> г белка</div></div><button class="icon-btn" data-a="delfood" data-i="${i}" aria-label="Удалить">${icon('close')}</button></div>`).join('') || '<div class="li empty">Ещё ничего не записано — нажми на блюдо выше.</div>'}</div>`;
}

// ---------- лист ----------
function modal(html) {
  const m = $('#modal');
  m.innerHTML = `<div class="sheet float" role="dialog" aria-modal="true"><div class="grabber"></div><button class="icon-btn sheet-x" data-a="close" aria-label="Закрыть">${icon('close')}</button>${html}</div>`;
  m.hidden = false;
}
// лист закрывается свайпом вниз — за ручку или когда он прокручен до верха
{
  let y0 = null, dy = 0, sh = null;
  document.addEventListener('touchstart', (e) => { sh = e.target.closest('#modal .sheet'); if (!sh || sh.scrollTop > 0) { sh = null; return; } y0 = e.touches[0].clientY; dy = 0; sh.classList.add('drag'); sh.classList.remove('back'); }, { passive: true });
  document.addEventListener('touchmove', (e) => { if (!sh) return; dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; }, { passive: true });
  document.addEventListener('touchend', () => { if (!sh) return; sh.classList.remove('drag'); sh.classList.add('back');
    if (dy > 110) { $('#modal').hidden = true; } sh.style.transform = ''; sh = null; });
}
function exModal(ex) {
  const t = TECH[ex.id] || { m: [], s: [], how: [], err: [] };
  const alts = EXERCISES.filter((e) => e.pattern === ex.pattern && e.id !== ex.id).map((e) => e.name);
  modal(`<h2>${esc(ex.name)}</h2><p class="mu" style="margin:4px 0 14px">${esc(ex.eq)}</p>
    <div class="anim"><img src="${img(ex, 0)}" alt="Начало движения"><img src="${img(ex, 1)}" alt="Конец движения"></div>
    <div class="meta">${t.m.map((m) => `<span class="pill red">${esc(m)}</span>`).join('')}${t.s.map((m) => `<span class="pill">${esc(m)}</span>`).join('')}</div>
    <div class="block"><h3>Как делать</h3><ol class="steps">${t.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
    <div class="block"><h3>Частые ошибки</h3><ul class="steps">${t.err.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    ${alts.length ? `<div class="block"><h3>Чем заменить</h3><p class="mu">${esc(alts.join(' · '))}</p></div>` : ''}`);
}

// ---------- события ----------
document.addEventListener('click', (e) => {
  const chip = e.target.closest('#pf .chip');
  if (chip) { chip.parentElement.querySelectorAll('.chip').forEach((c) => { c.classList.toggle('on', c === chip); c.setAttribute('aria-checked', c === chip); }); haptic(); return; }
  const el = e.target.closest('[data-a]'); if (!el) { if (e.target.id === 'modal') $('#modal').hidden = true; return; }
  const { a, x, s, i, d, g, id } = el.dataset;
  const A = S.active;
  switch (a) {
    case 'start': startWorkout(); break;
    case 'cancel': if (confirm('Выйти без сохранения?')) { S.active = null; save(); liveTick(); render(); } break;
    case 'tick': {
      const set = A.items[x].sets[s];
      if (!set.ok && !set.r) set.r = A.items[x].reps[1];
      set.ok = !set.ok; haptic('medium');
      if (set.ok) {
        // время подхода и фактический отдых с прошлого отмеченного подхода
        set.at = Date.now();
        // вес переносим на следующие пустые подходы этого упражнения
        A.items[x].sets.forEach((q, qi) => { if (qi > +s && !q.ok && q.w === '') q.w = set.w; });
        set.rest = A.lastAt ? Math.round((set.at - A.lastAt) / 1000) : null;
        A.lastAt = set.at;
        if (nextSet()) startRest(A.items[x].rest); else stopRest();
      } else { set.at = null; set.rest = null; }
      save(); render(); focusCurrent(); break;
    }
    case 'addset': { const st = A.items[x].sets; st.push({ w: st.at(-1)?.w ?? '', r: '', ok: false }); save(); render(); break; }
    case 'swap': {
      const it = A.items[x]; const cur = exById(it.ex);
      const alts = EXERCISES.filter((e2) => e2.pattern === cur.pattern && e2.id !== cur.id);
      modal(`<h2>Чем заменить?</h2><p class="mu" style="margin:4px 0 14px">Тренажёр занят — не беда.</p><div class="group">${alts.map((e2) => `<div class="li tap" data-a="doswap" data-x="${x}" data-id="${e2.id}" role="button"><img class="thumb" src="${img(e2)}" alt=""><div class="grow"><div class="t">${esc(e2.name)}</div><div class="s">${esc(e2.eq)}</div></div>${icon('chevron')}</div>`).join('')}</div>`);
      break;
    }
    case 'doswap': { const it = A.items[x]; it.ex = id; const sg = suggest(it); it.sets.forEach((st) => { if (!st.ok) st.w = sg.w; }); save(); $('#modal').hidden = true; render(); break; }
    case 'fin': A.finisherDone = !A.finisherDone; save(); render(); break;
    case 'finish': finishWorkout(); break;
    case 'skiprest': stopRest(); break;
    case 'photo': exModal(exById(A.items[x].ex)); break;
    case 'photoex': exModal(exById(id)); break;
    case 'close': $('#modal').hidden = true; break;
    case 'go': tab = el.dataset.t; haptic(); render(); break;
    case 'addrest': { const r = A?.rest; if (r) { r.end = Math.max(r.end, Date.now()) + 30000; r.total += 30; r.notified = false; save(); liveTick(); } break; }
    case 'learn': learnModal(id); break;
    case 'race': race(); break;
    case 'buy': buy(el.dataset.k, el.dataset.slot, el.dataset.v); break;
    case 'weigh': { const v = parseFloat($('#wIn').value.replace(',', '.')); if (v > 0) { S.weights = S.weights.filter((w) => w.date !== today()); S.weights.push({ date: today(), kg: v }); save(); haptic(); render(); } break; }
    case 'rebuild': if (confirm('Собрать программу заново? История тренировок сохранится.')) { S.program = buildProgram(S.profile); S.nextDay = 0; save(); render(); } break;
    case 'addgoal': { const ex = $('#gEx').value, t = +$('#gT').value; if (t > 0) { const cur = Math.max(0, ...S.sessions.flatMap((ss) => (ss.sets[ex] || []).map((q) => e1rm(q.w, q.r)))); S.goals.push({ ex, target: t, start: Math.round(cur) }); save(); render(); } break; }
    case 'delgoal': S.goals.splice(+g, 1); save(); render(); break;
    case 'food': (S.food[today()] ||= []).push({ ...FOODS[i] }); save(); haptic(); render(); break;
    case 'foodc': { const n = $('#fN').value.trim(), k = +$('#fK').value, p = +$('#fP').value || 0; if (n && k) { (S.food[today()] ||= []).push({ name: n, kcal: k, p }); save(); render(); } break; }
    case 'delfood': S.food[today()].splice(+i, 1); save(); render(); break;
    case 'water': S.water[today()] = Math.max(0, (S.water[today()] || 0) + +d); save(); haptic(); render(); break;
    case 'export': {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = url; l.download = `makan-${today()}.json`; l.click(); URL.revokeObjectURL(url); break;
    }
    case 'reset': if (confirm('Удалить все данные? Это нельзя отменить.')) { S = blank(); save(); render(); } break;
  }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.f && S.active) { S.active.items[t.dataset.x].sets[t.dataset.s][t.dataset.f] = t.value; save(); }
});
document.addEventListener('change', (e) => { if (e.target.id === 'pEx') { progEx = e.target.value; render(); } });
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'pf') return;
  e.preventDefault();
  const first = !S.profile;
  S.profile = readProfile(e.target);
  if (first && S.profile.weight) S.weights.push({ date: today(), kg: S.profile.weight });
  S.program = buildProgram(S.profile); S.nextDay = 0;
  save(); tab = first ? 'today' : 'program'; haptic('medium'); render();
});

// Доступ только владельцу. Это защита интерфейса, а не данных: данные и так лежат
// в облаке Telegram у каждого аккаунта отдельно, чужой человек увидит только пустое приложение.
const uid = tg?.initDataUnsafe?.user?.id;
const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
if (OWNER_ID && uid !== OWNER_ID && !isLocal) {
  document.body.classList.add('working');
  $('#view').innerHTML = `<div class="hero">${avatar('serious', 112)}<h1 class="large">Брат, это личный тренер</h1><p>Это приложение настроено для одного человека.</p></div>`;
} else {
  if (S.profile && !S.program) { S.program = buildProgram(S.profile); save(); }
  render();
  cloudPull().then((changed) => {
    if (changed) render();
    else if (S.profile) cloudPush(); // в облаке пусто или старее — заливаем локальное
  });
}
