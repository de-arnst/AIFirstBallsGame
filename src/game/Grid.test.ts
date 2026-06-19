import { describe, expect, it } from 'vitest';
import { BALL_RADIUS } from '../config/constants.ts';
import { Grid } from './Grid.ts';
import { createBall } from './Ball.ts';

function place(grid: Grid, row: number, col: number, colorId: number): void {
  grid.addBall(row, col, createBall(colorId, 0, 0, BALL_RADIUS));
}

describe('Grid', () => {
  it('findCluster returns connected same-color cells', () => {
    const grid = Grid.createEmpty();
    place(grid, 0, 0, 1);
    place(grid, 0, 1, 1);
    place(grid, 1, 0, 1);
    place(grid, 0, 2, 2);

    const cluster = grid.findCluster(0, 0, 1);
    expect(cluster).toHaveLength(3);
  });

  it('findUnsupportedCells returns balls not connected to ceiling', () => {
    const grid = Grid.createEmpty();
    place(grid, 0, 0, 0);
    place(grid, 3, 2, 1);

    const floating = grid.findUnsupportedCells();
    expect(floating).toHaveLength(1);
    expect(floating[0]?.row).toBe(3);
  });

  it('findNearestEmptyCell returns closest empty cell in play area', () => {
    const grid = Grid.createEmpty();
    const snap = grid.findNearestEmptyCell(225, 100);
    expect(snap).not.toBeNull();
    expect(snap?.ball).toBeNull();
  });

  it('findSnapCell prefers neighbor closest to impact', () => {
    const grid = Grid.createEmpty();
    place(grid, 2, 3, 0);

    const hit = grid.getCell(2, 3)!;
    const snap = grid.findSnapCell(hit, hit.x - 10, hit.y);
    expect(snap).not.toBeNull();
    expect(snap?.ball).toBeNull();
  });
});
