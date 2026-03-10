import type { System } from '../ecs/System';
import type { World } from '../ecs/World';
import type { Entity } from '../ecs/Entity';
import type { TransformComponent } from '../components/TransformComponent';
import type { PhysicsComponent } from '../components/PhysicsComponent';
import type { EnemyComponent } from '../components/EnemyComponent';
import type { HealthComponent } from '../components/HealthComponent';
import { takeDamage } from '../components/HealthComponent';
import { globalBus } from '../utils/EventBus';

const CHASE_SPEED = 120;

export class EnemyAISystem implements System {
  update(dt: number, world: World): void {
    const player = world.findByTag('player');
    const enemies = world.query('transform', 'physics', 'enemy', 'health');

    for (const entity of enemies) {
      const tf     = entity.get<TransformComponent>('transform');
      const phy    = entity.get<PhysicsComponent>('physics');
      const enemy  = entity.get<EnemyComponent>('enemy');
      const health = entity.get<HealthComponent>('health');

      enemy.stateElapsed += dt * 1000;
      enemy.attackElapsed += dt * 1000;

      if (health.isDead) {
        this.handleDeath(entity, enemy, world);
        continue;
      }

      // Update invincibility frames
      if (health.invincibleElapsed < health.invincibleMs) {
        health.invincibleElapsed += dt * 1000;
      }

      switch (enemy.state) {
        case 'patrol':
          this.doPatrol(tf, phy, enemy, player);
          break;
        case 'chase':
          this.doChase(tf, phy, enemy, player, dt, world);
          break;
        case 'attack':
          this.doAttack(tf, enemy, player, world);
          break;
        case 'hurt':
          if (enemy.stateElapsed > 400) {
            enemy.state = 'patrol';
          }
          break;
      }
    }
  }

  private doPatrol(
    tf: TransformComponent,
    phy: PhysicsComponent,
    enemy: EnemyComponent,
    player: Entity | undefined,
  ): void {
    // Move back and forth in patrol range
    if (enemy.facingRight) {
      phy.velocity.x = enemy.patrolSpeed;
      tf.scaleX = 1;
      if (tf.position.x >= enemy.patrolRight) enemy.facingRight = false;
    } else {
      phy.velocity.x = -enemy.patrolSpeed;
      tf.scaleX = -1;
      if (tf.position.x <= enemy.patrolLeft) enemy.facingRight = true;
    }

    // Check if player is in sight
    if (player?.active) {
      const ptf = player.tryGet<TransformComponent>('transform');
      if (ptf) {
        const dist = Math.abs(ptf.position.x - tf.position.x);
        if (dist < enemy.sightRange) {
          enemy.state = 'chase';
          enemy.targetEntityId = player.id;
          enemy.stateElapsed = 0;
        }
      }
    }
  }

  private doChase(
    tf: TransformComponent,
    phy: PhysicsComponent,
    enemy: EnemyComponent,
    player: Entity | undefined,
    dt: number,
    world: World,
  ): void {
    if (!player?.active) {
      enemy.state = 'patrol';
      return;
    }

    const ptf = player.tryGet<TransformComponent>('transform');
    if (!ptf) return;

    const dx = ptf.position.x - tf.position.x;
    const dy = ptf.position.y - tf.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > enemy.sightRange * 1.5) {
      enemy.state = 'patrol';
      return;
    }

    if (dist < enemy.attackRange) {
      enemy.state = 'attack';
      enemy.stateElapsed = 0;
      return;
    }

    // Move toward player
    phy.velocity.x = (dx > 0 ? 1 : -1) * CHASE_SPEED;
    tf.scaleX = dx > 0 ? 1 : -1;
  }

  private doAttack(
    tf: TransformComponent,
    enemy: EnemyComponent,
    player: Entity | undefined,
    world: World,
  ): void {
    if (!player?.active) {
      enemy.state = 'patrol';
      return;
    }

    const ptf = player.tryGet<TransformComponent>('transform');
    if (!ptf) return;

    const dist = Math.abs(ptf.position.x - tf.position.x);

    if (dist > enemy.attackRange * 1.5) {
      enemy.state = 'chase';
      return;
    }

    if (enemy.attackElapsed >= enemy.attackCooldownMs) {
      enemy.attackElapsed = 0;
      // Deal damage to player
      const playerHealth = player.tryGet<HealthComponent>('health');
      if (playerHealth) {
        const didHit = takeDamage(playerHealth, enemy.damage);
        if (didHit) {
          globalBus.emit('player:hurt', {
            entityId: player.id,
            damage: enemy.damage,
            hp: playerHealth.current,
          });
        }
      }
    }
  }

  private handleDeath(entity: Entity, enemy: EnemyComponent, world: World): void {
    // Drop items
    for (const drop of enemy.dropTable) {
      if (Math.random() < drop.chance) {
        // TODO: spawn pickup entity at position
      }
    }
    globalBus.emit('score:add', { amount: enemy.scoreValue });
    world.removeEntity(entity.id);
  }
}
