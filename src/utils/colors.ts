import { COLOR_PALETTE } from '../config/constants.ts';

export type ColorId = number;

export function getColorHex(colorId: ColorId): string {
  return COLOR_PALETTE[colorId % COLOR_PALETTE.length] ?? COLOR_PALETTE[0];
}

export function randomColorId(max = COLOR_PALETTE.length): ColorId {
  return Math.floor(Math.random() * max);
}

export function pickRandomFromSet(colors: Set<ColorId>): ColorId {
  if (colors.size === 0) {
    return randomColorId();
  }
  const arr = [...colors];
  return arr[Math.floor(Math.random() * arr.length)]!;
}
