import type { Component } from '../ecs/Component';
import { Vector2 } from '../utils/Vector2';

export interface PhysicsComponent extends Component {
  readonly type: 'physics';
  velocity: Vector2;
  acceleration: Vector2;
  /** Width and height of the AABB collider */
  width: number;
  height: number;
  /** Gravity multiplier (0 = floating, 1 = normal, 2 = heavy) */
  gravityScale: number;
  onGround: boolean;
  onPlatform: boolean;
  /** Entity below (for one-way platforms) */
  standingOnId: number | null;
  /** Maximum fall speed */
  maxFallSpeed: number;
  /** Horizontal drag (0–1, applied each frame) */
  friction: number;
  /** Can be pushed by physics? */
  isKinematic: boolean;
}

export function createPhysics(width: number, height: number): PhysicsComponent {
  return {
    type: 'physics',
    velocity: Vector2.zero(),
    acceleration: Vector2.zero(),
    width,
    height,
    gravityScale: 1,
    onGround: false,
    onPlatform: false,
    standingOnId: null,
    maxFallSpeed: 900,
    friction: 0.85,
    isKinematic: false,
  };
}
