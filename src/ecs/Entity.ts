import type { Component } from './Component';

let _nextId = 1;

export class Entity {
  readonly id: number;
  private components = new Map<string, Component>();
  public active = true;
  public tags = new Set<string>();

  constructor() {
    this.id = _nextId++;
  }

  add<T extends Component>(component: T): this {
    this.components.set(component.type, component);
    return this;
  }

  get<T extends Component>(type: string): T {
    const c = this.components.get(type);
    if (!c) throw new Error(`Entity ${this.id} missing component: ${type}`);
    return c as T;
  }

  tryGet<T extends Component>(type: string): T | undefined {
    return this.components.get(type) as T | undefined;
  }

  has(type: string): boolean {
    return this.components.has(type);
  }

  remove(type: string): void {
    this.components.delete(type);
  }

  hasAll(...types: string[]): boolean {
    return types.every(t => this.components.has(t));
  }

  hasTag(tag: string): boolean {
    return this.tags.has(tag);
  }

  addTag(tag: string): this {
    this.tags.add(tag);
    return this;
  }

  destroy(): void {
    this.active = false;
  }
}

/** Reset ID counter — useful in tests */
export function resetEntityIds(): void {
  _nextId = 1;
}
