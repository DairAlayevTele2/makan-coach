import { avatar } from './avatar.js';
import { EXERCISES, FINISHERS, SPLITS, FOODS, LINES } from './data.js';
import { TECH, PATTERN_MUSCLES } from './technique.js';
import { KNOWLEDGE } from './knowledge.js';
import { OWNER_ID } from './config.js';

const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); try { tg.setHeaderColor('secondary_bg_color'); } catch {} }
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
// Рисунки упражнений Everkinetic (CC BY-SA 4.0), зафиксированы на коммите; кадр 0 — старт, 1 — пиковое сокращение
const IMG = 'https://cdn.jsdelivr.net/gh/everkinetic/data@446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/svg/';
const img = (ex, frame = 0) => `${IMG}${ex.img}-${frame ? 'tension' : 'relaxation'}.svg`;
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
    return { w: nw, text: ex.step < 0 ? `Ты сделал все повторы — уменьшай противовес до ${fmt(nw)} кг` : `Ты сделал все повторы — ставь ${fmt(nw)} кг 💪` };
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
const coach = (text, mood = 'chill', size = 64) => `<div class="coach">${avatar(mood, size)}<div class="bubble">${esc(text)}</div></div>`;

// ---------- навигация ----------
let tab = 'today';
document.querySelectorAll('#tabs button').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; haptic(); render(); }));

function render() {
  document.body.classList.toggle('working', !!S.active || !S.profile);
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  const v = $('#view');
  if (!S.profile) v.innerHTML = viewOnboarding();
  else if (S.active) v.innerHTML = viewWorkout();
  else v.innerHTML = { today: viewToday, program: viewProgram, progress: viewProgress, food: viewFood, learn: viewLearn, profile: viewProfile }[tab]();
  // наверх — только при смене экрана, а не при каждой отметке подхода
  const key = !S.profile ? 'onb' : S.active ? 'work' : tab;
  if (key !== lastView) window.scrollTo(0, 0);
  lastView = key;
}
let lastView = null;

// ---------- онбординг / профиль ----------
const GOALS = { cut: 'Похудеть', recomp: 'Рельеф', mass: 'Масса', strength: 'Сила' };
const LEVELS = { beginner: 'Новичок', mid: 'Средний', pro: 'Опытный' };
function profileForm(p = {}) {
  const chips = (name, opts, val) => `<div class="chips" data-field="${name}">${Object.entries(opts).map(([k, l]) => `<button type="button" class="chip ${String(val) === k ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}</div>`;
  return `<form id="pf">
    <label>Как тебя звать</label><input name="name" value="${esc(p.name || tg?.initDataUnsafe?.user?.first_name || '')}" required>
    <div class="row"><div class="grow"><label>Пол</label>${chips('sex', { m: 'М', f: 'Ж' }, p.sex || 'm')}</div>
    <div class="grow"><label>Возраст</label><input name="age" type="number" inputmode="numeric" value="${p.age || ''}" required></div></div>
    <div class="row"><div class="grow"><label>Рост, см</label><input name="height" type="number" inputmode="numeric" value="${p.height || ''}" required></div>
    <div class="grow"><label>Вес, кг</label><input name="weight" type="number" step="0.1" inputmode="decimal" value="${p.weight || ''}" required></div></div>
    <label>Цель</label>${chips('goal', GOALS, p.goal || 'recomp')}
    <label>Целевой вес, кг</label><input name="targetWeight" type="number" step="0.1" inputmode="decimal" value="${p.targetWeight || ''}">
    <label>Опыт</label>${chips('level', LEVELS, p.level || 'beginner')}
    <label>Тренировок в неделю</label>${chips('days', { 2: '2', 3: '3', 4: '4', 5: '5' }, p.days || 3)}
    <label>Время на тренировку, мин</label>${chips('minutes', { 45: '45', 60: '60', 75: '75', 90: '90' }, p.minutes || 60)}
    <br><button class="full">${p.name ? 'Сохранить и пересобрать программу' : 'Погнали, Макан!'}</button></form>`;
}
function readProfile(form) {
  const f = new FormData(form);
  const p = Object.fromEntries(['name', 'age', 'height', 'weight', 'targetWeight'].map((k) => [k, f.get(k)]));
  ['age', 'height', 'weight', 'targetWeight'].forEach((k) => (p[k] = p[k] ? +p[k] : null));
  form.querySelectorAll('.chips').forEach((c) => { const v = c.querySelector('.on')?.dataset.v; p[c.dataset.field] = ['days', 'minutes'].includes(c.dataset.field) ? +v : v; });
  return p;
}
function viewOnboarding() {
  return `<div class="hero">${avatar('hype', 120)}<h1>Салам, брат!</h1><p class="mu">Я Макан, твой тренер. Расскажи о себе — соберу программу под твой зал.</p></div>
  <div class="card">${profileForm()}</div>`;
}
function viewProfile() {
  const p = S.profile;
  return `<h1>Профиль</h1><div class="card">${profileForm(p)}</div>
  <div class="card"><h2>Данные</h2><p class="mu">${cloud ? 'Синхронизируются с облаком Telegram — не пропадут при смене телефона.' : 'Сейчас хранятся только на этом устройстве (облако Telegram доступно, когда приложение открыто из бота).'}</p>
  ${tg?.initDataUnsafe?.user?.id ? `<p class="mu">Твой Telegram ID: <b>${tg.initDataUnsafe.user.id}</b></p>` : ''}
  <div class="row wrap"><button class="ghost small" data-a="export">Скачать копию (JSON)</button><button class="ghost small" data-a="reset">Сбросить всё</button></div></div>`;
}

