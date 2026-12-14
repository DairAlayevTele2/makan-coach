// Упражнения, привязанные к тренажёрам зала (id тренажёров — из gym-library/equipment.json)
// pattern — слот в шаблоне тренировки; step — шаг прибавки веса, кг;
// img — номер рисунка Everkinetic (CC BY-SA 4.0), eq — тренажёр в твоём зале
export const EXERCISES = [
  // присед / ноги
  { id: 'pendulum_squat', name: 'Маятниковый присед', eq: 'Booty Builder', pattern: 'squat', step: 5, img: '0123', cue: 'Спина прижата, колени по носкам, вниз глубоко и подконтрольно.' },
  { id: 'barbell_squat', name: 'Присед со штангой', eq: 'Рама ZIVA', pattern: 'squat', step: 2.5, img: '0122', compound: true, cue: 'Вдох, пресс в замок, садись между пяток, вставай через всю стопу.' },
  { id: 'belt_squat', name: 'Присед с поясом', eq: 'Belt squat', pattern: 'squat', step: 5, img: '0144', cue: 'Корпус вертикально, спина отдыхает — работают только ноги.' },
  { id: 'leg_press', name: 'Жим ногами', eq: 'Жёлтая рычажная линия', pattern: 'squat', step: 10, img: '0127', cue: 'Поясница не отрывается от спинки, колени не выпрямляй до щелчка.' },
  // тяга от бедра
  { id: 'rdl', name: 'Румынская тяга', eq: 'Рама ZIVA / штанга', pattern: 'hinge', step: 2.5, img: '0118', compound: true, cue: 'Таз назад, гриф скользит по бёдрам, спина ровная, тянет заднюю поверхность.' },
  { id: 'hyperext', name: 'Гиперэкстензия 45°', eq: 'Гиперэкстензия', pattern: 'hinge', step: 2.5, img: '0103', cue: 'Округляй верх спины и толкай тазом в валик — так работают ягодицы.' },
  { id: 'ghr', name: 'Glute-ham raise', eq: 'GHD', pattern: 'hinge', step: 0, img: '0103', bodyweight: true, cue: 'Медленно опускайся, тяни себя обратно бицепсом бедра.' },
  // ягодицы / одна нога
  { id: 'hip_thrust', name: 'Ягодичный мост', eq: 'Booty Builder', pattern: 'glute', step: 5, img: '0109', cue: 'Подбородок к груди, наверху пауза 1 сек, рёбра вниз.' },
  { id: 'bulgarian', name: 'Болгарские выпады с гантелями', eq: 'Гантели + скамья', pattern: 'glute', step: 2, img: '0115', cue: 'Шаг пошире — больше ягодиц, корпус чуть вперёд.' },
  { id: 'abduction', name: 'Разведение ног', eq: 'Invictus №13', pattern: 'glute', step: 5, img: '0156', cue: 'Корпус наклони вперёд, в крайней точке пауза.' },
  // изоляция ног
  { id: 'leg_ext', name: 'Разгибание ног', eq: 'Technogym', pattern: 'quad', step: 5, img: '0142', cue: 'Наверху секунда сжатия, вниз медленно — 3 счёта.' },
  { id: 'leg_curl', name: 'Сгибание ног сидя', eq: 'Invictus №17 / Technogym', pattern: 'ham', step: 5, img: '0119', cue: 'Прижми бёдра валиком, корпус чуть вперёд — сильнее растяжение.' },
  // жимы
  { id: 'bench', name: 'Жим штанги лёжа', eq: 'Олимпийская скамья', pattern: 'hpush', step: 2.5, img: '0042', compound: true, cue: 'Лопатки сведены, ноги в пол, гриф на низ груди.' },
  { id: 'pl_chest_press', name: 'Рычажный жим от груди', eq: 'Invictus №32', pattern: 'hpush', step: 5, img: '0066', cue: 'Сиденье так, чтобы рукояти были на уровне середины груди.' },
  { id: 'db_bench', name: 'Жим гантелей лёжа', eq: 'Гантели + скамья', pattern: 'hpush', step: 2, img: '0055', cue: 'Гантели опускай глубоко, локти под 45°.' },
  { id: 'pl_incline', name: 'Рычажный жим на наклонной', eq: 'Invictus №2/3', pattern: 'incline', step: 5, img: '0043', cue: 'Толкай вверх и чуть к себе, не отрывай спину.' },
  { id: 'db_incline', name: 'Жим гантелей на наклонной', eq: 'Гантели + скамья', pattern: 'incline', step: 2, img: '0080', cue: 'Скамья 30°, не выше — иначе работают плечи, а не грудь.' },
  { id: 'pl_shoulder', name: 'Рычажный жим на плечи', eq: 'Invictus', pattern: 'vpush', step: 5, img: '0004', cue: 'Не прогибай поясницу, рёбра вниз.' },
  { id: 'db_shoulder', name: 'Жим гантелей сидя', eq: 'Гантели + скамья', pattern: 'vpush', step: 2, img: '0038', cue: 'Спинка 80°, гантели опускай до уровня ушей.' },
  { id: 'pec_deck', name: 'Бабочка', eq: 'Technogym Selection 900', pattern: 'fly', step: 5, img: '0056', cue: 'Грудь вперёд, руки как обнимаешь бочку, пауза в сведении.' },
  { id: 'cable_fly', name: 'Сведение в кроссовере', eq: 'Кроссовер', pattern: 'fly', step: 2.5, img: '0048', cue: 'Шаг вперёд, лёгкий наклон, сводим снизу вверх.' },
  // тяги
  { id: 'lat_pulldown', name: 'Тяга верхнего блока', eq: 'Technogym Lat Machine', pattern: 'vpull', step: 5, img: '0093', cue: 'Тяни локтями вниз к карманам, не раскачивайся.' },
  { id: 'pl_pulldown', name: 'Рычажная тяга сверху', eq: 'Invictus', pattern: 'vpull', step: 5, img: '0096', cue: 'Можно поочерёдно — так лучше чувствуется каждая сторона.' },
  { id: 'assisted_pullup', name: 'Подтягивания в гравитроне', eq: 'Technogym', pattern: 'vpull', step: -5, img: '0087', cue: 'Прогресс тут — меньше противовес. Цель: подтягиваться без него.' },
  { id: 'low_row', name: 'Горизонтальная тяга', eq: 'Technogym Low Row', pattern: 'hpull', step: 5, img: '0025', cue: 'Грудь вперёд, лопатки сводим в конце, вперёд — растягиваемся.' },
  { id: 'pl_low_row', name: 'Рычажная тяга снизу', eq: 'Invictus', pattern: 'hpull', step: 5, img: '0025', cue: 'Тяни к низу живота, плечи не поднимай.' },
  { id: 'tbar', name: 'Тяга Т-грифа', eq: 'Рычажный Т-гриф', pattern: 'hpull', step: 5, img: '0029', compound: true, cue: 'Наклон 45°, спина ровная, тянем к низу груди.' },
  { id: 'db_row', name: 'Тяга гантели в наклоне', eq: 'Гантели + скамья', pattern: 'hpull', step: 2, img: '0024', cue: 'Локоть вдоль корпуса, тяни к бедру.' },
  // плечи
  { id: 'reverse_fly', name: 'Обратная бабочка', eq: 'Technogym Selection 900', pattern: 'rear', step: 5, img: '0035', cue: 'Разводи руки в стороны, лопатки не сводим — работает задняя дельта.' },
  { id: 'face_pull', name: 'Тяга каната к лицу', eq: 'Блочная стойка IQOL', pattern: 'rear', step: 2.5, img: '0028', cue: 'Тяни ко лбу, разводя концы каната, локти высоко.' },
  { id: 'db_lateral', name: 'Махи гантелями в стороны', eq: 'Гантели', pattern: 'side', step: 1, img: '0018', cue: 'Лёгкий наклон вперёд, локоть ведёт, без рывков.' },
  { id: 'cable_lateral', name: 'Мах на блоке в сторону', eq: 'Блочная стойка IQOL', pattern: 'side', step: 2.5, img: '0017', cue: 'Блок снизу, тянем от бедра до уровня плеча.' },
  // руки
  { id: 'db_curl', name: 'Подъём гантелей на бицепс', eq: 'Гантели', pattern: 'biceps', step: 1, img: '0224', cue: 'Локти прижаты, вниз медленно.' },
  { id: 'cable_curl', name: 'Сгибание рук на блоке', eq: 'Кроссовер', pattern: 'biceps', step: 2.5, img: '0212', cue: 'Постоянное натяжение, без читинга.' },
  { id: 'pushdown', name: 'Разгибание рук на блоке', eq: 'Кроссовер', pattern: 'triceps', step: 2.5, img: '0205', cue: 'Локти к корпусу, внизу дожимай.' },
  { id: 'dips', name: 'Отжимания на брусьях', eq: 'Брусья', pattern: 'triceps', step: 0, img: '0171', bodyweight: true, cue: 'Корпус вертикально — больше трицепс.' },
  // пресс
  { id: 'leg_raise', name: 'Подъём ног в упоре', eq: 'Брусья / power tower', pattern: 'core', step: 0, img: '0287', bodyweight: true, cue: 'Подкручивай таз вверх, не раскачивайся.' },
  { id: 'pallof', name: 'Pallof press', eq: 'Блочная стойка IQOL', pattern: 'core', step: 2.5, img: '0113', cue: 'Не дай блоку развернуть корпус.' },
];

