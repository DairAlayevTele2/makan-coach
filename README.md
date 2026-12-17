# Тренер Макан

Личный фитнес-тренер в виде Telegram Mini App: программа под тренажёры зала, журнал подходов с двойной прогрессией, 6-недельный цикл с разгрузкой, прогресс, цели, питание и база знаний на основе исследований.

Статический сайт без сборки: `index.html` + ES-модули. Данные хранятся в Telegram CloudStorage (с копией в localStorage).

## Файлы

- `app.js` — экраны, генератор программы, журнал, синхронизация с облаком
- `data.js` — упражнения, сплиты, финишеры, еда, реплики
- `technique.js` — техника и ошибки по упражнениям, мышцы по паттернам
- `knowledge.js` — база знаний с источниками
- `avatar.js`, `avatar-*.webp` — 3D-аватар тренера по эмоциям
- `config.js` — Telegram ID владельца (закрывает доступ остальным)
- `icons.js` — набор SVG-иконок
- `game.js` — геймификация: кэш за подходы, уровни, машины с тюнингом, стиль персонажа
- `car3d.js`, `cars/` — живая 3D-машина в гараже (three.js, грузится только в гараже); `cars/<id>.glb` — модель, `cars/<id>.webp` — превью
- `PRODUCT.md` — описание продукта для дизайн-работ

## Локальный запуск

```bash
python3 -m http.server 8765
```

## Атрибуция

Иллюстрации упражнений — 3D-рендеры из [open-exercise-illustrations](https://github.com/hitmanrepo/open-exercise-illustrations), лицензия CC0. Загружаются с jsDelivr, в репозитории не хранятся.

3D-модели машин — серия TOON от [LePointBAT](https://sketchfab.com/LePointBAT), лицензия [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): [Toyota Corolla AE86](https://sketchfab.com/3d-models/0bd7f0023fda4039acc79d7e342ca15a). Переведены в GLB со сжатием Draco, материалы перекрашиваются в приложении.
