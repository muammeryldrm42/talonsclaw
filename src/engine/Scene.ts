import type { Engine } from './Engine';

export interface Scene {
  /** Set by Engine.addScene() */
  engine: Engine;
  onEnter?(): Promise<void> | void;
  onExit?():  Promise<void> | void;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D): void;
}
