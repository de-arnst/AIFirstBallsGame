# AGENTS.md — руководство для AI-агентов

Документ для ассистентов, которые продолжают работу над **AIFirstBallsGame** — браузерной игры в стиле bubble shooter с открытием пользовательской картинки.

## Кратко о проекте

| Параметр | Значение |
|----------|----------|
| Путь | `d:\petProject\AIFirstBallsGame` |
| Стек | Vite 8 + TypeScript 6 + HTML5 Canvas |
| Зависимости (dev) | `vite`, `typescript`, `vitest`. Без React, Phaser и т.п. |
| Язык UI | Русский и английский (`ru` / `en`), переключатель на стартовом экране |
| Точка входа | `src/main.ts` |

Игра: портретный canvas 9:16; в верхней части — сетка цветных шариков поверх загруженной картинки; внизу — стрелок (активный + следующий шарик). Стрельба с предпросмотром траектории и отскоками от стен. Совпадение цвета (3+) → кластер падает вниз за экран. Победа — поле пустое.

## Команды

```bash
cd d:\petProject\AIFirstBallsGame
npm install          # при первом запуске
npm run dev          # dev-сервер (обычно http://localhost:5173)
npm run build        # tsc + production-сборка в dist/
npm run test         # vitest: unit-тесты Grid, Trajectory, geometry
npm run preview      # просмотр production-сборки
```

**Проверка после изменений:** всегда запускать `npm run build` и `npm run test`. TypeScript в режиме `strict` + `noUnusedLocals`, `erasableSyntaxOnly`.

## Структура каталогов

```
src/
├── main.ts                 # Роутинг экранов: Start → Game → Victory
├── config/constants.ts     # Размеры canvas, физика, палитра, IDB-ключи
├── i18n/i18n.ts            # Локализация UI: ru/en, t(), localStorage
├── storage/ImageStore.ts   # IndexedDB: сохранение фоновой картинки
├── screens/
│   ├── StartScreen.ts      # Загрузка/превью картинки, кнопки, переключатель RUS/ENG
│   ├── GameScreen.ts       # Canvas, input, game loop (requestAnimationFrame)
│   └── VictoryScreen.ts    # Экран победы
├── game/
│   ├── Game.ts             # State machine и игровая логика
│   ├── Grid.ts             # Offset hex-сетка, кластеры, snap, висящие группы
│   ├── Grid.test.ts        # Unit-тесты сетки
│   ├── Shooter.ts          # Активный/следующий шарик, swap
│   ├── Trajectory.ts       # Raycast, отражения, preview-путь
│   ├── Trajectory.test.ts  # Unit-тесты траектории
│   ├── FallAnimation.ts    # Падение кластера за нижний край
│   ├── Ball.ts             # Типы и фабрика шариков
│   └── Renderer.ts         # Отрисовка + canvasToLogical / fitCanvasToWindow
├── utils/
│   ├── geometry.ts         # Vec2, ray-circle/segment intersection
│   ├── geometry.test.ts    # Unit-тесты геометрии
│   └── colors.ts           # colorId, палитра, random pick
└── styles/
    ├── global.css
    └── main.css
vitest.config.ts            # Конфигурация vitest
```

**Не существует (и не планировалось отдельными файлами):** `Physics.ts`, `MatchResolver.ts` — их логика в `Game.ts`, `Trajectory.ts`, `Grid.ts`.

## Архитектура

```mermaid
flowchart LR
    main[main.ts] --> Start[StartScreen]
    main --> GameScr[GameScreen]
    main --> Victory[VictoryScreen]
    GameScr --> Game[Game.ts]
    Game --> Grid[Grid.ts]
    Game --> Shooter[Shooter.ts]
    Game --> Trajectory[Trajectory.ts]
    Game --> Fall[FallAnimation.ts]
    GameScr --> Renderer[Renderer.ts]
    Start --> ImageStore[ImageStore.ts]
    Start --> i18n[i18n.ts]
    Victory --> i18n
    Renderer --> i18n
```

### Экраны (`main.ts`)

Простой роутер без фреймворка. Каждый экран — класс с методом `destroy()`. Картинка кэшируется в `cachedImage` между Game и Victory.

### Игровой цикл (`GameScreen.ts`)

- Логический canvas: **450×800** (соотношение **9:16**, портрет), масштабируется CSS (`fitCanvasToWindow`).
- Ввод через **Pointer Events** (`pointermove` — прицел, `pointerup` — выстрел/swap); работает и с мышью, и с touch. Canvas: `touch-action: none`.
- Координаты переводятся через `canvasToLogical()`.
- `update(dt)` → `render()` в `requestAnimationFrame`.
- `destroy()` выставляет флаг `destroyed`, снимает слушатели и **не планирует** следующий кадр (важно при победе, когда `onVictory` вызывается из `update`).

