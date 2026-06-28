import Phaser from 'phaser';

import {
  BACKGROUND_COLOR,
  COLORS,
  COLLECTIBLES,
  FALL_RESET_Y,
  GAME_HEIGHT,
  GAME_WIDTH,
  GOAL,
  PLATFORMS,
  PLAYER_JUMP_SPEED,
  PLAYER_MOVE_SPEED,
  PLAYER_SIZE,
  PLAYER_START,
  TEXTURE_KEYS,
  TOTAL_COLLECTIBLES,
  UI_TEXT_STYLE,
  WORLD_WIDTH
} from '../constants';

type ControlKeys = {
  a: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
  w: Phaser.Input.Keyboard.Key;
  space: Phaser.Input.Keyboard.Key;
  r: Phaser.Input.Keyboard.Key;
};

export class DemoScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private collectibles!: Phaser.Physics.Arcade.StaticGroup;
  private goal!: Phaser.Physics.Arcade.Image;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: ControlKeys;
  private hudText!: Phaser.GameObjects.Text;
  private debugText!: Phaser.GameObjects.Text;
  private completeText!: Phaser.GameObjects.Text;
  private collectedPages = 0;
  private levelComplete = false;

  constructor() {
    super('DemoScene');
  }

  init(): void {
    this.collectedPages = 0;
    this.levelComplete = false;
  }

  preload(): void {
    // 当前阶段不加载外部素材。
  }

  create(): void {
    this.createGeneratedTextures();
    this.createWorld();
    this.createPlayer();
    this.createPlatforms();
    this.createCollectibles();
    this.createGoal();
    this.createInput();
    this.createUi();
    this.createPhysics();
  }

  update(): void {
    this.updateInputDebugText();

    if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
      this.restartLevel();
      return;
    }

    if (this.levelComplete) {
      return;
    }

    this.handlePlayerMovement();

    if (this.player.y > FALL_RESET_Y) {
      this.resetPlayer();
    }
  }

  private createGeneratedTextures(): void {
    const graphics = this.add.graphics();

    this.generateTexture(graphics, TEXTURE_KEYS.player, PLAYER_SIZE.width, PLAYER_SIZE.height, COLORS.player);
    this.generateTexture(graphics, TEXTURE_KEYS.platform, 64, 32, COLORS.platform);
    this.generateTexture(graphics, TEXTURE_KEYS.page, 24, 24, COLORS.page);
    this.generateTexture(graphics, TEXTURE_KEYS.goal, GOAL.width, GOAL.height, COLORS.goal);

    graphics.destroy();
  }

  private generateTexture(
    graphics: Phaser.GameObjects.Graphics,
    key: string,
    width: number,
    height: number,
    color: number
  ): void {
    if (this.textures.exists(key)) {
      return;
    }

    graphics.clear();
    graphics.fillStyle(color, 1);
    graphics.fillRect(0, 0, width, height);
    graphics.generateTexture(key, width, height);
  }

  private createWorld(): void {
    this.physics.resume();
    this.cameras.main.setBackgroundColor(BACKGROUND_COLOR);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT + 200);
  }

  private createPlayer(): void {
    this.player = this.physics.add.sprite(PLAYER_START.x, PLAYER_START.y, TEXTURE_KEYS.player);
    this.player.setCollideWorldBounds(false);

    const body = this.getPlayerBody();
    body.setSize(PLAYER_SIZE.width, PLAYER_SIZE.height);
    body.setOffset(0, 0);

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
  }

  private createPlatforms(): void {
    this.platforms = this.physics.add.staticGroup();

    for (const platformSpec of PLATFORMS) {
      const platform = this.platforms.create(
        platformSpec.x,
        platformSpec.y,
        TEXTURE_KEYS.platform
      ) as Phaser.Physics.Arcade.Image;

      platform.setDisplaySize(platformSpec.width, platformSpec.height);
      platform.refreshBody();
    }
  }

  private createCollectibles(): void {
    this.collectibles = this.physics.add.staticGroup();

    for (const collectibleSpec of COLLECTIBLES) {
      const collectible = this.collectibles.create(
        collectibleSpec.x,
        collectibleSpec.y,
        TEXTURE_KEYS.page
      ) as Phaser.Physics.Arcade.Image;

      collectible.refreshBody();
    }
  }

  private createGoal(): void {
    this.goal = this.physics.add.staticImage(GOAL.x, GOAL.y, TEXTURE_KEYS.goal);
    this.goal.setDisplaySize(GOAL.width, GOAL.height);
    this.goal.refreshBody();
  }

  private createUi(): void {
    this.hudText = this.add.text(24, 20, '', UI_TEXT_STYLE);
    this.hudText.setScrollFactor(0);

    this.debugText = this.add.text(24, 104, '', {
      ...UI_TEXT_STYLE,
      fontSize: '18px'
    });
    this.debugText.setScrollFactor(0);

    this.completeText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, '', {
        ...UI_TEXT_STYLE,
        fontSize: '40px',
        align: 'center'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setVisible(false);

    this.updateHud();
    this.updateInputDebugText();
  }

  private createInput(): void {
    const keyboard = this.input.keyboard;

    if (!keyboard) {
      throw new Error('Keyboard input is required for the demo.');
    }

    this.prepareCanvasFocus();
    this.cursors = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys(
      {
        a: Phaser.Input.Keyboard.KeyCodes.A,
        d: Phaser.Input.Keyboard.KeyCodes.D,
        w: Phaser.Input.Keyboard.KeyCodes.W,
        space: Phaser.Input.Keyboard.KeyCodes.SPACE,
        r: Phaser.Input.Keyboard.KeyCodes.R
      },
      true
    ) as ControlKeys;
  }

  private createPhysics(): void {
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(
      this.player,
      this.collectibles,
      (_player, collectible) => this.collectPage(collectible as Phaser.Physics.Arcade.Image),
      undefined,
      this
    );
    this.physics.add.overlap(this.player, this.goal, () => this.completeLevel(), undefined, this);
  }

  private handlePlayerMovement(): void {
    const body = this.getPlayerBody();
    const movingLeft = this.keys.a.isDown || this.cursors.left.isDown;
    const movingRight = this.keys.d.isDown || this.cursors.right.isDown;
    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.space) ||
      Phaser.Input.Keyboard.JustDown(this.keys.w) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up);
    const canJump = body.blocked.down || body.touching.down;

    if (movingLeft && !movingRight) {
      body.setVelocityX(-PLAYER_MOVE_SPEED);
    } else if (movingRight && !movingLeft) {
      body.setVelocityX(PLAYER_MOVE_SPEED);
    } else {
      body.setVelocityX(0);
    }

    if (jumpPressed && canJump) {
      body.setVelocityY(PLAYER_JUMP_SPEED);
    }
  }

  private prepareCanvasFocus(): void {
    const canvas = this.game.canvas;
    const gameContainer = canvas.parentElement;
    const focusCanvas = (): void => {
      gameContainer?.focus({ preventScroll: true });
      canvas.focus({ preventScroll: true });
    };

    gameContainer?.setAttribute('tabindex', '0');
    canvas.setAttribute('tabindex', '0');
    gameContainer?.style.setProperty('outline', 'none');
    canvas.style.outline = 'none';
    gameContainer?.addEventListener('pointerdown', focusCanvas, true);
    canvas.addEventListener('pointerdown', focusCanvas, true);
    this.input.on('pointerdown', focusCanvas);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gameContainer?.removeEventListener('pointerdown', focusCanvas, true);
      canvas.removeEventListener('pointerdown', focusCanvas, true);
      this.input.off('pointerdown', focusCanvas);
    });
  }

  private collectPage(collectible: Phaser.Physics.Arcade.Image): void {
    if (!collectible.active) {
      return;
    }

    collectible.disableBody(true, true);
    this.collectedPages += 1;
    this.updateHud();
  }

  private completeLevel(): void {
    if (this.levelComplete) {
      return;
    }

    this.levelComplete = true;
    this.physics.pause();
    this.getPlayerBody().setVelocity(0, 0);
    this.updateHud();
    this.completeText
      .setText(`关卡完成\n残页：${this.collectedPages} / ${TOTAL_COLLECTIBLES}\n按 R 重新开始`)
      .setVisible(true);
  }

  private resetPlayer(): void {
    this.player.setPosition(PLAYER_START.x, PLAYER_START.y);
    this.getPlayerBody().setVelocity(0, 0);
  }

  private restartLevel(): void {
    this.input.keyboard?.resetKeys();
    this.scene.restart();
  }

  private updateHud(): void {
    this.hudText.setText(
      [
        '一跃千年：古建奇旅 - Demo',
        `残页：${this.collectedPages} / ${TOTAL_COLLECTIBLES}`,
        '操作：A/D 或方向键移动，Space 跳跃，R 重置'
      ].join('\n')
    );
  }

  private updateInputDebugText(): void {
    this.debugText.setText(
      [
        `按键检测：A ${this.formatKeyState(this.keys.a)} | D ${this.formatKeyState(this.keys.d)}`,
        `Space ${this.formatKeyState(this.keys.space)} | R ${this.formatKeyState(this.keys.r)}`
      ].join('\n')
    );
  }

  private formatKeyState(key: Phaser.Input.Keyboard.Key): string {
    return key.isDown ? '按下' : '未按';
  }

  private getPlayerBody(): Phaser.Physics.Arcade.Body {
    return this.player.body as Phaser.Physics.Arcade.Body;
  }
}
