import {
  BALL_RADIUS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  NEXT_BALL_SCALE,
  SHOOT_AREA_TOP,
} from '../config/constants.ts';
import { pickRandomFromSet, type ColorId } from '../utils/colors.ts';
import type { Ball } from './Ball.ts';
import { createBall } from './Ball.ts';
import type { Grid } from './Grid.ts';

export class Shooter {
  activeColorId: ColorId;
  nextColorId: ColorId;
  readonly activeRadius = BALL_RADIUS;
  readonly nextRadius = BALL_RADIUS * NEXT_BALL_SCALE;

  readonly activeX: number;
  readonly activeY: number;
  readonly nextX: number;
  readonly nextY: number;

  constructor(grid: Grid) {
    this.activeX = CANVAS_WIDTH / 2;
    this.activeY = SHOOT_AREA_TOP + (CANVAS_HEIGHT - SHOOT_AREA_TOP) * 0.75;
    this.nextX = this.activeX + BALL_RADIUS * 3;
    this.nextY = this.activeY + BALL_RADIUS * 0.15;

    const colors = grid.getUniqueColors();
    this.activeColorId = pickRandomFromSet(colors);
    this.nextColorId = pickRandomFromSet(colors);
  }

  getActiveBall(): Ball {
    return createBall(this.activeColorId, this.activeX, this.activeY, this.activeRadius);
  }

  getNextBall(): Ball {
    return createBall(this.nextColorId, this.nextX, this.nextY, this.nextRadius);
  }

  swap(): void {
    const tmp = this.activeColorId;
    this.activeColorId = this.nextColorId;
    this.nextColorId = tmp;
  }

  advance(grid: Grid): void {
    const colors = grid.getUniqueColors();
    this.activeColorId = colors.has(this.nextColorId)
      ? this.nextColorId
      : pickRandomFromSet(colors);
    this.nextColorId = pickRandomFromSet(colors);
    this.syncToGrid(grid);
  }

  syncToGrid(grid: Grid): void {
    const colors = grid.getUniqueColors();
    if (colors.size === 0) return;

    if (!colors.has(this.activeColorId)) {
      this.activeColorId = pickRandomFromSet(colors);
    }
    if (!colors.has(this.nextColorId)) {
      this.nextColorId = pickRandomFromSet(colors);
    }
  }

  hitTest(x: number, y: number): 'active' | 'next' | null {
    if (Math.hypot(x - this.activeX, y - this.activeY) <= this.activeRadius + 4) {
      return 'active';
    }
    if (Math.hypot(x - this.nextX, y - this.nextY) <= this.nextRadius + 4) {
      return 'next';
    }
    return null;
  }

  isClickOnShooter(x: number, y: number): boolean {
    return this.hitTest(x, y) !== null;
  }
}