// ---------- сегодня ----------
function weekStrip() {
  const now = new Date(); const dow = (now.getDay() + 6) % 7;
  const monday = new Date(now); monday.setDate(now.getDate() - dow);
  const names = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const done = new Set(S.sessions.map((s) => s.date));
  return `<div class="week">${names.map((n, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); const iso = isoLocal(d);
    return `<div class="${done.has(iso) ? 'done' : ''} ${i === dow ? 'today' : ''}">${n}</div>`; }).join('')}</div>`;
}
function sessionsThisWeek() {
  const dow = (new Date().getDay() + 6) % 7;
  return S.sessions.filter((s) => daysAgo(s.date) <= dow).length;
}
function viewToday() {
  const g = greeting();
  const day = S.program.days[S.nextDay % S.program.days.length];
  const mins = day.items.reduce((a, i) => a + i.sets * (i.rest + 45), 0) / 60 + (day.finisher ? 10 : 0);
  const wk = sessionsThisWeek();
  return `<h1>Салам, ${esc(S.profile.name)}</h1>
  ${coach(g.text, g.mood)}<br>
  <div class="card"><div class="row between"><h2>Неделя</h2><span class="mu">${wk} из ${S.profile.days}</span></div>${weekStrip()}</div>
  <div class="card"><p class="mu">Следующая тренировка · ~${Math.round(mins)} мин</p><h2>${esc(day.title)}</h2>
    <div class="list">${day.items.map((i) => `<div class="mu">${esc(exById(i.ex).name)} · ${i.sets}×${i.reps[0]}–${i.reps[1]}</div>`).join('')}
    ${day.finisher ? `<div class="mu">🔥 ${esc(FINISHERS.find((f) => f.id === day.finisher).name)}</div>` : ''}</div><br>
    <button class="full" data-a="start">Начать тренировку</button></div>
  <div class="card"><h2>Взвешивание</h2><div class="row"><input id="wIn" type="number" step="0.1" inputmode="decimal" placeholder="${S.weights.at(-1)?.kg ?? S.profile.weight} кг"><button data-a="weigh">Записать</button></div></div>`;
}

