import type { Component } from '../ecs/Component';

export type WeaponType = 'sword' | 'pistol' | 'magic';

export interface PlayerComponent extends Component {
  readonly type: 'player';
  score: number;
  gems: number;
  level: number;

  // Movement state
  isRunning: boolean;
  isCrouching: boolean;
  isAttacking: boolean;
  attackCooldownMs: number;
  attackElapsed: number;
  jumpCount: number;
  maxJumps: number;
  coyoteTimeMs: number;   // grace period after walking off ledge
  coyoteElapsed: number;
  jumpBufferMs: number;   // buffer for pressing jump slightly early
  jumpBufferElapsed: number;

  // Weapons
  activeWeapon: WeaponType;
  ammo: Record<WeaponType, number>;
  shootCooldownMs: number;
  shootElapsed: number;
}

export function createPlayer(): PlayerComponent {
  return {
    type: 'player',
    score: 0,
    gems: 0,
    level: 1,
    isRunning: false,
    isCrouching: false,
    isAttacking: false,
    attackCooldownMs: 350,
    attackElapsed: 350,
    jumpCount: 0,
    maxJumps: 2,
    coyoteTimeMs: 100,
    coyoteElapsed: 0,
    jumpBufferMs: 120,
    jumpBufferElapsed: 0,
    activeWeapon: 'sword',
    ammo: { sword: Infinity, pistol: 20, magic: 5 },
    shootCooldownMs: 250,
    shootElapsed: 250,
  };
}