### State machine (`Game.ts`)

Состояния: `aiming` → `shooting` → `falling` (цикл при висящих группах) → `aiming` | `victory`.

| Состояние | Поведение |
|-----------|-----------|
| `aiming` | Приём ввода, preview траектории |
| `shooting` | Шарик летит по сегментам траектории |
| `falling` | Анимация падения кластера или висящей группы (`FallAnimation`) |
| `victory` | Callback `onVictory()` → VictoryScreen |

**Ввод во время анимации игнорируется** (проверка `state !== 'aiming'`).

### Локализация (`src/i18n/i18n.ts`)

- Локали: `'ru'` (по умолчанию) и `'en'`.
- Выбор сохраняется в **localStorage**, ключ `locale` (не IndexedDB).
- API: `getLocale()`, `setLocale(locale)`, `t(key, params?)`, `onLocaleChange(fn)` → unsubscribe.
- Плейсхолдеры в строках: `{count}` и т.п. — подставляются через второй аргумент `t()`.
- При смене локали обновляется `document.documentElement.lang`.
- **StartScreen** — переключатель **RUS / ENG** сверху; подписка на `onLocaleChange` для live-обновления текстов; отписка в `destroy()`.
- **VictoryScreen** и **Renderer.drawHud** — читают `t()` при создании / каждом кадре соответственно.
- Новые UI-строки — добавлять ключ в оба объекта `translations.ru` и `translations.en`; хардкодить текст в экранах не нужно.

## Игровая механика (не менять без явного запроса)

1. **Canvas** — портрет **9:16** (`CANVAS_WIDTH = 450`, `CANVAS_HEIGHT = 800`).
2. **Play area** — верхние 65% (`PLAY_AREA_RATIO = 0.65`).
3. **6 цветов** — `COLOR_PALETTE` в `constants.ts`, индексы `colorId: 0..5`.
4. **Сетка** — offset hex (как Bubble Shooter): чётные/нечётные ряды сдвинуты на `BALL_RADIUS`.
5. **Стрелок** — активный шарик по центру снизу; следующий справа, масштаб `0.7`.
6. **Цвета стрелка** — только из `grid.getUniqueColors()`; если цвет исчез с поля, `Shooter.syncToGrid()` переназначает active/next.
7. **Клик по шарику стрелка** — **swap** active ↔ next.
8. **Клик по полю** — выстрел (не по шарику стрелка).
9. **Траектория** — raycast от стрелка к указателю; отражения от внутренних границ play area (`x = BALL_RADIUS`, `x = W - BALL_RADIUS`, `y = BALL_RADIUS`); боковые стены продлены вниз до стрелка; остановка при попадании в шарик сетки; max `MAX_BOUNCES = 8`.
10. **Попадание в тот же цвет** — BFS-кластер на сетке (`Grid.findCluster`) **+ выстреленный шарик**; если итого **3 и более** (`MIN_CLUSTER_SIZE`) — кластер удаляется и **физически падает** вниз. Меньше 3 — выстреленный шарик прилипает, существующие остаются.
11. **Попадание в другой цвет** — snap в ближайшую свободную ячейку вокруг hit-ball (`findSnapCell`) или к потолку (`findCeilingSnap`). **Fallback:** если соседей нет — `findNearestEmptyCell` (ближайшая свободная ячейка в play area).
12. **После падения** — `Grid.findUnsupportedCells()` (BFS от потолка): несвязанные с потолком группы тоже падают с анимацией. Осаживание сетки (`settle`) **удалено** — не использовать.
13. **Победа** — `grid.isEmpty()`. **Поражения нет.**
14. **Картинка** — IndexedDB (`ImageStore`), не localStorage. Resize до `MAX_IMAGE_SIZE = 1920` px. Превью и игра используют **сохранённый** (resized) blob через `loadImageElement`.

## Ключевые файлы и куда лезть

| Задача | Файл |
|--------|------|
| Баланс скорости, размеров, цветов | `src/config/constants.ts` |
| Генерация/соседи/кластеры/snap/висящие группы | `src/game/Grid.ts` |
| Логика хода, выстрел, match | `src/game/Game.ts` |
| Цвета стрелка, swap, syncToGrid | `src/game/Shooter.ts` |
| Траектория и отскоки | `src/game/Trajectory.ts` + `src/utils/geometry.ts` |
| Отрисовка шариков, картинки, HUD | `src/game/Renderer.ts` |
| Загрузка/сохранение картинки | `src/storage/ImageStore.ts` |
| Стартовый экран, переключатель языка | `src/screens/StartScreen.ts` |
| Ввод, game loop, destroy | `src/screens/GameScreen.ts` |
| Новый экран / навигация | `src/main.ts` + `src/screens/` |
| Строки UI, новый язык | `src/i18n/i18n.ts` |
| Unit-тесты | `src/**/*.test.ts`, `vitest.config.ts` |

