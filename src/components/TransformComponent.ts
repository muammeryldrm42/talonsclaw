import type { Component } from '../ecs/Component';
import { Vector2 } from '../utils/Vector2';

export interface TransformComponent extends Component {
  readonly type: 'transform';
  position: Vector2;
  /** Scale: 1 = right-facing, -1 = left-facing */
  scaleX: number;
  scaleY: number;
  rotation: number; // radians
}

export function createTransform(x = 0, y = 0): TransformComponent {
  return {
    type: 'transform',
    position: new Vector2(x, y),
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
  };
}
