import { describe, expect, it } from 'vitest';
import {
  normalize,
  rayCircleIntersection,
  raySegmentIntersection,
  reflect,
} from './geometry.ts';

describe('geometry', () => {
  it('normalize returns upward vector for zero input', () => {
    const v = normalize({ x: 0, y: 0 });
    expect(v).toEqual({ x: 0, y: -1 });
  });

  it('reflect flips horizontal component on vertical wall', () => {
    const dir = { x: 1, y: -1 };
    const reflected = reflect(dir, { x: 1, y: 0 });
    expect(reflected.x).toBeCloseTo(-1);
    expect(reflected.y).toBeCloseTo(-1);
  });

  it('raySegmentIntersection hits vertical wall segment', () => {
    const hit = raySegmentIntersection(
      { x: 100, y: 400 },
      { x: -1, y: 0 },
      { x: 50, y: 0 },
      { x: 50, y: 600 },
    );
    expect(hit).not.toBeNull();
    expect(hit?.point.x).toBeCloseTo(50);
    expect(hit?.point.y).toBeCloseTo(400);
  });

  it('rayCircleIntersection hits circle along ray', () => {
    const hit = rayCircleIntersection(
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 50, y: 0 },
      10,
    );
    expect(hit).not.toBeNull();
    expect(hit?.distance).toBeCloseTo(40);
  });
});
