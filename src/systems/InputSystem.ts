import type { System } from '../ecs/System';
import type { World } from '../ecs/World';
import type { InputManager } from '../engine/InputManager';
import type { AudioManager } from '../engine/AudioManager';
import type { TransformComponent } from '../components/TransformComponent';
import type { PhysicsComponent } from '../components/PhysicsComponent';
import type { PlayerComponent } from '../components/PlayerComponent';
import { globalBus } from '../utils/EventBus';

const WALK_SPEED = 180;
const RUN_SPEED  = 280;
const JUMP_FORCE = -560;

export class InputSystem implements System {
  constructor(
    private input: InputManager,
    private audio: AudioManager,
  ) {}

  update(dt: number, world: World): void {
    const entities = world.query('transform', 'physics', 'player');

    for (const entity of entities) {
      const tf     = entity.get<TransformComponent>('transform');
      const phy    = entity.get<PhysicsComponent>('physics');
      const player = entity.get<PlayerComponent>('player');

      // ── Timers ────────────────────────────────────────────
      player.attackElapsed += dt * 1000;
      player.shootElapsed  += dt * 1000;

      // Coyote time — track when player leaves ground
      if (!phy.onGround) {
        player.coyoteElapsed += dt * 1000;
      } else {
        player.coyoteElapsed = 0;
        player.jumpCount = 0;
      }

      // Jump buffer
      if (this.input.isJustPressed('jump')) {
        player.jumpBufferElapsed = 0;
      } else {
        player.jumpBufferElapsed += dt * 1000;
      }

      // ── Crouch ────────────────────────────────────────────
      player.isCrouching = this.input.isHeld('crouch') && phy.onGround;

      // ── Horizontal movement ───────────────────────────────
      const speed = this.input.isHeld('run') ? RUN_SPEED : WALK_SPEED;

      if (!player.isCrouching) {
        if (this.input.isHeld('moveLeft')) {
          phy.velocity.x = -speed;
          tf.scaleX = -1;
        } else if (this.input.isHeld('moveRight')) {
          phy.velocity.x = speed;
          tf.scaleX = 1;
        }
      }

      // ── Jump ──────────────────────────────────────────────
      const canCoyote = player.coyoteElapsed < player.coyoteTimeMs;
      const hasBuffer = player.jumpBufferElapsed < player.jumpBufferMs;
      const canDouble = player.jumpCount < player.maxJumps;

      if (hasBuffer && (canCoyote || canDouble)) {
        phy.velocity.y = JUMP_FORCE;
        player.jumpCount++;
        player.jumpBufferElapsed = player.jumpBufferMs; // consume buffer
        this.audio.synthJump();
        globalBus.emit('player:jump', { entityId: entity.id });
      }

      // Variable jump height — release early to cut jump short
      if (this.input.isJustReleased('jump') && phy.velocity.y < 0) {
        phy.velocity.y *= 0.5;
      }

      // ── Attack ────────────────────────────────────────────
      if (this.input.isJustPressed('attack') &&
          player.attackElapsed >= player.attackCooldownMs) {
        player.isAttacking = true;
        player.attackElapsed = 0;
        this.audio.synthAttack();
        globalBus.emit('player:attack', { entityId: entity.id, type: 'sword' });
      } else {
        player.isAttacking = false;
      }

      // ── Shoot ─────────────────────────────────────────────
      if (this.input.isJustPressed('shoot') &&
          player.shootElapsed >= player.shootCooldownMs &&
          player.ammo.pistol > 0) {
        player.shootElapsed = 0;
        player.ammo.pistol--;
        this.audio.synthShoot();
        globalBus.emit('player:attack', { entityId: entity.id, type: 'gun' });
        // Spawn projectile handled by ProjectileSpawnSystem (TODO)
      }
    }
  }
}
