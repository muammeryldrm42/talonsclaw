import type { TileMapData } from '../tilemap/TileMap';
import type { EnemyType } from '../components/EnemyComponent';
import type { PickupType } from '../components/PickupComponent';

/** Level 1: Docks of Maroon */

export interface EnemySpawn {
  type: EnemyType;
  x: number;
  y: number;
  patrolLeft: number;
  patrolRight: number;
}

export interface PickupSpawn {
  type: PickupType;
  x: number;
  y: number;
}

export interface LevelData extends TileMapData {
  name: string;
  music: string;
  playerStart: { x: number; y: number };
  exitTile: { col: number; row: number };
  enemySpawns: EnemySpawn[];
  pickupSpawns: PickupSpawn[];
}

// ── Tile IDs ──────────────────────────────────────────────────
// 0    = empty
// 1    = ground (solid)
// 2    = brick wall (solid)
// 3    = wood crate (solid)
// 4    = one-way platform
// 5    = spike (deadly)
// 6    = ladder (climbable)
// 7    = sign post (decorative)
// 8    = barrel (decorative)

const _ = 0;  // empty (shorthand for readability)
const G = 1;  // ground
const W = 2;  // wall
const P = 4;  // one-way platform
const S = 5;  // spikes

export const LEVEL_1: LevelData = {
  name: 'Docks of Maroon',
  music: 'bgm_level1',

  width:      50,
  height:     18,
  tileWidth:  32,
  tileHeight: 32,
  tilesetKey: 'tileset_docks',
  tilesetColumns: 8,

  solidTiles:  [1, 2, 3],
  oneWayTiles: [4],
  deadlyTiles: [5],

  playerStart: { x: 6 * 32, y: 12 * 32 },
  exitTile:    { col: 47, row: 13 },

  layers: [
    {
      name: 'collision',
      visible: true,
      opacity: 1,
      tiles: [
        [W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,P,P,P,P,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,P,P,P,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,P,P,P,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,P,P,P,P,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W],
        [W,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,W],
        [W,W,_,_,_,_,_,_,_,_,_,_,_,_,S,S,S,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W,W,W,W],
        [W,W,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,W,W,W,W],
        [W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W],
        [W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W,W],
      ],
    },
  ],

  enemySpawns: [
    { type: 'officer', x: 10*32, y: 12*32, patrolLeft: 8*32,  patrolRight: 14*32 },
    { type: 'soldier', x: 20*32, y: 12*32, patrolLeft: 17*32, patrolRight: 25*32 },
    { type: 'rat',     x: 30*32, y: 12*32, patrolLeft: 28*32, patrolRight: 33*32 },
    { type: 'officer', x: 38*32, y: 12*32, patrolLeft: 35*32, patrolRight: 42*32 },
    { type: 'soldier', x: 45*32, y: 12*32, patrolLeft: 43*32, patrolRight: 47*32 },
  ],

  pickupSpawns: [
    { type: 'gem_red',    x: 12*32, y: 10*32 },
    { type: 'gem_green',  x: 18*32, y: 10*32 },
    { type: 'gem_blue',   x: 23*32, y:  3*32 },
    { type: 'gem_purple', x: 30*32, y:  5*32 },
    { type: 'health_potion', x: 25*32, y: 12*32 },
    { type: 'ammo_pistol',   x: 33*32, y: 12*32 },
    { type: 'treasure_chest', x: 44*32, y: 12*32 },
  ],
};
