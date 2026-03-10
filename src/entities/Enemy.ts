import type { World } from '../ecs/World';
import type { Entity } from '../ecs/Entity';
import type { EnemyType } from '../components/EnemyComponent';
import { createTransform } from '../components/TransformComponent';
import { createPhysics } from '../components/PhysicsComponent';
import { createHealth } from '../components/HealthComponent';
import { createEnemy } from '../components/EnemyComponent';
import { createSprite } from '../components/SpriteComponent';
import { createAnimation, stripClip } from '../components/AnimationComponent';

const ENEMY_HP: Record<EnemyType, number> = {
  officer: 60,
  soldier: 80,
  rat:     30,
  bird:    40,
  boss:    500,
};

const ENEMY_SIZE: Record<EnemyType, [number, number]> = {
  officer: [28, 48],
  soldier: [32, 52],
  rat:     [24, 24],
  bird:    [28, 28],
  boss:    [64, 80],
};

export function createEnemyEntity(
  world: World,
  type: EnemyType,
  x: number,
  y: number,
  patrolLeft: number,
  patrolRight: number,
): Entity {
  const entity = world.createEntity();
  entity.addTag('enemy');

  const [w, h] = ENEMY_SIZE[type];

  entity.add(createTransform(x, y));
  entity.add(createPhysics(w, h));
  entity.add(createHealth(ENEMY_HP[type]));
  entity.add(createEnemy(type, patrolLeft, patrolRight));

  entity.add(createSprite(`enemy_${type}`, 64, 64, {
    offsetX: -(64 - w) / 2,
    offsetY: -(64 - h),
    zIndex: 8,
  }));

  entity.add(createAnimation([
    stripClip('idle',   0, 4, 200),
    stripClip('walk',   1, 6, 100),
    stripClip('chase',  1, 6, 70),
    stripClip('attack', 2, 5, 80,  false),
    stripClip('hurt',   3, 2, 100, false),
    stripClip('die',    4, 6, 100, false),
  ]));

  return entity;
}