## Соглашения по коду

### TypeScript

- **Импорты с расширением `.ts`:** `import { X } from './Foo.ts'`.
- **`verbatimModuleSyntax: true`** — использовать `import type` для типов.
- **`strict: true`** — полная строгая проверка типов.
- **`erasableSyntaxOnly: true`** — **запрещены** parameter properties в конструкторе (`constructor(private x: T)`). Писать явные поля + присвоение в конструкторе.
- **`noUnusedLocals` / `noUnusedParameters`** — сборка падает на неиспользуемом коде.
- Файлы `*.test.ts` исключены из `tsc` (`tsconfig.json` → `exclude`), запускаются через vitest.

### Стиль

- Минимальный diff, без лишних абстракций.
- Не добавлять тяжёлые зависимости без запроса пользователя.
- Не создавать README/доки, если пользователь не просил (кроме этого файла).
- UI-тексты — через `t()` из `src/i18n/i18n.ts`; при добавлении строк заполнять **обе** локали (`ru`, `en`).
- Не оставлять мёртвый код — удалять неиспользуемые методы.

### Canvas

- Все игровые координаты — в логическом пространстве 450×800 (9:16).
- Не пересчитывать grid при resize окна (масштаб только CSS) — иначе сломается mid-game.

## Хранение данных

localStorage:
- Key: `locale` — выбранный язык UI (`ru` | `en`)

IndexedDB:
- DB: `AIFirstBallsGame`
- Store: `images`
- Key: `userBackground`

API: `saveImage`, `loadImageElement`, `loadImageBlob`, `deleteImage`, `blobToImage`. `loadImageElement` делегирует в `blobToImage`.

## Ручной test plan

1. Загрузить JPG/PNG → F5 → картинка на месте; превью совпадает с игрой.
2. Swap шариков кликом по стрелку.
3. Траектория отражается от боковых стен play area.
4. Выстрел в **другой** цвет — шарик прилипает, ход сменился.
5. Выстрел в **тот же** цвет, кластер **≥ 3** — группа падает вниз.
6. Выстрел в **тот же** цвет, кластер **1–2** — шарик прилипает, кластер остаётся.
7. Отрезать группу от потолка — висящие шарики падают.
8. Убрать цвет с поля — стрелок больше не выдаёт этот цвет.
9. Очистить поле → экран победы → «Играть снова» (без утечки rAF в консоли).
10. Мобильный/touch: прицел при движении пальца, выстрел при отпускании.
11. Переключить **ENG** на стартовом экране → тексты на английском; F5 → язык сохранён; HUD и экран победы тоже на английском.

## Частые задачи расширения

| Запрос пользователя | Куда смотреть |
|---------------------|---------------|
| Звук | Новый модуль `src/audio/`, вызовы из `Game.ts` |
| Счёт / combo | `Game.ts` + `Renderer.drawHud` |
| Уровни сложности | `constants.ts` + `Grid.generate()` |
| Поражение (шарики опустились низко) | `Game.ts` + проверка max row в `Grid` |
| Больше цветов | `COLOR_PALETTE` + проверить генерацию |
| Новые тесты | `src/**/*.test.ts`, запуск `npm run test` |
| Новый язык / правка переводов | `src/i18n/i18n.ts` — ключ в `translations` для каждой локали |

## Чего избегать

- Не менять `PLAY_AREA_RATIO` и логику canvas без понимания связей с `Grid`, `Shooter`, `Trajectory`.
- Не хранить большие картинки в `localStorage` (только `locale`; картинки — IndexedDB).
- Не ломать hex-neighbor логику в `Grid.getNeighborOffsets` — от неё зависят кластеры, snap и `findUnsupportedCells`.
- Не вызывать `onVictory` без корректного `destroy()` GameScreen (утечка rAF).
- Не коммитить `node_modules/`, `dist/`.
- Не редактировать plan-файлы в `.cursor/plans/` — это архив планирования, не часть репозитория.

## Сборка и деплой

Production-артефакты: `dist/`. Статический хостинг (GitHub Pages, Netlify и т.д.) — достаточно задеployить содержимое `dist/` после `npm run build`.

---

*Последнее обновление: i18n (ru/en), переключатель RUS/ENG на StartScreen, localStorage `locale`.*
