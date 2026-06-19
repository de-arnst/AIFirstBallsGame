import { Game } from '../game/Game.ts';
import {
  canvasToLogical,
  fitCanvasToWindow,
  Renderer,
  setupCanvas,
} from '../game/Renderer.ts';

export class GameScreen {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private game: Game | null = null;
  private rafId = 0;
  private lastTime = 0;
  private destroyed = false;
  private onVictory: () => void;

  private readonly handlePointerMove = (e: PointerEvent): void => {
    if (!this.game) return;
    const { x, y } = canvasToLogical(this.canvas, e.clientX, e.clientY);
    this.game.handlePointerMove(x, y);
  };

  private readonly handlePointerUp = (e: PointerEvent): void => {
    if (!this.game || e.button !== 0) return;
    const { x, y } = canvasToLogical(this.canvas, e.clientX, e.clientY);
    this.game.handleClick(x, y);
  };

  constructor(
    app: HTMLElement,
    background: HTMLImageElement,
    onVictory: () => void,
  ) {
    this.onVictory = onVictory;
    this.container = document.createElement('div');
    this.container.className = 'game-screen';

    this.canvas = document.createElement('canvas');
    this.container.appendChild(this.canvas);
    app.appendChild(this.container);

    const ctx = setupCanvas(this.canvas);
    fitCanvasToWindow(this.canvas);
    const renderer = new Renderer(ctx, background);

    this.game = new Game(renderer, {
      onVictory: () => this.onVictory(),
    });

    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);

    window.addEventListener('resize', this.handleResize);
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private handleResize = (): void => {
    fitCanvasToWindow(this.canvas);
  };

  private loop = (time: number): void => {
    if (this.destroyed) return;

    const dt = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;
    this.game?.update(dt);
    this.game?.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;

    cancelAnimationFrame(this.rafId);
    this.rafId = 0;

    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('resize', this.handleResize);

    this.container.remove();
    this.game = null;
  }
}
