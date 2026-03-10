import type { Component } from '../ecs/Component';

export type PickupType =
  | 'gem_red'
  | 'gem_green'
  | 'gem_blue'
  | 'gem_purple'
  | 'health_potion'
  | 'ammo_pistol'
  | 'ammo_magic'
  | 'powerup_speed'
  | 'powerup_invincible'
  | 'treasure_chest';

export interface PickupComponent extends Component {
  readonly type: 'pickup';
  pickupType: PickupType;
  value: number;
  /** Floating bob animation */
  bobOffset: number;
  bobElapsed: number;
  /** Magnetic pull toward player when close */
  magnetRange: number;
  collected: boolean;
}

const VALUE_MAP: Record<PickupType, number> = {
  gem_red:           100,
  gem_green:         200,
  gem_blue:          300,
  gem_purple:        500,
  health_potion:     25,
  ammo_pistol:       10,
  ammo_magic:        3,
  powerup_speed:     0,
  powerup_invincible:0,
  treasure_chest:    1000,
};

export function createPickup(pickupType: PickupType): PickupComponent {
  return {
    type: 'pickup',
    pickupType,
    value: VALUE_MAP[pickupType],
    bobOffset: 0,
    bobElapsed: Math.random() * Math.PI * 2,
    magnetRange: 80,
    collected: false,
  };
}
