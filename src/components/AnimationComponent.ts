import type { Component } from '../ecs/Component';

export interface AnimationFrame {
  /** Index into the sprite sheet */
  frameX: number;
  frameY: number;
  /** Duration of this frame in ms */
  duration: number;
}

export interface AnimationClip {
  name: string;
  frames: AnimationFrame[];
  loop: boolean;
}

export interface AnimationComponent extends Component {
  readonly type: 'animation';
  clips: Map<string, AnimationClip>;
  currentClip: string;
  currentFrameIndex: number;
  elapsed: number;
  /** Set to true when a non-looping clip finishes */
  finished: boolean;
  /** If set, switches to this clip when the current one finishes */
  nextClip: string | null;
}

export function createAnimation(clips: AnimationClip[]): AnimationComponent {
  const clipMap = new Map(clips.map(c => [c.name, c]));
  return {
    type: 'animation',
    clips: clipMap,
    currentClip: clips[0]?.name ?? '',
    currentFrameIndex: 0,
    elapsed: 0,
    finished: false,
    nextClip: null,
  };
}

/** Helper to define a simple horizontal strip of frames */
export function stripClip(
  name: string,
  row: number,
  count: number,
  frameDuration: number,
  loop = true,
): AnimationClip {
  return {
    name,
    loop,
    frames: Array.from({ length: count }, (_, i) => ({
      frameX: i,
      frameY: row,
      duration: frameDuration,
    })),
  };
}
