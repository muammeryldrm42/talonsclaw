import { AssetManager } from './AssetManager';
import { AudioManager } from './AudioManager';
import { InputManager } from './InputManager';
import type { Scene } from './Scene';

export interface EngineConfig {
  canvas: HTMLCanvasElement;
  targetFPS?: number;
  /** Max dt cap to prevent spiral of death on tab focus */
  maxDeltaMs?: number;
}

/**
 * Engine — the main game loop and service locator.
 * Owns the canvas, manages scenes, and drives the update/render cycle.
 */
export class Engine {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly assets: AssetManager;
  readonly audio: AudioManager;
  readonly input: InputManager;

  private scenes = new Map<string, Scene>();
  private currentScene: Scene | null = null;
  private pendingScene: string | null = null;
  private running = false;
  private lastTime = 0;
  private readonly maxDeltaMs: number;

  // Performance stats
  private _fps = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  get fps(): number { return this._fps; }

  constructor(config: EngineConfig) {
    this.canvas = config.canvas;
    this.ctx = this.canvas.getContext('2d')!;
    this.maxDeltaMs = config.maxDeltaMs ?? 50;

    this.assets = new AssetManager();
    this.audio  = new AudioManager(this.assets);
    this.input  = new InputManager();

    // Pixel-crisp rendering
    this.ctx.imageSmoothingEnabled = false;
  }

  addScene(name: string, scene: Scene): this {
    scene.engine = this;
    this.scenes.set(name, scene);
    return this;
  }

  async start(initialScene: string): Promise<void> {
    await this.switchScene(initialScene);
    this.running = true;
    requestAnimationFrame(this.loop);
  }

  async switchScene(name: string): Promise<void> {
    const next = this.scenes.get(name);
    if (!next) throw new Error(`Scene not found: ${name}`);

    if (this.currentScene) {
      await this.currentScene.onExit?.();
    }

    this.currentScene = next;
    await this.currentScene.onEnter?.();
  }

  requestSceneChange(name: string): void {
    this.pendingScene = name;
  }

  stop(): void {
    this.running = false;
    this.input.destroy();
  }

  private loop = (timestamp: number): void => {
    if (!this.running) return;

    const rawDt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    const dt = Math.min(rawDt, this.maxDeltaMs / 1000);

    // FPS counter
    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 1) {
      this._fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    // Update
    if (this.currentScene) {
      this.currentScene.update(dt);
    }

    // Handle pending scene switch (after update, before render)
    if (this.pendingScene) {
      const name = this.pendingScene;
      this.pendingScene = null;
      void this.switchScene(name);
    }

    // Render
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.currentScene) {
      this.currentScene.render(this.ctx);
    }

    this.input.flush();
    requestAnimationFrame(this.loop);
  };
}
