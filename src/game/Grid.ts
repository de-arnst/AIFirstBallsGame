import {
  BALL_RADIUS,
  CANVAS_WIDTH,
  GRID_FILL_RATIO,
  PLAY_AREA_HEIGHT,
  ROW_HEIGHT,
} from '../config/constants.ts';
import { createBall, type Ball } from './Ball.ts';
import { randomColorId, type ColorId } from '../utils/colors.ts';

export interface GridCell {
  row: number;
  col: number;
  x: number;
  y: number;
  ball: Ball | null;
}

function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

export class Grid {
  private cells = new Map<string, GridCell>();

  static createFilled(): Grid {
    const grid = new Grid();
    grid.generate();
    return grid;
  }

  static createEmpty(): Grid {
    return new Grid();
  }

  private generate(): void {
    const maxY = PLAY_AREA_HEIGHT * GRID_FILL_RATIO;
    let row = 0;

    while (true) {
      const y = BALL_RADIUS + row * ROW_HEIGHT;
      if (y + BALL_RADIUS > maxY) break;

      const cols = this.colsInRow(row);
      for (let col = 0; col < cols; col++) {
        const x = this.colToX(row, col);
        const ball = createBall(randomColorId(), x, y, BALL_RADIUS);
        this.setCell(row, col, x, y, ball);
      }
      row++;
    }
  }

  private colsInRow(row: number): number {
    const diameter = BALL_RADIUS * 2;
    const usable = CANVAS_WIDTH - BALL_RADIUS;
    if (row % 2 === 0) {
      return Math.floor(usable / diameter);
    }
    return Math.floor((usable - BALL_RADIUS) / diameter);
  }

  private colToX(row: number, col: number): number {
    const diameter = BALL_RADIUS * 2;
    const offset = row % 2 === 0 ? BALL_RADIUS : BALL_RADIUS * 2;
    return offset + col * diameter;
  }

  private setCell(
    row: number,
    col: number,
    x: number,
    y: number,
    ball: Ball | null,
  ): void {
    this.cells.set(cellKey(row, col), { row, col, x, y, ball });
  }

  getCell(row: number, col: number): GridCell | undefined {
    return this.cells.get(cellKey(row, col));
  }

  getAllCells(): GridCell[] {
    return [...this.cells.values()];
  }

  getOccupiedCells(): GridCell[] {
    return this.getAllCells().filter((c) => c.ball !== null);
  }

  isEmpty(): boolean {
    return this.getOccupiedCells().length === 0;
  }

  count(): number {
    return this.getOccupiedCells().length;
  }

  getUniqueColors(): Set<ColorId> {
    const colors = new Set<ColorId>();
    for (const cell of this.getOccupiedCells()) {
      if (cell.ball) colors.add(cell.ball.colorId);
    }
    return colors;
  }

  getNeighborOffsets(row: number): [number, number][] {
    if (row % 2 === 0) {
      return [
        [-1, -1],
        [-1, 0],
        [0, -1],
        [0, 1],
        [1, -1],
        [1, 0],
      ];
    }
    return [
      [-1, 0],
      [-1, 1],
      [0, -1],
      [0, 1],
      [1, 0],
      [1, 1],
    ];
  }

  getNeighbors(row: number, col: number): GridCell[] {
    const result: GridCell[] = [];
    for (const [dr, dc] of this.getNeighborOffsets(row)) {
      const cell = this.getCell(row + dr, col + dc);
      if (cell?.ball) result.push(cell);
    }
    return result;
  }

  findCluster(row: number, col: number, colorId: ColorId): GridCell[] {
    const start = this.getCell(row, col);
    if (!start?.ball || start.ball.colorId !== colorId) return [];

    const visited = new Set<string>();
    const queue: GridCell[] = [start];
    const cluster: GridCell[] = [];

    while (queue.length > 0) {
      const cell = queue.shift()!;
      const key = cellKey(cell.row, cell.col);
      if (visited.has(key)) continue;
      visited.add(key);

      if (!cell.ball || cell.ball.colorId !== colorId) continue;
      cluster.push(cell);

      for (const neighbor of this.getNeighbors(cell.row, cell.col)) {
        const nKey = cellKey(neighbor.row, neighbor.col);
        if (!visited.has(nKey) && neighbor.ball?.colorId === colorId) {
          queue.push(neighbor);
        }
      }
    }
    return cluster;
  }

