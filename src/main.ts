import './styles/global.css';
import './styles/main.css';
import { StartScreen } from './screens/StartScreen.ts';
import { GameScreen } from './screens/GameScreen.ts';
import { VictoryScreen } from './screens/VictoryScreen.ts';

type Screen = StartScreen | GameScreen | VictoryScreen;

const appElement = document.querySelector<HTMLElement>('#app');
if (!appElement) throw new Error('#app not found');
const app: HTMLElement = appElement;

let currentScreen: Screen | null = null;
let cachedImage: HTMLImageElement | null = null;

function showScreen(screen: Screen): void {
  currentScreen?.destroy();
  currentScreen = screen;
}

function showStart(): void {
  showScreen(
    new StartScreen(app, (image) => {
      cachedImage = image;
      showGame();
    }),
  );
}

function showGame(): void {
  if (!cachedImage) {
    showStart();
    return;
  }

  showScreen(
    new GameScreen(app, cachedImage, () => {
      showVictory();
    }),
  );
}

function showVictory(): void {
  showScreen(
    new VictoryScreen(
      app,
      () => showGame(),
      () => showStart(),
    ),
  );
}

showStart();
