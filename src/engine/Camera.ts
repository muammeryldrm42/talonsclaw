import { Vector2 } from '../utils/Vector2';

export interface CameraOptions {
  viewportWidth: number;
  viewportHeight: number;
  worldWidth: number;
  worldHeight: number;
  /** Lerp factor for smooth follow (0–1 per frame) */
  followSpeed: number;
  /** Deadzone before camera starts moving */
  deadzone: { x: number; y: number };
}

export class Camera {
  private _position: Vector2;
  private target: Vector2 | null = null;
  public shake = 0;
  private shakeElapsed = 0;

  constructor(private options: CameraOptions) {
    this._position = new Vector2(0, 0);
  }

  /** World position the camera's top-left corner is at */
  get position(): Vector2 { return this._position; }

  follow(worldPos: Vector2): void {
    this.target = worldPos;
  }

  update(dt: number): void {
    if (!this.target) return;

    const { viewportWidth, viewportHeight, worldWidth, worldHeight, followSpeed } = this.options;

    // Desired center on target
    const desiredX = this.target.x - viewportWidth  / 2;
    const desiredY = this.target.y - viewportHeight / 2;

    // Smooth follow
    this._position.x += (desiredX - this._position.x) * followSpeed * dt * 60;
    this._position.y += (desiredY - this._position.y) * followSpeed * dt * 60;

    // Clamp to world bounds
    this._position.x = Math.max(0, Math.min(worldWidth  - viewportWidth,  this._position.x));
    this._position.y = Math.max(0, Math.min(worldHeight - viewportHeight, this._position.y));

    // Shake
    if (this.shake > 0) {
      this.shakeElapsed += dt;
      this.shake = Math.max(0, this.shake - dt * 60);
    }
  }

  /** Apply camera transform to canvas context */
  begin(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    const shakeX = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 2 : 0;
    const shakeY = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 2 : 0;
    ctx.translate(
      -Math.round(this._position.x) + shakeX,
      -Math.round(this._position.y) + shakeY,
    );
  }

  end(ctx: CanvasRenderingContext2D): void {
    ctx.restore();
  }

  /** Convert screen coordinates to world coordinates */
  screenToWorld(screenX: number, screenY: number): Vector2 {
    return new Vector2(screenX + this._position.x, screenY + this._position.y);
  }

  /** Trigger a camera shake */
  triggerShake(intensity: number): void {
    this.shake = Math.max(this.shake, intensity);
  }
}
