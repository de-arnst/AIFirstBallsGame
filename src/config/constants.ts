export const CANVAS_WIDTH = 450;
export const CANVAS_HEIGHT = 800;

export const PLAY_AREA_RATIO = 0.65;
export const PLAY_AREA_HEIGHT = CANVAS_HEIGHT * PLAY_AREA_RATIO;
export const SHOOT_AREA_TOP = PLAY_AREA_HEIGHT;

export const BALL_RADIUS = 18;
export const NEXT_BALL_SCALE = 0.7;
export const ROW_HEIGHT = BALL_RADIUS * Math.sqrt(3);

export const BALL_SPEED = 900;
export const MAX_BOUNCES = 8;
export const MIN_CLUSTER_SIZE = 3;
export const GRAVITY = 1800;
export const GRID_FILL_RATIO = 0.88;

export const COLOR_PALETTE = [
  '#e74c3c',
  '#3498db',
  '#2ecc71',
  '#f1c40f',
  '#9b59b6',
  '#e67e22',
] as const;

export const DB_NAME = 'AIFirstBallsGame';
export const DB_STORE = 'images';
export const IMAGE_KEY = 'userBackground';
export const MAX_IMAGE_SIZE = 1920;
