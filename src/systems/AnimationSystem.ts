import type { System } from '../ecs/System';
import type { World } from '../ecs/World';
import type { AnimationComponent } from '../components/AnimationComponent';
import type { SpriteComponent } from '../components/SpriteComponent';
import type { PhysicsComponent } from '../components/PhysicsComponent';
import type { PlayerComponent } from '../components/PlayerComponent';

export class AnimationSystem implements System {
  update(dt: number, world: World): void {
    // ── Advance animation frames ──────────────────────────
    const animated = world.query('animation', 'sprite');

    for (const entity of animated) {
      const anim   = entity.get<AnimationComponent>('animation');
      const sprite = entity.get<SpriteComponent>('sprite');

      const clip = anim.clips.get(anim.currentClip);
      if (!clip || clip.frames.length === 0) continue;

      anim.elapsed += dt * 1000;

      const frame = clip.frames[anim.currentFrameIndex];
      if (!frame) continue;

      if (anim.elapsed >= frame.duration) {
        anim.elapsed -= frame.duration;
        anim.currentFrameIndex++;

        if (anim.currentFrameIndex >= clip.frames.length) {
          if (clip.loop) {
            anim.currentFrameIndex = 0;
          } else {
            anim.currentFrameIndex = clip.frames.length - 1;
            anim.finished = true;
            if (anim.nextClip) {
              anim.currentClip = anim.nextClip;
              anim.nextClip = null;
              anim.finished = false;
              anim.currentFrameIndex = 0;
            }
          }
        }
      }

      const current = clip.frames[anim.currentFrameIndex];
      if (current) {
        sprite.frameX = current.frameX;
        sprite.frameY = current.frameY;
      }
    }

    // ── Player animation state machine ───────────────────
    const players = world.query('animation', 'physics', 'player');

    for (const entity of players) {
      const anim   = entity.get<AnimationComponent>('animation');
      const phy    = entity.get<PhysicsComponent>('physics');
      const player = entity.get<PlayerComponent>('player');

      let desired: string;

      if (player.isAttacking) {
        desired = 'attack';
      } else if (!phy.onGround) {
        desired = phy.velocity.y < 0 ? 'jump' : 'fall';
      } else if (player.isCrouching) {
        desired = 'crouch';
      } else if (Math.abs(phy.velocity.x) > 10) {
        desired = phy.isRunning ? 'run' : 'walk';
      } else {
        desired = 'idle';
      }

      if (anim.currentClip !== desired && anim.clips.has(desired)) {
        anim.currentClip       = desired;
        anim.currentFrameIndex = 0;
        anim.elapsed           = 0;
        anim.finished          = false;
      }
    }
  }
}
