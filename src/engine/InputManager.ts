/**
 * InputManager — tracks keyboard and gamepad state.
 * Call `flush()` at the end of each frame to clear "just pressed/released" state.
 */

export type GameAction =
  | 'moveLeft'
  | 'moveRight'
  | 'jump'
  | 'crouch'
  | 'attack'
  | 'shoot'
  | 'magic'
  | 'run'
  | 'pause'
  | 'interact';

const ACTION_BINDINGS: Record<GameAction, string[]> = {
  moveLeft:  ['ArrowLeft',  'KeyA'],
  moveRight: ['ArrowRight', 'KeyD'],
  jump:      ['ArrowUp',    'KeyW', 'Space'],
  crouch:    ['ArrowDown',  'KeyS'],
  attack:    ['KeyZ',       'KeyJ'],
  shoot:     ['KeyX',       'KeyK'],
  magic:     ['KeyC',       'KeyL'],
  run:       ['ShiftLeft',  'ShiftRight'],
  pause:     ['Escape',     'KeyP'],
  interact:  ['KeyE',       'Enter'],
};

export class InputManager {
  private held     = new Set<string>();
  private justDown = new Set<string>();
  private justUp   = new Set<string>();

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup',   this.onKeyUp);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!this.held.has(e.code)) {
      this.justDown.add(e.code);
    }
    this.held.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.held.delete(e.code);
    this.justUp.add(e.code);
  };

  isHeld(action: GameAction): boolean {
    return ACTION_BINDINGS[action].some(k => this.held.has(k));
  }

  isJustPressed(action: GameAction): boolean {
    return ACTION_BINDINGS[action].some(k => this.justDown.has(k));
  }

  isJustReleased(action: GameAction): boolean {
    return ACTION_BINDINGS[action].some(k => this.justUp.has(k));
  }

  /** Clear per-frame state. Call at end of each game loop tick. */
  flush(): void {
    this.justDown.clear();
    this.justUp.clear();
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup',   this.onKeyUp);
  }
}
