import Phaser from 'phaser';

import {
  BACKGROUND_COLOR,
  GAME_HEIGHT,
  GAME_WIDTH,
  GRAVITY_Y
} from './constants';
import { DemoScene } from './scenes/DemoScene';

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: BACKGROUND_COLOR,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: GRAVITY_Y },
      debug: false
    }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [DemoScene]
};
