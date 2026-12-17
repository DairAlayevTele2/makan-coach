// Геймификация: кэш за работу в зале, уровень персонажа, гараж и стиль.
// Кэш тратится в магазине, опыт (xp) копится всегда — по нему уровень и открытие дорогих вещей.

// ---------- экономика ----------
export const PAY = { set: 10, exercise: 20, finisher: 30, workout: 50, pr: 50, week: 150 };

// Разбивка награды за тренировку: что и сколько начислено
// бонус за закрытую тренировку — раз в день, чтобы короткие тренировки подряд не фармили кэш
export function reward({ items, finisherDone }, prs = 0, weekHit = false, firstToday = true) {
  const sets = items.reduce((n, it) => n + it.sets.filter((s) => s.ok).length, 0);
  const exercises = items.filter((it) => it.sets.length && it.sets.every((s) => s.ok)).length;
  const lines = [
    ['Подходы', sets, sets * PAY.set],
    ['Упражнения целиком', exercises, exercises * PAY.exercise],
    ['Финишер', finisherDone ? 1 : 0, finisherDone ? PAY.finisher : 0],
    ['Тренировка закрыта', sets && firstToday ? 1 : 0, sets && firstToday ? PAY.workout : 0],
    ['Рекорды', prs, prs * PAY.pr],
    ['Норма недели', weekHit ? 1 : 0, weekHit ? PAY.week : 0],
  ].filter((l) => l[2] > 0);
  return { lines, total: lines.reduce((t, l) => t + l[2], 0) };
}
// то, что уже заработано по ходу тренировки (без бонусов за финиш)
export const liveEarned = (a) => a.items.reduce((t, it) => t + it.sets.filter((s) => s.ok).length * PAY.set + (it.sets.length && it.sets.every((s) => s.ok) ? PAY.exercise : 0), 0) + (a.finisherDone ? PAY.finisher : 0);

// ---------- уровни ----------
// порог уровня n: 500 · n(n−1)/2 → 0, 500, 1500, 3000, 5000, 7500…
const need = (lvl) => (500 * lvl * (lvl - 1)) / 2;
const TITLES = ['Новичок', 'Пришёл не зря', 'Свой в зале', 'Железный', 'Качок района', 'Машина', 'Легенда Алматы', 'Босс зала'];
export function level(xp) {
  let l = 1; while (xp >= need(l + 1)) l++;
  const from = need(l), to = need(l + 1);
  return { lvl: l, title: TITLES[Math.min(l, TITLES.length) - 1], into: xp - from, span: to - from, pct: ((xp - from) / (to - from)) * 100 };
}
// рамка аватара растёт вместе с уровнем
export const frame = (lvl) => (lvl >= 7 ? 'gold' : lvl >= 5 ? 'silver' : lvl >= 3 ? 'bronze' : '');

// ---------- каталог ----------
export const CARS = [
  { id: 'vaz', name: 'Девятка', price: 0, lvl: 1, note: 'С чего все начинали' },
  { id: 'priora', name: 'Приора', price: 2000, lvl: 2, note: 'Уже не стыдно к залу подъехать' },
  { id: 'camry', name: 'Камри 3.5', price: 6000, lvl: 3, note: 'Классика Алматы' },
  { id: 'm5', name: 'BMW M5', price: 15000, lvl: 5, note: 'Для тех, кто не пропускает ноги' },
  { id: 'g63', name: 'Гелик', price: 35000, lvl: 7, note: 'Финальный босс парковки' },
];
// тюнинг покупается один раз и ставится на любую машину
export const MODS = {
  paint: { title: 'Цвет', opts: [['white', 'Белый', 0], ['black', 'Чёрный', 300], ['red', 'Красный', 500], ['blue', 'Синий', 500], ['matte', 'Матовый графит', 1500, 4]] },
  rims: { title: 'Диски', opts: [['stock', 'Штампы', 0], ['chrome', 'Хром', 600], ['forged', 'Кованые чёрные', 1500, 3]] },
  tint: { title: 'Тонировка', opts: [['none', 'Без тонировки', 0], ['tint', 'В круг', 300]] },
  low: { title: 'Посадка', opts: [['stock', 'Заводская', 0], ['low', 'Заниженная', 800, 2]] },
  spoiler: { title: 'Спойлер', opts: [['none', 'Без спойлера', 0], ['wing', 'Спойлер', 700]] },
  neon: { title: 'Подсветка', opts: [['none', 'Без подсветки', 0], ['red', 'Красный неон', 1000, 3], ['blue', 'Синий неон', 1000, 3]] },
};
export const STYLE = {
  chain: { title: 'Цепь', opts: [['silver', 'Серебряная', 0], ['gold', 'Золотая', 800, 2], ['ice', 'С камнями', 4000, 5]] },
  cap: { title: 'Кепка', opts: [['none', 'Без кепки', 0], ['cap', 'Чёрная кепка', 400]] },
  glasses: { title: 'Очки', opts: [['none', 'Без очков', 0], ['shades', 'Тёмные очки', 600]] },
  watch: { title: 'Часы', opts: [['none', 'Без часов', 0], ['watch', 'Часы на руке', 2000, 4]] },
  kicks: { title: 'Кроссовки', opts: [['none', 'Обычные', 0], ['kicks', 'Лимитка', 1200, 3]] },
};

