import type { Component } from '../ecs/Component';

export type ProjectileType = 'bullet' | 'magic_bolt' | 'enemy_shot';

export interface ProjectileComponent extends Component {
  readonly type: 'projectile';
  projectileType: ProjectileType;
  ownerEntityId: number;
  damage: number;
  /** Remaining lifetime in ms */
  lifetimeMs: number;
  elapsed: number;
  /** Has this projectile hit something? */
  spent: boolean;
  /** Pierces through enemies? */
  piercing: boolean;
}

export function createProjectile(
  type: ProjectileType,
  ownerEntityId: number,
  damage: number,
  lifetimeMs = 1500,
): ProjectileComponent {
  return {
    type: 'projectile',
    projectileType: type,
    ownerEntityId,
    damage,
    lifetimeMs,
    elapsed: 0,
    spent: false,
    piercing: type === 'magic_bolt',
  };
}