// ---------- тренировка ----------
function startWorkout(dayIdx = S.nextDay % S.program.days.length) {
  const day = S.program.days[dayIdx];
  const deload = isDeload();
  S.active = { dayIdx, title: day.title, start: Date.now(), deload, items: day.items.map((it) => {
    const sg = suggest(it);
    const n = deload ? Math.ceil(it.sets / 2) : it.sets;
    return { ...it, rir: rirFor(it), sets: Array.from({ length: n }, () => ({ w: sg.w, r: '', ok: false })), plan: n };
  }), finisher: deload ? null : day.finisher, finisherDone: false };
  save(); render();
}
function viewWorkout() {
  const a = S.active;
  return `<div class="row between"><h1>${esc(a.title)}</h1><button class="ghost small" data-a="cancel">Выйти</button></div>
  ${a.deload
    ? coach('Разгрузочная неделя, брат. Веса те же, подходов в два раза меньше, 3–4 повтора в запасе. Восстанавливаемся, чтобы потом рвануть.', 'chill', 48)
    : coach(`Неделя ${cycleWeek()} из 6. Разминка: 5 минут кардио, потом разминочные подходы в первом упражнении. Погнали!`, 'hype', 48)}<br>
  ${a.items.map((it, xi) => { const ex = exById(it.ex); const sg = suggest(it);
    const w = +sg.w || +it.sets[0]?.w;
    const warm = xi === 0 && w && !ex.bodyweight ? `<div class="tip">🔥 Разминка: ${[[0.5, 8], [0.7, 4], [0.85, 2]].map(([k, r]) => `${fmt(Math.round(w * k / 2.5) * 2.5)}×${r}`).join(', ')}</div>` : '';
    return `<div class="card"><div class="ex"><img src="${img(ex)}" data-a="photo" data-x="${xi}" alt="">
      <div class="grow"><h3>${esc(ex.name)}</h3><div class="mu">${esc(ex.eq)} · ${it.plan}×${it.reps[0]}–${it.reps[1]} · отдых ${fmt(Math.round(it.rest / 60 * 2) / 2)} мин</div>
      <div class="mu">Запас: <b>${it.rir ?? rirFor(it)}</b> повт. до отказа</div>
      <div class="sug">${esc(a.deload ? 'Вес как обычно, просто меньше подходов' : sg.text)}</div></div></div>
      ${warm}<div class="tip">💡 ${esc(ex.cue)} <a data-a="photo" data-x="${xi}">Техника →</a></div>
      <div class="sets"><div class="set mu"><span></span><span class="n">${ex.bodyweight ? '+кг' : 'кг'}</span><span class="n">повторы</span><span></span></div>
      ${it.sets.map((s, si) => `<div class="set ${s.ok ? 'ok' : ''}"><span class="n">${si + 1}</span>
        <input type="number" step="0.5" inputmode="decimal" value="${s.w}" data-x="${xi}" data-s="${si}" data-f="w">
        <input type="number" inputmode="numeric" value="${s.r}" placeholder="${it.reps[1]}" data-x="${xi}" data-s="${si}" data-f="r">
        <button data-a="tick" data-x="${xi}" data-s="${si}">✓</button></div>`).join('')}</div>
      <div class="row" style="margin-top:8px"><button class="ghost small" data-a="addset" data-x="${xi}">+ подход</button><button class="ghost small" data-a="swap" data-x="${xi}">Заменить</button></div></div>`; }).join('')}
  ${a.finisher ? `<div class="card"><h3>🔥 Финишер</h3><p class="mu">${esc(FINISHERS.find((f) => f.id === a.finisher).name)}</p>
    <button class="${a.finisherDone ? '' : 'ghost'} small" data-a="fin">${a.finisherDone ? 'Сделано ✓' : 'Отметить'}</button></div>` : ''}
  <button class="full" data-a="finish">Завершить тренировку</button>`;
}

