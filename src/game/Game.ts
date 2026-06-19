import { BALL_RADIUS, BALL_SPEED, MIN_CLUSTER_SIZE } from '../config/constants.ts';
import { Grid, type GridCell } from './Grid.ts';
import { Shooter } from './Shooter.ts';
import {
  computeTrajectory,
  pointOnTrajectory,
  trajectoryLength,
  type TrajectoryResult,
} from './Trajectory.ts';
import { FallAnimation } from './FallAnimation.ts';
import { createBall, type Ball } from './Ball.ts';
import { Renderer } from './Renderer.ts';

export type GameState = 'aiming' | 'shooting' | 'falling' | 'victory';

export interface GameCallbacks {
  onVictory: () => void;
}

export class Game {
  readonly grid: Grid;
  readonly shooter: Shooter;
  private state: GameState = 'aiming';
  private mouseX = 0;
  private mouseY = 0;
  private trajectory: TrajectoryResult | null = null;

  private flyingBall: Ball | null = null;
  private flyDistance = 0;
  private flyTotalDistance = 0;
  private flySegments: TrajectoryResult['segments'] = [];
  private pendingHitKey: string | null = null;
  private pendingImpact = { x: 0, y: 0 };

  private fallAnimation: FallAnimation | null = null;

  private renderer: Renderer;
  private callbacks: GameCallbacks;

  constructor(renderer: Renderer, callbacks: GameCallbacks) {
    this.renderer = renderer;
    this.callbacks = callbacks;
    this.grid = Grid.createFilled();
    this.shooter = new Shooter(this.grid);
  }

  handlePointerMove(x: number, y: number): void {
    if (this.state !== 'aiming') return;
    this.mouseX = x;
    this.mouseY = y;
    this.trajectory = computeTrajectory(
      { x: this.shooter.activeX, y: this.shooter.activeY },
      { x, y },
      this.grid,
    );
  }

  handleClick(x: number, y: number): void {
    if (this.state !== 'aiming') return;

    if (this.shooter.isClickOnShooter(x, y)) {
      this.shooter.swap();
      return;
    }

    this.trajectory = computeTrajectory(
      { x: this.shooter.activeX, y: this.shooter.activeY },
      { x, y },
      this.grid,
    );

    if (this.trajectory.segments.length === 0) return;

    this.flyingBall = createBall(
      this.shooter.activeColorId,
      this.shooter.activeX,
      this.shooter.activeY,
      BALL_RADIUS,
    );
    this.flySegments = this.trajectory.segments;
    this.flyTotalDistance = trajectoryLength(this.flySegments);
    this.flyDistance = 0;
    this.pendingHitKey = this.trajectory.hitCellKey;
    this.pendingImpact = { ...this.trajectory.endPoint };
    this.state = 'shooting';
  }

  update(dt: number): void {
    switch (this.state) {
      case 'aiming':
        break;
      case 'shooting':
        this.updateShooting(dt);
        break;
      case 'falling':
        this.updateFalling(dt);
        break;
      case 'victory':
        break;
    }
  }

  render(): void {
    this.renderer.clear();
    this.renderer.drawPlayAreaBackground();
    this.renderer.drawGrid(this.grid);

    if (this.fallAnimation) {
      this.renderer.drawFallingBalls(this.fallAnimation.fallingBalls);
    }

    if (this.state === 'aiming' && this.trajectory) {
      this.renderer.drawTrajectory(this.trajectory.segments, this.trajectory.endPoint);
    }

    if (this.flyingBall && this.state === 'shooting') {
      this.renderer.drawFlyingBall(this.flyingBall);
    }

    if (this.state !== 'victory') {
      this.renderer.drawShooter(this.shooter);
    }

    this.renderer.drawHud(this.grid.count());
  }

  private updateShooting(dt: number): void {
    if (!this.flyingBall) return;

    this.flyDistance += BALL_SPEED * dt;
    if (this.flyDistance >= this.flyTotalDistance) {
      this.flyDistance = this.flyTotalDistance;
      const pos = pointOnTrajectory(this.flySegments, this.flyDistance);
      this.flyingBall.x = pos.x;
      this.flyingBall.y = pos.y;
      this.resolveShot();
      return;
    }

    const pos = pointOnTrajectory(this.flySegments, this.flyDistance);
    this.flyingBall.x = pos.x;
    this.flyingBall.y = pos.y;
  }

  private resolveShot(): void {
    const shotBall = this.flyingBall!;
    const shotColorId = shotBall.colorId;
    this.flyingBall = null;

    if (this.pendingHitKey) {
      const [rowStr, colStr] = this.pendingHitKey.split(',');
      const hitCell = this.grid.getCell(Number(rowStr), Number(colStr));

      if (hitCell?.ball) {
        if (hitCell.ball.colorId === shotColorId) {
          const cluster = this.grid.findCluster(hitCell.row, hitCell.col, shotColorId);
          const clusterSize = cluster.length + 1; // выстреленный шарик присоединяется к кластеру
          if (clusterSize >= MIN_CLUSTER_SIZE) {
            this.fallAnimation = new FallAnimation(cluster, shotBall);
            this.grid.removeCells(cluster);
            this.state = 'falling';
            return;
          }

          this.placeShotBall(shotBall, hitCell);
          this.finishTurn();
          return;
        }

        this.placeShotBall(shotBall, hitCell);
        this.finishTurn();
        return;
      }
    }

    this.placeShotBall(shotBall, null);
    this.finishTurn();
  }

  private placeShotBall(shotBall: Ball, hitCell: GridCell | null): void {
    const { x, y } = this.pendingImpact;
    let snapCell: GridCell | null = null;

    if (hitCell) {
      snapCell =
        this.grid.findSnapCell(hitCell, x, y) ??
        this.grid.findNearestEmptyCell(x, y);
    } else {
      snapCell =
        this.grid.findCeilingSnap(x) ??
        this.grid.findNearestEmptyCell(x, y);
    }

    if (snapCell) {
      this.grid.addBall(snapCell.row, snapCell.col, shotBall);
    }
  }

  private updateFalling(dt: number): void {
    if (!this.fallAnimation) {
      this.afterFallAnimation();
      return;
    }

    this.fallAnimation.update(dt);
    if (this.fallAnimation.isDone) {
      this.fallAnimation = null;
      this.afterFallAnimation();
    }
  }

  private afterFallAnimation(): void {
    const floating = this.grid.findUnsupportedCells();
    if (floating.length > 0) {
      this.fallAnimation = new FallAnimation(floating);
      this.grid.removeCells(floating);
      this.state = 'falling';
      return;
    }

    this.finishTurn();
  }

  private finishTurn(): void {
    if (this.grid.isEmpty()) {
      this.state = 'victory';
      this.callbacks.onVictory();
      return;
    }

    this.shooter.advance(this.grid);
    this.state = 'aiming';
    this.trajectory = computeTrajectory(
      { x: this.shooter.activeX, y: this.shooter.activeY },
      { x: this.mouseX || this.shooter.activeX, y: this.mouseY || this.shooter.activeY - 100 },
      this.grid,
    );
  }
}
