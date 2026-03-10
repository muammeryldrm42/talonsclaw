import type { Component } from '../ecs/Component';

export type EnemyState =
  | 'idle'
  | 'patrol'
  | 'chase'
  | 'attack'
  | 'hurt'
  | 'dead';

export type EnemyType = 'officer' | 'soldier' | 'rat' | 'bird' | 'boss';

export interface EnemyComponent extends Component {
  readonly type: 'enemy';
  enemyType: EnemyType;
  state: EnemyState;
  stateElapsed: number;

  // Patrol
  patrolLeft: number;
  patrolRight: number;
  patrolSpeed: number;
  facingRight: boolean;

  // Detection
  sightRange: number;
  attackRange: number;
  targetEntityId: number | null;

  // Combat
  damage: number;
  attackCooldownMs: number;
  attackElapsed: number;

  // Drops
  scoreValue: number;
  dropTable: Array<{ type: string; chance: number }>;
}

export function createEnemy(
  enemyType: EnemyType,
  patrolLeft: number,
  patrolRight: number,
): EnemyComponent {
  const configs: Record<EnemyType, Partial<EnemyComponent>> = {
    officer:  { patrolSpeed: 60,  sightRange: 200, attackRange: 40,  damage: 15, attackCooldownMs: 800,  scoreValue: 150 },
    soldier:  { patrolSpeed: 80,  sightRange: 250, attackRange: 50,  damage: 20, attackCooldownMs: 600,  scoreValue: 200 },
    rat:      { patrolSpeed: 100, sightRange: 120, attackRange: 30,  damage: 8,  attackCooldownMs: 400,  scoreValue: 50  },
    bird:     { patrolSpeed: 120, sightRange: 300, attackRange: 60,  damage: 12, attackCooldownMs: 500,  scoreValue: 100 },
    boss:     { patrolSpeed: 40,  sightRange: 400, attackRange: 80,  damage: 40, attackCooldownMs: 1200, scoreValue: 1000 },
  };

  return {
    type: 'enemy',
    enemyType,
    state: 'patrol',
    stateElapsed: 0,
    patrolLeft,
    patrolRight,
    facingRight: true,
    targetEntityId: null,
    attackElapsed: 0,
    dropTable: [
      { type: 'gem_red', chance: 0.5 },
      { type: 'ammo_pistol', chance: 0.2 },
      { type: 'health_potion', chance: 0.1 },
    ],
    ...configs[enemyType],
  } as EnemyComponent;
}
