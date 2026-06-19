import { describe, expect, it } from 'vitest';
import { BALL_RADIUS, CANVAS_WIDTH, SHOOT_AREA_TOP } from '../config/constants.ts';
import { Grid } from './Grid.ts';
import { computeTrajectory } from './Trajectory.ts';
import { createBall } from './Ball.ts';

describe('Trajectory', () => {
  it('computeTrajectory reaches ceiling when grid is empty', () => {
    const grid = Grid.createEmpty();
    const origin = { x: CANVAS_WIDTH / 2, y: SHOOT_AREA_TOP + 200 };
    const target = { x: CANVAS_WIDTH / 2, y: 0 };

    const result = computeTrajectory(origin, target, grid);
    expect(result.segments.length).toBeGreaterThan(0);
    expect(result.hitCellKey).toBeNull();
    expect(result.endPoint.y).toBeCloseTo(BALL_RADIUS, 0);
  });

  it('computeTrajectory stops at first ball hit', () => {
    const grid = Grid.createEmpty();
    grid.addBall(0, 5, createBall(0, 0, 0, BALL_RADIUS));
    const cell = grid.getCell(0, 5)!;

    const origin = { x: CANVAS_WIDTH / 2, y: SHOOT_AREA_TOP + 200 };
    const result = computeTrajectory(origin, { x: cell.x, y: cell.y }, grid);

    expect(result.hitCellKey).toBe('0,5');
    expect(result.segments.length).toBeGreaterThan(0);
  });
});
