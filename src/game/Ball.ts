import type { ColorId } from '../utils/colors.ts';

export interface Ball {
  colorId: ColorId;
  x: number;
  y: number;
  radius: number;
}

export interface FallingBall extends Ball {
  vy: number;
}

export function createBall(
  colorId: ColorId,
  x: number,
  y: number,
  radius: number,
): Ball {
  return { colorId, x, y, radius };
}
