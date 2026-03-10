import type { World } from '../ecs/World';
import type { Entity } from '../ecs/Entity';
import { createTransform } from '../components/TransformComponent';
import { createPhysics } from '../components/PhysicsComponent';
import { createHealth } from '../components/HealthComponent';
import { createPlayer } from '../components/PlayerComponent';
import { createSprite } from '../components/SpriteComponent';
import { createAnimation, stripClip } from '../components/AnimationComponent';

export function createPlayerEntity(world: World, x: number, y: number): Entity {
  const entity = world.createEntity();

  entity.addTag('player');

  entity.add(createTransform(x, y));
  entity.add(createPhysics(28, 48));
  entity.add(createHealth(100));
  entity.add(createPlayer());

  entity.add(createSprite('player', 64, 64, {
    offsetX: -18,
    offsetY: -8,
    zIndex: 10,
  }));

  entity.add(createAnimation([
    stripClip('idle',   0, 4,  180),
    stripClip('walk',   1, 8,  80),
    stripClip('run',    2, 8,  60),
    stripClip('jump',   3, 3,  100, false),
    stripClip('fall',   3, 3,  100, false),
    stripClip('crouch', 4, 2,  200),
    stripClip('attack', 5, 5,  60, false),
    stripClip('hurt',   6, 3,  100, false),
    stripClip('die',    7, 8,  120, false),
  ]));

  return entity;
}