let restTimer = null;
function startRest(sec) {
  clearInterval(restTimer);
  const el = $('#rest'); const end = Date.now() + sec * 1000;
  const tick = () => {
    const left = Math.round((end - Date.now()) / 1000);
    if (left <= 0) { clearInterval(restTimer); el.hidden = true; haptic('heavy'); try { tg?.HapticFeedback?.notificationOccurred('success'); } catch {} return; }
    el.innerHTML = `<span>Отдых ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</span><button data-a="skiprest">Хватит</button>`;
  };
  el.hidden = false; tick(); restTimer = setInterval(tick, 500);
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
  if (!Object.keys(sets).length) { modal(`${avatar('serious', 96)}<h2>Брат, ты ни одного подхода не отметил</h2><p class="mu">Жми ✓ после каждого подхода. Выйти без сохранения — кнопка «Выйти».</p><button class="full" data-a="close">Понял</button>`); return; }
  S.sessions.push({ date: today(), dayIdx: a.dayIdx, title: a.title, sets, min: Math.round((Date.now() - a.start) / 6e4), finisher: a.finisherDone });
  S.nextDay = (a.dayIdx + 1) % S.program.days.length;
  S.active = null; save(); clearInterval(restTimer); $('#rest').hidden = true;
  tab = 'today'; render();
  try { tg?.HapticFeedback?.notificationOccurred('success'); } catch {}
  modal(`${avatar('hype', 120)}<h2>${esc(prs.length ? pick(LINES.pr) : pick(LINES.done))}</h2>
    ${prs.length ? `<p>🏆 Рекорд: ${prs.map(esc).join(', ')}</p>` : ''}
    <p class="mu">${Object.values(sets).flat().length} подходов · ${S.sessions.at(-1).min} мин</p><button class="full" data-a="close">Красава</button>`);
}

// ---------- программа ----------
function viewProgram() {
  const pr = S.program;
  const wk = cycleWeek();
  const vol = weeklyVolume(pr);
  const volRows = ['Грудь', 'Спина', 'Плечи', 'Бицепс', 'Трицепс', 'Квадрицепс', 'Задняя бедра', 'Ягодицы', 'Пресс'].map((m) => {
    const v = vol[m] || 0; const cls = v >= 10 && v <= 20 ? 'ok' : v > 20 ? '' : 'low';
    return `<div><div class="row between"><span>${m}</span><span class="mu">${fmt(v)} подх.</span></div><div class="bar ${cls}"><i style="width:${Math.min(100, (v / 20) * 100)}%"></i></div></div>`;
  }).join('');
  return `<h1>Программа</h1><p class="mu">${esc(pr.name)} · ${GOALS[S.profile.goal]} · с ${pr.createdAt.split('-').reverse().join('.')}</p>
  <div class="card"><div class="row between"><h2>Неделя цикла: ${wk} из 6</h2><span class="mu">${wk === 6 ? 'разгрузка' : `запас ${CYCLE_RIR[wk - 1]} повт.`}</span></div>
    <div class="cycle">${[1, 2, 3, 4, 5, 6].map((n) => `<i class="${n < wk ? 'past' : n === wk ? 'now' : ''}">${n === 6 ? '🛌' : n}</i>`).join('')}</div>
    <p class="mu" style="margin-top:8px">С каждой неделей подходы становятся ближе к отказу, на 6-й неделе — разгрузка. <a data-a="learn" data-id="failure">Почему так →</a></p></div>
  <div class="card"><h2>Подходов в неделю на мышцу</h2><p class="mu">Зелёным — рабочая зона 10–20. <a data-a="learn" data-id="volume">Подробнее →</a></p><div class="list">${volRows}</div>
    ${S.profile.level === 'beginner' ? '<p class="mu" style="margin-top:8px">Для новичка 6–10 подходов — нормально: прогресс идёт и от меньшего объёма.</p>' : ''}</div>
  ${pr.days.map((d, di) => `<div class="card"><div class="row between"><h2>${esc(d.title)}</h2><button class="ghost small" data-a="startday" data-d="${di}">Начать</button></div>
    <div class="list">${d.items.map((it) => { const ex = exById(it.ex); return `<div class="ex"><img src="${img(ex)}" data-a="photoex" data-id="${ex.id}" alt="">
      <div class="grow"><h3>${esc(ex.name)}</h3><div class="mu">${esc(ex.eq)} · ${it.sets}×${it.reps[0]}–${it.reps[1]}</div></div></div>`; }).join('')}
    ${d.finisher ? `<div class="mu">🔥 ${esc(FINISHERS.find((f) => f.id === d.finisher).name)}</div>` : ''}</div></div>`).join('')}
  <button class="ghost full" data-a="rebuild">Пересобрать программу</button>
  <p class="mu" style="margin-top:12px">Меняй программу раз в 6–8 недель. Чаще — нет смысла: прогресс любит постоянство.</p>`;
}

