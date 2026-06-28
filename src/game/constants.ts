import type { PointSpec, RectSpec } from './types';

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const WORLD_WIDTH = 2400;
export const GRAVITY_Y = 900;
export const FALL_RESET_Y = 760;
export const BACKGROUND_COLOR = '#dff3ff';

export const PLAYER_SIZE = {
  width: 40,
  height: 56
} as const;

export const PLAYER_START: PointSpec = {
  x: 100,
  y: 520
};

export const PLAYER_MOVE_SPEED = 260;
export const PLAYER_JUMP_SPEED = -520;

export const TEXTURE_KEYS = {
  player: 'demo-player',
  platform: 'demo-platform',
  page: 'demo-page',
  goal: 'demo-goal'
} as const;

export const COLORS = {
  player: 0x2563eb,
  platform: 0x6b7280,
  page: 0xfbbf24,
  goal: 0xfacc15
} as const;

export const PLATFORMS: RectSpec[] = [
  { x: 520, y: 680, width: 1040, height: 80 },
  { x: 1800, y: 680, width: 1200, height: 80 },
  { x: 430, y: 570, width: 220, height: 32 },
  { x: 730, y: 490, width: 220, height: 32 },
  { x: 1030, y: 570, width: 240, height: 32 },
  { x: 1320, y: 520, width: 220, height: 32 },
  { x: 1600, y: 440, width: 220, height: 32 },
  { x: 2000, y: 560, width: 280, height: 32 }
];

export const COLLECTIBLES: PointSpec[] = [
  { x: 430, y: 520 },
  { x: 1320, y: 470 },
  { x: 2000, y: 510 }
];

export const GOAL: RectSpec = {
  x: 2140,
  y: 504,
  width: 40,
  height: 80
};

export const TOTAL_COLLECTIBLES = COLLECTIBLES.length;

export const UI_TEXT_STYLE = {
  fontFamily: 'Arial, "Microsoft YaHei", sans-serif',
  fontSize: '20px',
  color: '#1f2937'
} as const;