// новое состояние игры; прошлые тренировки засчитываются задним числом
export function initGame(sessions) {
  const back = sessions.reduce((t, s) => t + Object.values(s.sets).flat().length * PAY.set + PAY.workout, 0);
  const owned = ['car:vaz', ...Object.entries({ ...MODS, ...STYLE }).map(([slot, m]) => `${slot}:${m.opts[0][0]}`)];
  return { cash: back, xp: back, back, owned, car: { model: 'vaz', paint: 'white', rims: 'stock', tint: 'none', low: 'stock', spoiler: 'none', neon: 'none' },
    style: { chain: 'silver', cap: 'none', glasses: 'none', watch: 'none', kicks: 'none' } };
}

// ---------- машина: SVG сбоку, морда справа ----------
// top — контур крыши от заднего бампера к переднему, win — стёкла, w — центры колёс, r — радиус колеса,
// ly — высота фар, sp — точка на крышке багажника для спойлера
const BODY = {
  vaz: { x: [28, 292], top: 'L28 70 L34 56 L62 50 L108 36 L196 34 L222 52 L280 58 Q292 60 292 72', win: 'M68 51 L110 39 L150 38 L150 52 Z M156 38 L194 37 L214 52 L156 52 Z', w: [82, 236], r: 16, ly: 62, sp: [38, 54] },
  priora: { x: [26, 294], top: 'L26 72 Q28 62 40 60 L84 57 L118 38 Q124 34 134 34 L196 34 Q206 34 214 40 L240 58 L282 62 Q294 64 294 76', win: 'M94 56 L122 40 Q126 37 134 37 L158 37 L158 56 Z M164 37 L194 37 Q202 37 208 42 L226 56 L164 56 Z', w: [80, 240], r: 17, ly: 66, sp: [32, 60] },
  camry: { x: [18, 302], top: 'L18 74 Q20 62 34 60 L80 56 L120 36 Q128 32 140 32 L194 32 Q206 32 216 38 L248 56 L290 60 Q302 62 302 76', win: 'M92 55 L124 39 Q130 35 140 35 L164 35 L164 55 Z M170 35 L192 35 Q204 35 212 40 L234 55 L170 55 Z', w: [76, 246], r: 18, ly: 66, sp: [24, 60] },
  m5: { x: [16, 304], top: 'L16 76 Q18 64 30 62 L78 58 L124 38 Q132 34 144 34 L190 34 Q204 34 214 40 L250 60 L294 64 Q304 66 304 80', win: 'M96 58 L128 41 Q134 37 144 37 L166 37 L166 58 Z M172 37 L188 37 Q200 37 210 43 L236 58 L172 58 Z', w: [76, 248], r: 18, ly: 70, sp: [22, 62] },
  g63: { x: [26, 296], top: 'L26 50 L30 30 L40 26 L206 26 L214 30 L232 52 L288 56 Q296 57 296 66', win: 'M46 31 L100 31 L100 51 L46 51 Z M106 31 L160 31 L160 51 L106 51 Z M166 31 L204 31 L222 51 L166 51 Z', w: [80, 238], r: 20, ly: 60, sp: [30, 28] },
};
const PAINT = { white: '#e7e7ec', black: '#1d1d23', red: '#d0262b', blue: '#1f5fd1', matte: '#4a4a52' };
let carSeq = 0;
export function carSvg(c) {
  const b = BODY[c.model] || BODY.vaz, id = `car${++carSeq}`;
  const yb = 96, R = b.r + 4, [x0, x1] = b.x, [w1, w2] = b.w;
  const drop = c.low === 'low' ? 4 : 0;
  // низ кузова с вырезами под колёса: идём справа налево
  const body = `M${x0} ${yb} ${b.top} L${x1} ${yb} L${w2 + R} ${yb} A${R} ${R} 0 0 0 ${w2 - R} ${yb} L${w1 + R} ${yb} A${R} ${R} 0 0 0 ${w1 - R} ${yb} Z`;
  const paint = PAINT[c.paint] || PAINT.white;
  const rim = { stock: ['#9a9aa2', 0], chrome: [`url(#${id}r)`, 6], forged: ['#1b1b20', 5] }[c.rims] || ['#9a9aa2', 0];
  const wheel = (x) => { const rr = b.r * 0.62;
    const spokes = rim[1] ? Array.from({ length: rim[1] }, (_, i) => { const a = (i / rim[1]) * Math.PI * 2; return `<path d="M${x} 96 L${(x + Math.cos(a) * rr).toFixed(1)} ${(96 + Math.sin(a) * rr).toFixed(1)}" stroke="${c.rims === 'forged' ? '#3a3a42' : '#fff'}" stroke-width="2.2" stroke-linecap="round"/>`; }).join('') : '';
    return `<g><circle cx="${x}" cy="96" r="${b.r}" fill="#0c0c0f"/><circle cx="${x}" cy="96" r="${b.r - 1.5}" fill="none" stroke="#2a2a30" stroke-width="1.5"/>
      <circle cx="${x}" cy="96" r="${rr}" fill="${rim[0]}"/>${spokes}${c.rims === 'forged' ? `<path d="M${x - rr * 0.9} ${96 - rr * 0.5} a${rr} ${rr} 0 0 1 ${rr * 0.6} ${-rr * 0.6}" stroke="#ff453a" stroke-width="3" fill="none"/>` : ''}<circle cx="${x}" cy="96" r="2.5" fill="#555"/></g>`; };
  const neon = c.neon !== 'none' ? `<ellipse cx="${(x0 + x1) / 2}" cy="112" rx="${(x1 - x0) / 2 - 6}" ry="7" fill="${c.neon === 'red' ? '#ff453a' : '#2f8bff'}" opacity=".85" filter="url(#${id}b)"/>` : '';
  const spoiler = c.spoiler === 'wing' ? `<path d="M${b.sp[0]} ${b.sp[1] + drop} l-3 -9 h30 l2 3 h-26 l2 6 Z" fill="${paint}" stroke="rgba(0,0,0,.35)" stroke-width="1"/>` : '';
  return `<svg class="car" viewBox="0 0 320 124" role="img" aria-label="Машина">
    <defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${c.paint === 'matte' ? 0 : 0.38}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
      <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#9da3ad"/><stop offset="1" stop-color="#e6e9ee"/></linearGradient>
      <filter id="${id}b" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <ellipse cx="${(x0 + x1) / 2}" cy="114" rx="${(x1 - x0) / 2}" ry="5" fill="#000" opacity=".55"/>${neon}
    <g transform="translate(0 ${drop})">${spoiler}
      <path d="${body}" fill="${paint}"/><path d="${body}" fill="url(#${id}g)"/>
      <path d="${b.win}" fill="${c.tint === 'tint' ? '#0b0b10' : '#9fb8d3'}" opacity="${c.tint === 'tint' ? 0.94 : 0.7}"/>
      <rect x="${x1 - 11}" y="${b.ly}" width="10" height="5" rx="2" fill="#fff6cf"/><rect x="${x0 + 1}" y="${b.ly}" width="7" height="5" rx="2" fill="#ff453a"/>
      <path d="M${x0 + 6} ${yb - 14} H${x1 - 6}" stroke="rgba(0,0,0,.18)" stroke-width="1"/></g>
    ${wheel(w1)}${wheel(w2)}</svg>`;
}
