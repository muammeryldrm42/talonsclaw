import type { World } from './World';

/** Base interface for all systems */
export interface System {
  active?: boolean;
  update(dt: number, world: World): void;
  onAdd?(world: World): void;
  onRemove?(world: World): void;
}
