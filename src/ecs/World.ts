import { Entity } from './Entity';
import type { System } from './System';

/**
 * ECS World — owns all entities and systems.
 * Systems are executed in the order they are registered.
 */
export class World {
  private entities = new Map<number, Entity>();
  private systems: System[] = [];
  private toDestroy: number[] = [];

  // ── Entity management ────────────────────────────────────

  createEntity(): Entity {
    const entity = new Entity();
    this.entities.set(entity.id, entity);
    return entity;
  }

  removeEntity(id: number): void {
    this.toDestroy.push(id);
  }

  getEntity(id: number): Entity | undefined {
    return this.entities.get(id);
  }

  /** Returns all active entities that have all specified component types */
  query(...componentTypes: string[]): Entity[] {
    const result: Entity[] = [];
    for (const entity of this.entities.values()) {
      if (entity.active && entity.hasAll(...componentTypes)) {
        result.push(entity);
      }
    }
    return result;
  }

  /** Returns the first entity with the given tag */
  findByTag(tag: string): Entity | undefined {
    for (const entity of this.entities.values()) {
      if (entity.active && entity.hasTag(tag)) return entity;
    }
    return undefined;
  }

  // ── System management ────────────────────────────────────

  addSystem(system: System): this {
    this.systems.push(system);
    system.onAdd?.(this);
    return this;
  }

  // ── Main loop ────────────────────────────────────────────

  update(dt: number): void {
    for (const system of this.systems) {
      if (system.active !== false) {
        system.update(dt, this);
      }
    }
    this.flushDestroyQueue();
  }

  private flushDestroyQueue(): void {
    for (const id of this.toDestroy) {
      this.entities.delete(id);
    }
    this.toDestroy.length = 0;
  }

  destroy(): void {
    for (const system of this.systems) {
      system.onRemove?.(this);
    }
    this.entities.clear();
    this.systems.length = 0;
  }

  get entityCount(): number { return this.entities.size; }
}