// Финишеры и кардио — в конце тренировки при цели похудеть/рельеф
export const FINISHERS = [
  { id: 'bike_int', name: 'Air Bike: 8 × 20 сек на максимум / 40 сек отдых', eq: 'Assault AirBike', img: null },
  { id: 'row_int', name: 'Гребля: 5 × 250 м, отдых 1 мин', eq: 'Concept2 RowErg', img: null },
  { id: 'sled', name: 'Сани: 6 × 20 м толкание', eq: 'Torque TANK M4', img: null },
  { id: 'skillmill', name: 'Skillmill: 10 × 15 сек спринт / 45 сек шаг', eq: 'Technogym Skillmill', img: null },
  { id: 'ski', name: 'Ski erg: 6 × 30 сек / 30 сек', eq: 'Technogym', img: null },
  { id: 'incline_walk', name: 'Дорожка: 20 мин ходьба, наклон 10–12%', eq: 'Technogym', img: null },
  { id: 'stairs', name: 'Лестница: 15 мин в ровном темпе', eq: 'Степпер', img: null },
];

// Шаблоны сплитов: массив дней, в каждом — слоты-паттерны (в порядке приоритета)
export const SPLITS = {
  2: { name: 'Фулбади ×2', days: [
    { title: 'Фулбади A', slots: ['squat', 'hpush', 'vpull', 'ham', 'side', 'core', 'biceps'] },
    { title: 'Фулбади B', slots: ['hinge', 'incline', 'hpull', 'quad', 'rear', 'triceps', 'glute'] },
  ] },
  3: { name: 'Фулбади ×3', days: [
    { title: 'Фулбади A', slots: ['squat', 'hpush', 'vpull', 'ham', 'side', 'core', 'biceps'] },
    { title: 'Фулбади B', slots: ['hinge', 'incline', 'hpull', 'quad', 'rear', 'triceps', 'glute'] },
    { title: 'Фулбади C', slots: ['glute', 'vpush', 'vpull', 'fly', 'ham', 'core', 'side'] },
  ] },
  4: { name: 'Верх / Низ', days: [
    { title: 'Верх 1', slots: ['hpush', 'vpull', 'incline', 'hpull', 'side', 'triceps', 'biceps'] },
    { title: 'Низ 1', slots: ['squat', 'hinge', 'quad', 'ham', 'glute', 'core'] },
    { title: 'Верх 2', slots: ['vpush', 'hpull', 'fly', 'vpull', 'rear', 'biceps', 'triceps'] },
    { title: 'Низ 2', slots: ['glute', 'squat', 'ham', 'quad', 'hinge', 'core'] },
  ] },
  5: { name: 'Тяни / Толкай / Ноги + Верх / Низ', days: [
    { title: 'Толкай', slots: ['hpush', 'incline', 'vpush', 'fly', 'side', 'triceps'] },
    { title: 'Тяни', slots: ['vpull', 'hpull', 'hpull', 'rear', 'biceps', 'biceps'] },
    { title: 'Ноги', slots: ['squat', 'hinge', 'quad', 'ham', 'glute', 'core'] },
    { title: 'Верх', slots: ['incline', 'vpull', 'hpush', 'hpull', 'side', 'triceps', 'biceps'] },
    { title: 'Низ', slots: ['glute', 'squat', 'ham', 'quad', 'core'] },
  ] },
};