// ---------- прогресс и цели ----------
function chart(points, unit = '') {
  if (points.length < 2) return '<p class="mu">Нужно хотя бы 2 записи, чтобы построить график.</p>';
  const W = 320, H = 140, P = 22;
  const ys = points.map((p) => p.y); const min = Math.min(...ys), max = Math.max(...ys), span = max - min || 1;
  const xy = points.map((p, i) => [P + (i / (points.length - 1)) * (W - 2 * P), H - P - ((p.y - min) / span) * (H - 2 * P)]);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <path d="${d}" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round"/>
    ${xy.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="var(--ac)"/>`).join('')}
    <text x="${P}" y="14" fill="var(--mu)" font-size="11">${fmt(max)}${unit}</text><text x="${P}" y="${H - 4}" fill="var(--mu)" font-size="11">${fmt(min)}${unit}</text></svg>`;
}
let progEx = null;
function viewProgress() {
  const p = S.profile;
  const curW = S.weights.at(-1)?.kg ?? p.weight;
  const doneEx = [...new Set(S.sessions.flatMap((s) => Object.keys(s.sets)))].filter((id) => !exById(id)?.bodyweight);
  progEx = progEx && doneEx.includes(progEx) ? progEx : doneEx[0];
  const exPts = progEx ? S.sessions.filter((s) => s.sets[progEx]).map((s) => ({ y: Math.max(...s.sets[progEx].map((x) => e1rm(x.w, x.r))) })) : [];
  const best = (id) => Math.max(0, ...S.sessions.flatMap((s) => (s.sets[id] || []).map((x) => e1rm(x.w, x.r))));
  const goalBar = (title, cur, start, target, unit) => {
    const pct = Math.max(0, Math.min(100, target === start ? 100 : ((cur - start) / (target - start)) * 100));
    return `<div><div class="row between"><span>${esc(title)}</span><span class="mu">${fmt(cur)} / ${fmt(target)} ${unit}</span></div><div class="bar ${pct >= 100 ? 'ok' : ''}"><i style="width:${pct}%"></i></div></div>`;
  };
  const totalSets = S.sessions.reduce((a, s) => a + Object.values(s.sets).flat().length, 0);
  return `<h1>Прогресс</h1>
  <div class="stats"><div class="card"><div class="stat">${S.sessions.length}</div><div class="mu">тренировок</div></div>
    <div class="card"><div class="stat">${totalSets}</div><div class="mu">подходов</div></div>
    <div class="card"><div class="stat">${fmt(curW)}</div><div class="mu">кг сейчас</div></div></div><br>
  <div class="card"><h2>Цели</h2><div class="list">
    ${p.targetWeight ? goalBar('Вес тела', curW, p.weight, p.targetWeight, 'кг') : ''}
    ${goalBar('Тренировки на этой неделе', sessionsThisWeek(), 0, p.days, '')}
    ${S.goals.map((g, gi) => `<div class="row"><div class="grow">${goalBar(exById(g.ex).name + ' (1ПМ)', best(g.ex), g.start, g.target, 'кг')}</div><button class="ghost small" data-a="delgoal" data-g="${gi}">✕</button></div>`).join('')}
  </div>
  <label>Новая цель по упражнению</label><div class="row"><select id="gEx">${EXERCISES.filter((e) => !e.bodyweight && e.step > 0).map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select>
  <input id="gT" type="number" inputmode="decimal" placeholder="кг" style="width:80px"><button data-a="addgoal">+</button></div>
  <p class="mu" style="margin-top:6px">1ПМ — расчётный максимум на 1 повтор по твоим подходам.</p></div>
  <div class="card"><h2>Вес тела</h2>${chart(S.weights.map((w) => ({ y: w.kg })), ' кг')}</div>
  <div class="card"><h2>Сила</h2>${doneEx.length ? `<select id="pEx">${doneEx.map((id) => `<option value="${id}" ${id === progEx ? 'selected' : ''}>${esc(exById(id).name)}</option>`).join('')}</select>${chart(exPts, ' кг')}` : '<p class="mu">Сделай первую тренировку — тут появятся графики.</p>'}</div>
  <div class="card"><h2>История</h2><div class="list">${S.sessions.slice(-10).reverse().map((s) => `<div class="row between"><span>${esc(s.title)}</span><span class="mu">${s.date.split('-').reverse().join('.')} · ${Object.values(s.sets).flat().length} подх.</span></div>`).join('') || '<p class="mu">Пока пусто.</p>'}</div></div>`;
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
function trendCard() {
  const avg = (from, to) => { const xs = S.weights.filter((w) => { const d = daysAgo(w.date); return d >= from && d < to; }).map((w) => w.kg); return xs.length ? xs.reduce((a, b) => a + b) / xs.length : null; };
  const now = avg(0, 7), prev = avg(7, 14);
  if (now == null || prev == null) return `<div class="card"><h2>Темп веса</h2><p class="mu">Взвешивайся утром натощак хотя бы 3 раза в неделю — через 2 недели здесь появится темп. <a data-a="learn" data-id="${S.profile.goal === 'mass' ? 'bulk' : 'cut'}">Почему это важно →</a></p></div>`;
  const pct = ((now - prev) / prev) * 100;
  const goal = S.profile.goal;
  let verdict;
  if (goal === 'cut') verdict = pct > -0.3 ? 'Медленно. Убери 100–150 ккал или добавь шагов.' : pct < -1.1 ? 'Слишком быстро — рискуешь мышцами. Добавь 100–200 ккал.' : 'Идеальный темп для сушки 👌';
  else if (goal === 'mass') verdict = pct < 0.05 ? 'Вес стоит. Добавь 100–200 ккал.' : pct > 0.5 ? 'Набираешь быстро — часть уходит в жир. Убери 100–150 ккал.' : 'Нормальный темп набора 👌';
  else verdict = Math.abs(pct) <= 0.3 ? 'Вес стабилен — для рекомпозиции то что надо.' : pct < 0 ? 'Вес снижается. Если цель — рельеф, это нормально.' : 'Вес растёт. Проверь калории.';
  return `<div class="card"><div class="row between"><h2>Темп веса</h2><span class="mu">${pct > 0 ? '+' : ''}${fmt(pct)}% за неделю</span></div><p>${verdict}</p><p class="mu">Среднее: ${fmt(prev)} → ${fmt(now)} кг</p></div>`;
}

// ---------- знания ----------
function viewLearn() {
  return `<h1>База знаний</h1><p class="mu">Выжимка из мета-анализов и позиционных статей. Всё это уже заложено в программу — тут объяснение почему.</p>
  ${KNOWLEDGE.map((k) => `<div class="card art" data-a="learn" data-id="${k.id}"><div class="row"><span class="ico">${k.icon}</span><div class="grow"><h3>${esc(k.title)}</h3><p class="mu" style="margin:4px 0 0">${esc(k.summary)}</p></div></div></div>`).join('')}
  <p class="credit">Иллюстрации упражнений: <a href="https://github.com/everkinetic/data" target="_blank" rel="noopener">Everkinetic</a>, лицензия <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></p>`;
}
function learnModal(id) {
  const k = KNOWLEDGE.find((x) => x.id === id); if (!k) return;
  modal(`<div style="text-align:left"><div class="ico big">${k.icon}</div><h2>${esc(k.title)}</h2><p><b>${esc(k.summary)}</b></p>
    <ul class="steps">${k.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    ${k.app !== '—' ? `<div class="note">📱 ${esc(k.app)}</div>` : ''}
    <h3 style="margin-top:12px">Источники</h3><ul class="steps src">${k.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></div>
    <button class="full" data-a="close">Понял</button>`);
}

function viewFood() {
  const t = targets(); const log = S.food[today()] || [];
  const kcal = log.reduce((a, f) => a + f.kcal, 0), prot = log.reduce((a, f) => a + f.p, 0);
  const water = S.water[today()] || 0;
  const h = new Date().getHours();
  const line = log.length && h >= 15 && prot < t.protein * 0.5 ? LINES.food_low_protein[0] : log.length ? LINES.food_ok[0] : 'Записывай всё, что ешь, брат. Без учёта — это гадание.';
  const bar = (cur, max) => `<div class="bar ${cur >= max * 0.95 && cur <= max * 1.1 ? 'ok' : ''}"><i style="width:${Math.min(100, (cur / max) * 100)}%"></i></div>`;
  return `<h1>Питание</h1>${coach(line, prot < t.protein * 0.5 && log.length ? 'serious' : 'chill', 48)}<br>
  ${trendCard()}
  <div class="card"><div class="row between"><h2>Калории</h2><span class="mu">${kcal} / ${t.kcal}</span></div>${bar(kcal, t.kcal)}
    <div class="row between" style="margin-top:10px"><span>Белок</span><span class="mu">${prot} / ${t.protein} г</span></div>${bar(prot, t.protein)}
    <p class="mu" style="margin-top:10px">Ориентир на день: жиры ~${t.fat} г, углеводы ~${t.carbs} г</p></div>
  <div class="card"><div class="row between"><h2>Вода</h2><span class="mu">${water} × 250 мл</span></div>
    <div class="row"><button class="ghost small" data-a="water" data-d="-1">−</button><div class="grow bar ${water >= 10 ? 'ok' : ''}"><i style="width:${Math.min(100, water * 10)}%"></i></div><button class="small" data-a="water" data-d="1">+ стакан</button></div></div>
  <div class="card"><h2>Быстро добавить</h2><div class="chips">${FOODS.map((f, i) => `<button class="chip" data-a="food" data-i="${i}">${esc(f.name)}</button>`).join('')}</div>
    <label>Своё блюдо</label><div class="row"><input id="fN" placeholder="Название" class="grow"><input id="fK" type="number" inputmode="numeric" placeholder="ккал" style="width:72px"><input id="fP" type="number" inputmode="numeric" placeholder="белок" style="width:72px"></div>
    <button class="ghost full" style="margin-top:8px" data-a="foodc">Добавить</button></div>
  <div class="card"><h2>Сегодня</h2><div class="list">${log.map((f, i) => `<div class="row between"><span class="grow">${esc(f.name)}</span><span class="mu">${f.kcal} ккал · ${f.p} г</span><button class="ghost small" data-a="delfood" data-i="${i}">✕</button></div>`).join('') || '<p class="mu">Ещё ничего не записано.</p>'}</div></div>`;
}

// ---------- модалка ----------
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="sheet">${html}</div>`; m.hidden = false; }
function exModal(ex) {
  const t = TECH[ex.id] || { m: [], s: [], how: [], err: [] };
  const alts = EXERCISES.filter((e) => e.pattern === ex.pattern && e.id !== ex.id).map((e) => e.name);
  modal(`<div class="anim"><img src="${img(ex, 0)}" alt=""><img src="${img(ex, 1)}" alt=""></div>
    <h2 style="margin-top:10px">${esc(ex.name)}</h2><p class="mu">${esc(ex.eq)}</p>
    <div style="text-align:left">
      <p><b>Мышцы:</b> ${esc(t.m.join(', '))}${t.s.length ? `<span class="mu"> + ${esc(t.s.join(', '))}</span>` : ''}</p>
      <h3>Как делать</h3><ol class="steps">${t.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <h3>Частые ошибки</h3><ul class="steps">${t.err.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${alts.length ? `<p class="mu">Замена: ${esc(alts.join(', '))}</p>` : ''}
    </div><button class="full" data-a="close">Ок</button>`);
}

// ---------- события ----------
document.addEventListener('click', (e) => {
  const chip = e.target.closest('#pf .chip');
  if (chip) { chip.parentElement.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === chip)); haptic(); return; }
  const el = e.target.closest('[data-a]'); if (!el) { if (e.target.id === 'modal') $('#modal').hidden = true; return; }
  const { a, x, s, i, d, g, id } = el.dataset;
  const A = S.active;
  switch (a) {
    case 'start': startWorkout(); break;
    case 'startday': startWorkout(+d); break;
    case 'cancel': if (confirm('Выйти без сохранения?')) { S.active = null; save(); clearInterval(restTimer); $('#rest').hidden = true; render(); } break;
    case 'tick': {
      const set = A.items[x].sets[s];
      if (!set.ok && !set.r) set.r = A.items[x].reps[1];
      set.ok = !set.ok; save(); haptic('medium');
      if (set.ok) startRest(A.items[x].rest);
      render(); break;
    }
    case 'addset': { const st = A.items[x].sets; st.push({ w: st.at(-1)?.w ?? '', r: '', ok: false }); save(); render(); break; }
    case 'swap': {
      const it = A.items[x]; const cur = exById(it.ex);
      const alts = EXERCISES.filter((e2) => e2.pattern === cur.pattern && e2.id !== cur.id);
      modal(`<h2>Чем заменить?</h2><p class="mu">Тренажёр занят — не беда.</p><div class="list" style="text-align:left">${alts.map((e2) => `<div class="ex" data-a="doswap" data-x="${x}" data-id="${e2.id}"><img src="${img(e2)}" alt=""><div><h3>${esc(e2.name)}</h3><div class="mu">${esc(e2.eq)}</div></div></div>`).join('')}</div>`);
      break;
    }
    case 'doswap': { const it = A.items[x]; it.ex = id; const sg = suggest(it); it.sets.forEach((st) => { if (!st.ok) st.w = sg.w; }); save(); $('#modal').hidden = true; render(); break; }
    case 'fin': A.finisherDone = !A.finisherDone; save(); render(); break;
    case 'finish': finishWorkout(); break;
    case 'skiprest': clearInterval(restTimer); $('#rest').hidden = true; break;
    case 'photo': exModal(exById(A.items[x].ex)); break;
    case 'photoex': exModal(exById(id)); break;
    case 'close': $('#modal').hidden = true; break;
    case 'learn': learnModal(id); break;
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
  $('#view').innerHTML = `<div class="hero">${avatar('serious', 120)}<h1>Брат, это личный тренер</h1><p class="mu">Это приложение настроено для одного человека.</p></div>`;
} else {
  if (S.profile && !S.program) { S.program = buildProgram(S.profile); save(); }
  render();
  cloudPull().then((changed) => {
    if (changed) render();
    else if (S.profile) cloudPush(); // в облаке пусто или старее — заливаем локальное
  });
}
