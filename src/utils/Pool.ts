/**
 * Generic Object Pool — avoids GC pressure in hot paths.
 * Used for bullets, particles, pickups, etc.
 */
export class Pool<T> {
  private pool: T[] = [];
  private active: Set<T> = new Set();

  constructor(
    private readonly factory: () => T,
    private readonly reset: (obj: T) => void,
    private readonly initialSize = 32,
  ) {
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(factory());
    }
  }

  /** Acquire an object from the pool (creates a new one if empty) */
  acquire(): T {
    const obj = this.pool.pop() ?? this.factory();
    this.active.add(obj);
    return obj;
  }

  /** Return an object to the pool */
  release(obj: T): void {
    if (!this.active.has(obj)) return;
    this.active.delete(obj);
    this.reset(obj);
    this.pool.push(obj);
  }

  /** Release all active objects at once */
  releaseAll(): void {
    for (const obj of this.active) {
      this.reset(obj);
      this.pool.push(obj);
    }
    this.active.clear();
  }

  get activeCount(): number { return this.active.size; }
  get pooledCount(): number { return this.pool.length; }

  forEach(fn: (obj: T) => void): void {
    this.active.forEach(fn);
  }

  filter(fn: (obj: T) => boolean): T[] {
    return [...this.active].filter(fn);
  }
}
