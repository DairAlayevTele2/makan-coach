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
// машины — серия TOON от LePointBAT (Sketchfab, CC BY 4.0), модели в cars/<id>.glb
const SF = 'https://sketchfab.com/3d-models/';
export const CARS = [
  { id: 'ae86', name: 'Toyota AE86', price: 0, lvl: 1, drive: { top: 190, acc: 7, grip: 1 }, note: 'Легенда горных дрифтов', src: SF + '0bd7f0023fda4039acc79d7e342ca15a' },
  { id: 'supra', name: 'Toyota Supra MK4', price: 5000, lvl: 3, drive: { top: 240, acc: 9, grip: 1.05 }, note: 'Два турбо и школьные обои', src: SF + '0efd9e771bcc4b78b4065a46c54acb2a' },
  { id: 'gt3rs', name: 'Porsche 911 GT3 RS', price: 15000, lvl: 5, drive: { top: 280, acc: 11, grip: 1.2 }, note: 'Для тех, кто не пропускает ноги', src: SF + 'ad3cb0c4f4f745ae9f5ff2fee0170d51' },
  { id: 'chiron', name: 'Bugatti Chiron', price: 35000, lvl: 7, drive: { top: 320, acc: 13, grip: 1.1 }, note: 'Финальный босс парковки', src: SF + '93472db8f4384038abb1af857f4956a5' },
]
// тюнинг покупается один раз и ставится на любую машину
export const MODS = {
  paint: { title: 'Цвет', opts: [['white', 'Белый', 0], ['black', 'Чёрный', 300], ['red', 'Красный', 500], ['blue', 'Синий', 500], ['matte', 'Матовый графит', 1500, 4]] },
  rims: { title: 'Диски', opts: [['stock', 'Заводские', 0], ['chrome', 'Хром', 600], ['forged', 'Кованые чёрные', 1500, 3]] },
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
  const owned = ['car:ae86', ...Object.entries({ ...MODS, ...STYLE }).map(([slot, m]) => `${slot}:${m.opts[0][0]}`)];
  return { cash: back, xp: back, back, owned, car: { model: 'ae86', paint: 'white', rims: 'stock', tint: 'none', low: 'stock', spoiler: 'none', neon: 'none' },
    style: { chain: 'silver', cap: 'none', glasses: 'none', watch: 'none', kicks: 'none' } };
}

// первые версии гаража были с другими машинами — купленное переезжает на ровесников из новой линейки
const OLD = { vaz: 'ae86', priora: 'supra', camry: 'supra', m5: 'gt3rs', g63: 'chiron', evo6: 'supra', r34: 'supra' };
export function migrateGame(g) {
  g.race ||= { best: 0, day: '', cash: 0 };
  // с рулём и педалями рекорд считается в очках, а не в метрах — старый рекорд в метрах обнуляем
  if (!('best2' in g.race)) Object.assign(g.race, { best: 0, best2: 0 });
  g.owned = [...new Set(g.owned.map((k) => (k.startsWith('car:') && OLD[k.slice(4)] ? `car:${OLD[k.slice(4)]}` : k)))];
  g.car.model = OLD[g.car.model] || g.car.model;
  return g;
}
