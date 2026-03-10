import type { System } from '../ecs/System';
import type { World } from '../ecs/World';
import type { TileMap } from '../tilemap/TileMap';
import type { TransformComponent } from '../components/TransformComponent';
import type { PhysicsComponent } from '../components/PhysicsComponent';
import { Rectangle } from '../utils/Rectangle';
import { GRAVITY } from '../physics/PhysicsWorld';

export class PhysicsSystem implements System {
  constructor(private tileMap: TileMap) {}

  update(dt: number, world: World): void {
    const entities = world.query('transform', 'physics');

    for (const entity of entities) {
      const tf  = entity.get<TransformComponent>('transform');
      const phy = entity.get<PhysicsComponent>('physics');

      if (phy.isKinematic) continue;

      // ── Apply gravity ─────────────────────────────────────
      phy.velocity.y += GRAVITY * phy.gravityScale * dt;
      phy.velocity.y  = Math.min(phy.velocity.y, phy.maxFallSpeed);

      // ── Integrate velocity ────────────────────────────────
      tf.position.x += phy.velocity.x * dt;
      tf.position.y += phy.velocity.y * dt;

      // ── Tile collision ────────────────────────────────────
      phy.onGround   = false;
      phy.onPlatform = false;
      phy.standingOnId = null;

      const bounds = new Rectangle(
        tf.position.x,
        tf.position.y,
        phy.width,
        phy.height,
      );

      const tiles = this.tileMap.getSolidTilesIn(bounds.expand(2));

      for (const { rect, oneWay } of tiles) {
        const overlap = bounds.getOverlap(rect);
        if (!overlap) continue;

        if (oneWay) {
          // Only collide when falling from above
          if (phy.velocity.y > 0 && bounds.bottom - phy.velocity.y * dt <= rect.top + 2) {
            tf.position.y = rect.top - phy.height;
            phy.velocity.y = 0;
            phy.onGround   = true;
            phy.onPlatform = true;
          }
          continue;
        }

        // Resolve by smallest overlap axis
        if (overlap.x < overlap.y) {
          // Horizontal
          const dir = tf.position.x + phy.width / 2 < rect.centerX ? -1 : 1;
          tf.position.x += overlap.x * dir;
          phy.velocity.x = 0;
        } else {
          // Vertical
          const dir = tf.position.y + phy.height / 2 < rect.centerY ? -1 : 1;
          tf.position.y += overlap.y * dir;
          if (dir === -1) {
            // Landing
            phy.velocity.y = 0;
            phy.onGround   = true;
          } else {
            // Head bump
            phy.velocity.y = Math.max(0, phy.velocity.y);
          }
        }

        // Recalculate bounds after correction
        bounds.x = tf.position.x;
        bounds.y = tf.position.y;
      }

      // ── Horizontal friction (only on ground) ─────────────
      if (phy.onGround) {
        phy.velocity.x *= phy.friction;
        if (Math.abs(phy.velocity.x) < 0.5) phy.velocity.x = 0;
      }
    }
  }
}
