import { Rectangle } from '../utils/Rectangle';

export type TileFlags = {
  solid: boolean;
  oneWay: boolean;        // one-way platform (jump through from below)
  deadly: boolean;        // spikes, lava
  climbable: boolean;     // ropes, ladders
  water: boolean;
};

export interface Tile {
  id: number;             // tile index in the tileset (0 = empty)
  flags: TileFlags;
}

export interface TileMapLayer {
  name: string;
  tiles: number[][];      // [row][col] → tile id
  visible: boolean;
  opacity: number;
}

export interface TileMapData {
  width: number;          // in tiles
  height: number;
  tileWidth: number;      // px
  tileHeight: number;
  tilesetKey: string;
  tilesetColumns: number;
  layers: TileMapLayer[];
  /** Optional list of tile IDs that are solid */
  solidTiles: number[];
  /** Optional list of tile IDs that are one-way */
  oneWayTiles: number[];
  /** Optional list of tile IDs that are deadly */
  deadlyTiles: number[];
}

export class TileMap {
  private solidSet: Set<number>;
  private oneWaySet: Set<number>;
  private deadlySet: Set<number>;

  constructor(public readonly data: TileMapData) {
    this.solidSet   = new Set(data.solidTiles);
    this.oneWaySet  = new Set(data.oneWayTiles);
    this.deadlySet  = new Set(data.deadlyTiles);
  }

  get pixelWidth():  number { return this.data.width  * this.data.tileWidth; }
  get pixelHeight(): number { return this.data.height * this.data.tileHeight; }

  getTileAt(col: number, row: number, layerIndex = 0): number {
    const layer = this.data.layers[layerIndex];
    if (!layer) return 0;
    if (row < 0 || row >= this.data.height || col < 0 || col >= this.data.width) return 0;
    return layer.tiles[row]?.[col] ?? 0;
  }

  isSolid(tileId: number): boolean   { return this.solidSet.has(tileId); }
  isOneWay(tileId: number): boolean  { return this.oneWaySet.has(tileId); }
  isDeadly(tileId: number): boolean  { return this.deadlySet.has(tileId); }

  /** Returns AABB of a tile in world space */
  getTileRect(col: number, row: number): Rectangle {
    return new Rectangle(
      col * this.data.tileWidth,
      row * this.data.tileHeight,
      this.data.tileWidth,
      this.data.tileHeight,
    );
  }

  /** Returns all solid tile rects overlapping a world-space rectangle */
  getSolidTilesIn(bounds: Rectangle): Array<{ rect: Rectangle; tileId: number; oneWay: boolean }> {
    const { tileWidth, tileHeight } = this.data;
    const colStart = Math.max(0, Math.floor(bounds.left / tileWidth));
    const colEnd   = Math.min(this.data.width - 1, Math.ceil(bounds.right / tileWidth));
    const rowStart = Math.max(0, Math.floor(bounds.top / tileHeight));
    const rowEnd   = Math.min(this.data.height - 1, Math.ceil(bounds.bottom / tileHeight));

    const result: Array<{ rect: Rectangle; tileId: number; oneWay: boolean }> = [];

    for (let row = rowStart; row <= rowEnd; row++) {
      for (let col = colStart; col <= colEnd; col++) {
        // Check collision layer (layer 0 by convention)
        const id = this.getTileAt(col, row, 0);
        if (id === 0) continue;
        if (this.solidSet.has(id) || this.oneWaySet.has(id)) {
          result.push({
            rect: this.getTileRect(col, row),
            tileId: id,
            oneWay: this.oneWaySet.has(id),
          });
        }
      }
    }

    return result;
  }

  /** World position → tile coordinate */
  worldToTile(worldX: number, worldY: number): { col: number; row: number } {
    return {
      col: Math.floor(worldX / this.data.tileWidth),
      row: Math.floor(worldY / this.data.tileHeight),
    };
  }
}
