/** Typed event bus for decoupled system communication */

type EventMap = Record<string, unknown>;
type Handler<T> = (payload: T) => void;

export class EventBus<Events extends EventMap> {
  private handlers: Partial<{ [K in keyof Events]: Set<Handler<Events[K]>> }> = {};

  on<K extends keyof Events>(event: K, handler: Handler<Events[K]>): () => void {
    if (!this.handlers[event]) {
      this.handlers[event] = new Set();
    }
    this.handlers[event]!.add(handler);
    // Return unsubscribe function
    return () => this.off(event, handler);
  }

  off<K extends keyof Events>(event: K, handler: Handler<Events[K]>): void {
    this.handlers[event]?.delete(handler);
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    this.handlers[event]?.forEach(h => h(payload));
  }

  clear(): void {
    this.handlers = {};
  }
}

/** Global game events */
export interface GameEvents {
  'player:jump': { entityId: number };
  'player:land': { entityId: number };
  'player:attack': { entityId: number; type: 'sword' | 'gun' | 'magic' };
  'player:hurt': { entityId: number; damage: number; hp: number };
  'player:died': { entityId: number };
  'player:levelUp': { level: number };
  'entity:killed': { entityId: number; byEntityId: number };
  'pickup:collected': { entityId: number; type: string; value: number };
  'scene:change': { name: string };
  'score:add': { amount: number };
}

export const globalBus = new EventBus<GameEvents>();
