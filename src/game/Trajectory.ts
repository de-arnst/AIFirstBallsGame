import {
  BALL_RADIUS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  MAX_BOUNCES,
} from '../config/constants.ts';
import { cellKey, type Grid } from './Grid.ts';
import type { Vec2 } from '../utils/geometry.ts';
import {
  add,
  normalize,
  rayCircleIntersection,
  raySegmentIntersection,
  reflect,
  scale,
  sub,
  type RayHit,
} from '../utils/geometry.ts';

export interface TrajectorySegment {
  from: Vec2;
  to: Vec2;
}

export interface TrajectoryResult {
  segments: TrajectorySegment[];
  endPoint: Vec2;
  hitCellKey: string | null;
}

export function computeTrajectory(
  origin: Vec2,
  target: Vec2,
  grid: Grid,
  excludeOrigin = false,
): TrajectoryResult {
  const segments: TrajectorySegment[] = [];
  let pos = { ...origin };
  let dir = normalize(sub(target, origin));
  if (dir.y > -0.05) {
    dir = normalize({ x: dir.x, y: -0.5 });
  }

  let hitCellKey: string | null = null;

  for (let bounce = 0; bounce <= MAX_BOUNCES; bounce++) {
    const hit = findNearestHit(pos, dir, grid, excludeOrigin && bounce === 0);
    if (!hit) break;

    segments.push({ from: { ...pos }, to: { ...hit.point } });
    pos = hit.point;

    if (hit.type === 'ball') {
      hitCellKey = hit.cellKey;
      break;
    }

    dir = reflect(dir, hit.normal);
    pos = add(pos, scale(dir, 0.5));
  }

  const lastPoint =
    segments.length > 0 ? segments[segments.length - 1]!.to : { ...origin };

  return { segments, endPoint: lastPoint, hitCellKey };
}

function findNearestHit(
  origin: Vec2,
  dir: Vec2,
  grid: Grid,
  skipNearOrigin: boolean,
): RayHit | null {
  let nearest: RayHit | null = null;

  const left = BALL_RADIUS;
  const right = CANVAS_WIDTH - BALL_RADIUS;
  const top = BALL_RADIUS;

  // Side walls extend below play area so rays from the shooter can reach them.
  const walls: { start: Vec2; end: Vec2; normal: Vec2 }[] = [
    { start: { x: left, y: -1000 }, end: { x: left, y: CANVAS_HEIGHT }, normal: { x: 1, y: 0 } },
    {
      start: { x: right, y: -1000 },
      end: { x: right, y: CANVAS_HEIGHT },
      normal: { x: -1, y: 0 },
    },
    { start: { x: left, y: top }, end: { x: right, y: top }, normal: { x: 0, y: 1 } },
  ];

  for (const wall of walls) {
    const hit = raySegmentIntersection(origin, dir, wall.start, wall.end);
    if (hit && (!nearest || hit.distance < nearest.distance)) {
      nearest = { type: 'wall', point: hit.point, normal: wall.normal, distance: hit.distance };
    }
  }

  for (const cell of grid.getOccupiedCells()) {
    if (!cell.ball) continue;
    const hit = rayCircleIntersection(origin, dir, { x: cell.x, y: cell.y }, cell.ball.radius);
    if (!hit) continue;
    if (skipNearOrigin && hit.distance < cell.ball.radius * 1.5) continue;

    if (!nearest || hit.distance < nearest.distance) {
      nearest = {
        type: 'ball',
        point: hit.point,
        distance: hit.distance,
        cellKey: cellKey(cell.row, cell.col),
      };
    }
  }

  return nearest;
}

export function trajectoryLength(segments: TrajectorySegment[]): number {
  return segments.reduce((sum, seg) => sum + Math.hypot(seg.to.x - seg.from.x, seg.to.y - seg.from.y), 0);
}

export function pointOnTrajectory(
  segments: TrajectorySegment[],
  distance: number,
): Vec2 {
  let remaining = distance;
  for (const seg of segments) {
    const len = Math.hypot(seg.to.x - seg.from.x, seg.to.y - seg.from.y);
    if (remaining <= len) {
      const t = len > 0 ? remaining / len : 0;
      return {
        x: seg.from.x + (seg.to.x - seg.from.x) * t,
        y: seg.from.y + (seg.to.y - seg.from.y) * t,
      };
    }
    remaining -= len;
  }
  const last = segments[segments.length - 1];
  return last ? { ...last.to } : { x: 0, y: 0 };
}
