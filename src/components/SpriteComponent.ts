import type { Component } from '../ecs/Component';

export interface SpriteComponent extends Component {
  readonly type: 'sprite';
  /** Key into AssetManager's image cache */
  textureKey: string;
  /** Frame size on the sprite sheet */
  frameWidth: number;
  frameHeight: number;
  /** Current frame (set by AnimationSystem) */
  frameX: number;
  frameY: number;
  /** Render offset from the entity's transform position */
  offsetX: number;
  offsetY: number;
  /** z-depth for render sorting */
  zIndex: number;
  visible: boolean;
  /** 0–1 alpha */
  alpha: number;
  /** Optional tint color (CSS color string) */
  tint: string | null;
}

export function createSprite(
  textureKey: string,
  frameWidth: number,
  frameHeight: number,
  options: Partial<Omit<SpriteComponent, 'type' | 'textureKey' | 'frameWidth' | 'frameHeight'>> = {},
): SpriteComponent {
  return {
    type: 'sprite',
    textureKey,
    frameWidth,
    frameHeight,
    frameX: 0,
    frameY: 0,
    offsetX: 0,
    offsetY: 0,
    zIndex: 0,
    visible: true,
    alpha: 1,
    tint: null,
    ...options,
  };
}
