import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PLAY_AREA_HEIGHT,
  SHOOT_AREA_TOP,
} from '../config/constants.ts';
import { t } from '../i18n/i18n.ts';
import { getColorHex } from '../utils/colors.ts';
import type { Ball, FallingBall } from './Ball.ts';
import type { TrajectorySegment } from './Trajectory.ts';
import type { Grid } from './Grid.ts';
import type { Shooter } from './Shooter.ts';

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private background: HTMLImageElement;

  constructor(ctx: CanvasRenderingContext2D, background: HTMLImageElement) {
    this.ctx = ctx;
    this.background = background;
  }

  clear(): void {
    this.ctx.fillStyle = '#1a1a2e';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawPlayAreaBackground(): void {
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(0, 0, CANVAS_WIDTH, PLAY_AREA_HEIGHT);
    this.ctx.clip();

    const img = this.background;
    const areaRatio = img.width / img.height;
    const canvasRatio = CANVAS_WIDTH / PLAY_AREA_HEIGHT;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;

    if (areaRatio > canvasRatio) {
      sw = img.height * canvasRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / canvasRatio;
      sy = (img.height - sh) / 2;
    }

    this.ctx.drawImage(img, sx, sy, sw, sh, 0, 0, CANVAS_WIDTH, PLAY_AREA_HEIGHT);
    this.ctx.restore();

    this.ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, PLAY_AREA_HEIGHT);
    this.ctx.lineTo(CANVAS_WIDTH, PLAY_AREA_HEIGHT);
    this.ctx.stroke();
  }

  drawGrid(grid: Grid): void {
    for (const cell of grid.getOccupiedCells()) {
      if (cell.ball) {
        this.drawBall(cell.ball);
      }
    }
  }

  drawBall(ball: Ball): void {
    const color = getColorHex(ball.colorId);
    const { x, y, radius } = ball;

    const grad = this.ctx.createRadialGradient(
      x - radius * 0.3,
      y - radius * 0.3,
      radius * 0.1,
      x,
      y,
      radius,
    );
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.25, color);
    grad.addColorStop(1, this.darken(color, 0.35));

    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fillStyle = grad;
    this.ctx.fill();

    this.ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();
  }

  drawFallingBalls(balls: readonly FallingBall[]): void {
    for (const ball of balls) {
      this.drawBall(ball);
    }
  }

  drawTrajectory(segments: TrajectorySegment[], endPoint: { x: number; y: number }): void {
    if (segments.length === 0) return;

    this.ctx.save();
    this.ctx.setLineDash([6, 6]);
    this.ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(segments[0]!.from.x, segments[0]!.from.y);
    for (const seg of segments) {
      this.ctx.lineTo(seg.to.x, seg.to.y);
    }
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    this.ctx.beginPath();
    this.ctx.arc(endPoint.x, endPoint.y, 5, 0, Math.PI * 2);
    this.ctx.fillStyle = 'rgba(255,255,255,0.7)';
    this.ctx.fill();
    this.ctx.restore();
  }

  drawShooter(shooter: Shooter): void {
    this.drawBall(shooter.getActiveBall());
    this.drawBall(shooter.getNextBall());
  }

  drawFlyingBall(ball: Ball): void {
    this.drawBall(ball);
  }

  drawHud(remaining: number): void {
    this.ctx.fillStyle = 'rgba(255,255,255,0.85)';
    this.ctx.font = '16px Segoe UI, system-ui, sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(t('ballsCount', { count: remaining }), 16, SHOOT_AREA_TOP + 28);
  }

  private darken(hex: string, amount: number): string {
    const num = parseInt(hex.slice(1), 16);
    const r = Math.max(0, ((num >> 16) & 0xff) * (1 - amount));
    const g = Math.max(0, ((num >> 8) & 0xff) * (1 - amount));
    const b = Math.max(0, (num & 0xff) * (1 - amount));
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }
}

export function setupCanvas(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D not supported');
  return ctx;
}

export function fitCanvasToWindow(canvas: HTMLCanvasElement): void {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${CANVAS_WIDTH * scale}px`;
  canvas.style.height = `${CANVAS_HEIGHT * scale}px`;
}

export function canvasToLogical(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * CANVAS_WIDTH;
  const y = ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
  return { x, y };
}
