import { CANVAS_HEIGHT, GRAVITY } from '../config/constants.ts';
import type { Ball, FallingBall } from './Ball.ts';
import type { GridCell } from './Grid.ts';

export class FallAnimation {
  private balls: FallingBall[] = [];
  private done = false;

  constructor(cells: GridCell[], extraBall?: Ball) {
    for (const cell of cells) {
      if (!cell.ball) continue;
      this.balls.push({
        ...cell.ball,
        vy: 0,
      });
    }
    if (extraBall) {
      this.balls.push({ ...extraBall, vy: 0 });
    }
  }

  get isDone(): boolean {
    return this.done;
  }

  get fallingBalls(): readonly FallingBall[] {
    return this.balls;
  }

  update(dt: number): void {
    if (this.done) return;

    for (const ball of this.balls) {
      ball.vy += GRAVITY * dt;
      ball.y += ball.vy * dt;
    }

    this.balls = this.balls.filter((b) => b.y - b.radius < CANVAS_HEIGHT + 50);
    if (this.balls.length === 0) {
      this.done = true;
    }
  }
}