  removeCells(cells: GridCell[]): void {
    for (const cell of cells) {
      const stored = this.getCell(cell.row, cell.col);
      if (stored) {
        stored.ball = null;
      }
    }
  }

  addBall(row: number, col: number, ball: Ball): GridCell | null {
    let cell = this.getCell(row, col);
    if (!cell) {
      const x = this.colToX(row, col);
      const y = BALL_RADIUS + row * ROW_HEIGHT;
      this.setCell(row, col, x, y, null);
      cell = this.getCell(row, col)!;
    }
    if (cell.ball) return null;
    cell.ball = ball;
    cell.x = this.colToX(row, col);
    cell.y = BALL_RADIUS + row * ROW_HEIGHT;
    ball.x = cell.x;
    ball.y = cell.y;
    return cell;
  }

  findSnapCell(hitCell: GridCell, impactX: number, impactY: number): GridCell | null {
    const candidates: GridCell[] = [];
    const { row, col } = hitCell;

    for (const [dr, dc] of this.getNeighborOffsets(row)) {
      const nr = row + dr;
      const nc = col + dc;
      let cell = this.getCell(nr, nc);
      if (!cell) {
        const x = this.colToX(nr, nc);
        const y = BALL_RADIUS + nr * ROW_HEIGHT;
        if (x - BALL_RADIUS < 0 || x + BALL_RADIUS > CANVAS_WIDTH) continue;
        if (y + BALL_RADIUS > PLAY_AREA_HEIGHT) continue;
        this.setCell(nr, nc, x, y, null);
        cell = this.getCell(nr, nc)!;
      }
      if (!cell.ball) candidates.push(cell);
    }

    if (candidates.length === 0) return null;

    candidates.sort(
      (a, b) =>
        Math.hypot(a.x - impactX, a.y - impactY) -
        Math.hypot(b.x - impactX, b.y - impactY),
    );
    return candidates[0] ?? null;
  }

  findCeilingSnap(impactX: number): GridCell | null {
    const row = 0;
    const cols = this.colsInRow(row);
    let best: GridCell | null = null;
    let bestDist = Infinity;

    for (let col = 0; col < cols; col++) {
      const x = this.colToX(row, col);
      let cell = this.getCell(row, col);
      if (!cell) {
        const y = BALL_RADIUS;
        this.setCell(row, col, x, y, null);
        cell = this.getCell(row, col)!;
      }
      if (cell.ball) continue;
      const dist = Math.abs(x - impactX);
      if (dist < bestDist) {
        bestDist = dist;
        best = cell;
      }
    }
    return best;
  }

  /** Fallback when neighbor snap / ceiling snap has no free cells. */
  findNearestEmptyCell(impactX: number, impactY: number): GridCell | null {
    let best: GridCell | null = null;
    let bestDist = Infinity;
    let row = 0;

    while (true) {
      const y = BALL_RADIUS + row * ROW_HEIGHT;
      if (y + BALL_RADIUS > PLAY_AREA_HEIGHT) break;

      const cols = this.colsInRow(row);
      for (let col = 0; col < cols; col++) {
        const x = this.colToX(row, col);
        let cell = this.getCell(row, col);
        if (!cell) {
          this.setCell(row, col, x, y, null);
          cell = this.getCell(row, col)!;
        }
        if (cell.ball) continue;

        const dist = Math.hypot(cell.x - impactX, cell.y - impactY);
        if (dist < bestDist) {
          bestDist = dist;
          best = cell;
        }
      }
      row++;
    }

    return best;
  }

  /** Balls not connected to the ceiling (row 0) through neighbors. */
  findUnsupportedCells(): GridCell[] {
    const connected = new Set<string>();
    const queue: GridCell[] = [];

    for (const cell of this.getOccupiedCells()) {
      if (cell.row === 0) {
        queue.push(cell);
      }
    }

    while (queue.length > 0) {
      const cell = queue.shift()!;
      const key = cellKey(cell.row, cell.col);
      if (connected.has(key)) continue;
      connected.add(key);

      for (const neighbor of this.getNeighbors(cell.row, cell.col)) {
        const nKey = cellKey(neighbor.row, neighbor.col);
        if (!connected.has(nKey)) {
          queue.push(neighbor);
        }
      }
    }

    return this.getOccupiedCells().filter((cell) => !connected.has(cellKey(cell.row, cell.col)));
  }
}

export { cellKey };
