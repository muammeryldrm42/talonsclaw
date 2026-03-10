import type { Scene } from '../engine/Scene';
import type { Engine } from '../engine/Engine';
import { World } from '../ecs/World';
import { Camera } from '../engine/Camera';
import { TileMap } from '../tilemap/TileMap';
import { PhysicsSystem } from '../systems/PhysicsSystem';
import { InputSystem } from '../systems/InputSystem';
import { AnimationSystem } from '../systems/AnimationSystem';
import { EnemyAISystem } from '../systems/EnemyAISystem';
import { RenderSystem } from '../systems/RenderSystem';
import { createPlayerEntity } from '../entities/Player';
import { createEnemyEntity } from '../entities/Enemy';
import { createPickupEntity } from '../entities/Pickup';
import { globalBus } from '../utils/EventBus';
import { LEVEL_1 } from '../levels/level1';

export class GameScene implements Scene {
  engine!: Engine;
  private world!: World;
  private camera!: Camera;
  private tileMap!: TileMap;

  // HUD state
  private score = 0;
  private gems  = 0;

  async onEnter(): Promise<void> {
    this.engine.audio.init();

    this.tileMap = new TileMap(LEVEL_1);

    this.camera = new Camera({
      viewportWidth:  this.engine.canvas.width,
      viewportHeight: this.engine.canvas.height,
      worldWidth:  this.tileMap.pixelWidth,
      worldHeight: this.tileMap.pixelHeight,
      followSpeed: 0.12,
      deadzone: { x: 80, y: 60 },
    });

    this.world = new World();

    // Register systems (order matters!)
    this.world
      .addSystem(new InputSystem(this.engine.input, this.engine.audio))
      .addSystem(new PhysicsSystem(this.tileMap))
      .addSystem(new AnimationSystem())
      .addSystem(new EnemyAISystem())
      .addSystem(new RenderSystem(
        this.engine.ctx,
        this.camera,
        this.engine.assets,
        this.tileMap,
      ));

    // Spawn player
    const player = createPlayerEntity(this.world, 200, 200);
    this.camera.follow(player.get('transform').position);

    // Spawn enemies from level data
    for (const spawn of LEVEL_1.enemySpawns ?? []) {
      createEnemyEntity(
        this.world,
        spawn.type,
        spawn.x,
        spawn.y,
        spawn.patrolLeft,
        spawn.patrolRight,
      );
    }

    // Spawn pickups
    for (const spawn of LEVEL_1.pickupSpawns ?? []) {
      createPickupEntity(this.world, spawn.type, spawn.x, spawn.y);
    }

    // Listen for game events
    globalBus.on('score:add', ({ amount }) => { this.score += amount; });
    globalBus.on('pickup:collected', ({ type, value }) => {
      if (type.startsWith('gem')) this.gems++;
      this.score += value;
    });
    globalBus.on('player:died', () => {
      setTimeout(() => this.engine.requestSceneChange('gameover'), 1500);
    });
  }

  update(dt: number): void {
    this.camera.update(dt);
    this.world.update(dt);

    if (this.engine.input.isJustPressed('pause')) {
      this.engine.requestSceneChange('menu');
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Background
    ctx.fillStyle = '#1a0e2e';
    ctx.fillRect(0, 0, this.engine.canvas.width, this.engine.canvas.height);

    // World (camera + tilemap + sprites) rendered by RenderSystem via world.update
    // HUD rendered in screen space (after camera)
    this.renderHUD(ctx);
  }

  private renderHUD(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#c8a84b';
    ctx.fillText(`⚔  ${this.score}`, 12, 22);
    ctx.fillText(`💎 ${this.gems}`, 120, 22);
    ctx.fillText(`FPS: ${this.engine.fps}`, this.engine.canvas.width - 70, 22);
    ctx.restore();
  }
}
