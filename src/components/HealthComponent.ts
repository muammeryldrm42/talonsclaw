import type { Component } from '../ecs/Component';

export interface HealthComponent extends Component {
  readonly type: 'health';
  current: number;
  max: number;
  /** Invincibility frames after being hit (in ms) */
  invincibleMs: number;
  /** Elapsed invincibility time */
  invincibleElapsed: number;
  isDead: boolean;
}

export function createHealth(max: number): HealthComponent {
  return {
    type: 'health',
    current: max,
    max,
    invincibleMs: 1200,
    invincibleElapsed: 0,
    isDead: false,
  };
}

export function takeDamage(health: HealthComponent, amount: number): boolean {
  if (health.invincibleElapsed < health.invincibleMs) return false;
  health.current = Math.max(0, health.current - amount);
  health.invincibleElapsed = 0;
  if (health.current === 0) health.isDead = true;
  return true;
}

export function healHealth(health: HealthComponent, amount: number): void {
  health.current = Math.min(health.max, health.current + amount);
}
