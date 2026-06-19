# AIFirstBallsGame

**[Play online](https://de-arnst.github.io/AIFirstBallsGame/)** · [Repository](https://github.com/de-arnst/AIFirstBallsGame)

A portrait bubble-shooter browser game where you upload your own image and clear colored bubbles to reveal it underneath.

> **Built entirely with AI coding agents.**  
> The full codebase — game logic, rendering, UI, tests, and deployment — was created through AI agent assistance, without a traditional hand-written implementation.

---

## English

### About

Shoot bubbles at a hex grid covering your photo. Match **3 or more** bubbles of the same color to make them fall. Detached groups drop as well. Clear the entire field to win and fully reveal your image.

### Features

- Custom background image (stored locally in IndexedDB)
- Trajectory preview with wall bounces
- Active / next bubble swap
- Falling cluster and unsupported-group animations
- Russian and English UI (switch on the start screen)
- Portrait 9:16 layout — works on desktop and mobile
- No game engines — pure **TypeScript**, **Vite**, and **HTML5 Canvas**

### Play

**Live demo:** https://de-arnst.github.io/AIFirstBallsGame/

1. Upload a JPG or PNG image
2. Tap **Play**
3. Aim and shoot — match colors to clear the board
4. Reveal the full picture to win

### Development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run test     # unit tests (Grid, Trajectory, geometry)
npm run preview  # preview production build
```

### Tech stack

| | |
|---|---|
| Runtime | Browser (ES modules) |
| Language | TypeScript 6 (strict) |
| Build | Vite 8 |
| Rendering | HTML5 Canvas |
| Storage | IndexedDB (background image), localStorage (locale) |
| Tests | Vitest |

### Project structure

```
src/
├── main.ts              # Screen routing: Start → Game → Victory
├── screens/             # StartScreen, GameScreen, VictoryScreen
├── game/                # Game logic, grid, shooter, trajectory, renderer
├── storage/ImageStore.ts
├── i18n/i18n.ts         # ru / en localization
└── utils/               # geometry, colors
```

---

## Русский

### О проекте

Загрузите своё фото — оно будет скрыто сеткой цветных шариков. Стреляйте шариками **того же цвета**; при совпадении **3 и более** шариков кластер падает вниз. Несвязанные с потолком группы тоже осыпаются. Уберите все шарики с поля — картинка полностью откроется, это победа.

### Особенности

- Своя фоновая картинка (хранится локально в IndexedDB)
- Предпросмотр траектории с отскоками от стен
- Обмен активного и следующего шарика
- Анимация падения кластеров и «висящих» групп
- Интерфейс на русском и английском (переключатель на стартовом экране)
- Портретный формат 9:16 — удобно на компьютере и телефоне
- Без игровых движков — только **TypeScript**, **Vite** и **HTML5 Canvas**

### Играть

**Демо:** https://de-arnst.github.io/AIFirstBallsGame/

1. Загрузите JPG или PNG
2. Нажмите **Играть**
3. Прицельтесь и стреляйте — собирайте шарики одного цвета
4. Откройте всю картинку — победа

### Разработка

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production-сборка → dist/
npm run test     # unit-тесты (Grid, Trajectory, geometry)
npm run preview  # просмотр production-сборки
```

### Стек

| | |
|---|---|
| Среда | Браузер (ES modules) |
| Язык | TypeScript 6 (strict) |
| Сборка | Vite 8 |
| Графика | HTML5 Canvas |
| Хранение | IndexedDB (картинка), localStorage (язык) |
| Тесты | Vitest |

---

## AI development note

This project is an experiment in **AI-first development**: features, refactors, tests, i18n, and GitHub Pages deployment were implemented iteratively with coding agents (e.g. Cursor). The repository includes `AGENTS.md` — a guide for AI assistants continuing work on the codebase.

## License

No license specified yet.
