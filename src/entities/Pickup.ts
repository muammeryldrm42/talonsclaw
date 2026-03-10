import type { World } from '../ecs/World';
import type { Entity } from '../ecs/Entity';
import type { PickupType } from '../components/PickupComponent';
import { createTransform } from '../components/TransformComponent';
import { createPhysics } from '../components/PhysicsComponent';
import { createPickup } from '../components/PickupComponent';
import { createSprite } from '../components/SpriteComponent';

const PICKUP_FRAME: Record<PickupType, [number, number]> = {
  gem_red:            [0, 0],
  gem_green:          [1, 0],
  gem_blue:           [2, 0],
  gem_purple:         [3, 0],
  health_potion:      [0, 1],
  ammo_pistol:        [1, 1],
  ammo_magic:         [2, 1],
  powerup_speed:      [3, 1],
  powerup_invincible: [0, 2],
  treasure_chest:     [1, 2],
};

export function createPickupEntity(
  world: World,
  type: PickupType,
  x: number,
  y: number,
): Entity {
  const entity = world.createEntity();
  entity.addTag('pickup');

  entity.add(createTransform(x, y));

  // Pickups have light physics (fall to floor but don't move)
  const phy = createPhysics(16, 16);
  phy.gravityScale = 0.8;
  phy.friction = 0.5;
  entity.add(phy);

  entity.add(createPickup(type));

  const [fx, fy] = PICKUP_FRAME[type];
  entity.add(createSprite('pickups', 32, 32, {
    frameX: fx,
    frameY: fy,
    offsetX: -8,
    offsetY: -8,
    zIndex: 5,
  }));

  return entity;
}