// Еда: примерные значения на обычную порцию
export const FOODS = [
  { name: 'Куриная грудка, 150 г', kcal: 250, p: 46 },
  { name: 'Гречка, 200 г варёной', kcal: 220, p: 8 },
  { name: 'Рис, 200 г варёного', kcal: 260, p: 5 },
  { name: 'Яйца, 3 шт', kcal: 230, p: 19 },
  { name: 'Творог 5%, 200 г', kcal: 240, p: 34 },
  { name: 'Говядина, 150 г', kcal: 330, p: 39 },
  { name: 'Плов, тарелка', kcal: 650, p: 22 },
  { name: 'Лагман, тарелка', kcal: 600, p: 25 },
  { name: 'Бешбармак, тарелка', kcal: 750, p: 40 },
  { name: 'Самса, 1 шт', kcal: 380, p: 12 },
  { name: 'Баурсаки, 5 шт', kcal: 400, p: 7 },
  { name: 'Шашлык, 200 г', kcal: 480, p: 40 },
  { name: 'Протеин, 1 скуп', kcal: 120, p: 24 },
  { name: 'Банан', kcal: 100, p: 1 },
  { name: 'Кефир, 500 мл', kcal: 250, p: 15 },
];

// Реплики Макана — оригинальные, в его уличной манере (без текстов песен)
export const LINES = {
  morning: ['Подъём, брат. Сегодня работаем, без вариантов.', 'Утро — время чемпионов. Завтракай нормально и погнали.'],
  day: ['Чё, готов? Зал сам себя не прокачает.', 'Брат, план есть — осталось сделать.'],
  evening: ['Вечерняя тренька — самая честная. Погнали.', 'День был длинный, но мы своё заберём.'],
  rest: ['Сегодня отдых. Мышцы растут, пока ты спишь, — так что спи, брат.', 'День восстановления: шаги, вода, белок. Не халтурь.'],
  done: ['Вот это я понимаю! Записал, красавчик.', 'Сделал — значит сделал. Уважение, брат.', 'Каждая тренька — кирпич. Строим дальше.'],
  pr: ['РЕКОРД, брат! Вот это движение!', 'Новый максимум. Я же говорил, что сможешь.'],
  missed: ['Брат, ты где пропадал? Возвращаемся — без драмы, просто с лёгкого.', 'Пропустил — бывает. Главное, не пропусти следующую.'],
  food_low_protein: ['Белка мало, брат. Кинь курицу или творог — мышцам нужен стройматериал.'],
  food_ok: ['По питанию ровно. Так держать.'],
};
