export interface Vec2 {
  x: number;
  y: number;
}

export function sub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function scale(v: Vec2, s: number): Vec2 {
  return { x: v.x * s, y: v.y * s };
}

export function length(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function normalize(v: Vec2): Vec2 {
  const len = length(v);
  if (len < 1e-6) return { x: 0, y: -1 };
  return { x: v.x / len, y: v.y / len };
}

export function dot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function reflect(dir: Vec2, normal: Vec2): Vec2 {
  const d = dot(dir, normal);
  return {
    x: dir.x - 2 * d * normal.x,
    y: dir.y - 2 * d * normal.y,
  };
}

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export interface RayHitWall {
  type: 'wall';
  point: Vec2;
  normal: Vec2;
  distance: number;
}

export interface RayHitBall {
  type: 'ball';
  point: Vec2;
  distance: number;
  cellKey: string;
}

export type RayHit = RayHitWall | RayHitBall;

export function raySegmentIntersection(
  origin: Vec2,
  dir: Vec2,
  segStart: Vec2,
  segEnd: Vec2,
): { point: Vec2; distance: number; normal: Vec2 } | null {
  const dx = segEnd.x - segStart.x;
  const dy = segEnd.y - segStart.y;
  const denom = dy * dir.x - dx * dir.y;
  if (Math.abs(denom) < 1e-8) return null;

  const ox = segStart.x - origin.x;
  const oy = segStart.y - origin.y;
  const t = (ox * dy - oy * dx) / denom;
  const u = (ox * dir.y - oy * dir.x) / denom;

  if (t < 1e-4 || u < 0 || u > 1) return null;

  const point = add(origin, scale(dir, t));
  const normal =
    Math.abs(dx) > Math.abs(dy)
      ? { x: Math.sign(dx), y: 0 }
      : { x: 0, y: Math.sign(dy) };

  return { point, distance: t, normal };
}

export function rayCircleIntersection(
  origin: Vec2,
  dir: Vec2,
  center: Vec2,
  radius: number,
): { point: Vec2; distance: number } | null {
  const oc = sub(origin, center);
  const b = dot(oc, dir);
  const c = dot(oc, oc) - radius * radius;
  const disc = b * b - c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  let t = -b - sqrtDisc;
  if (t < 1e-4) t = -b + sqrtDisc;
  if (t < 1e-4) return null;

  const point = add(origin, scale(dir, t));
  return { point, distance: t };
}
