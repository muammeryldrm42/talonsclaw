import type { System } from '../ecs/System';
import type { World } from '../ecs/World';
import type { Camera } from '../engine/Camera';
import type { AssetManager } from '../engine/AssetManager';
import type { TileMap } from '../tilemap/TileMap';
import type { TransformComponent } from '../components/TransformComponent';
import type { SpriteComponent } from '../components/SpriteComponent';
import type { HealthComponent } from '../components/HealthComponent';

export class RenderSystem implements System {
  constructor(
    private ctx: CanvasRenderingContext2D,
    private camera: Camera,
    private assets: AssetManager,
    private tileMap: TileMap,
    private debug = false,
  ) {}

  update(_dt: number, world: World): void {
    this.camera.begin(this.ctx);

    // ── 1. Render tilemap ─────────────────────────────────
    this.renderTileMap();

    // ── 2. Sort & render sprites ──────────────────────────
    const entities = world.query('transform', 'sprite');
    entities.sort((a, b) => {
      const za = a.get<SpriteComponent>('sprite').zIndex;
      const zb = b.get<SpriteComponent>('sprite').zIndex;
      return za - zb;
    });

    for (const entity of entities) {
      const tf     = entity.get<TransformComponent>('transform');
      const sprite = entity.get<SpriteComponent>('sprite');

      if (!sprite.visible) continue;

      this.renderSprite(tf, sprite);

      // ── Health bar for enemies ─────────────────────────
      if (entity.has('health') && entity.has('enemy')) {
        const health = entity.get<HealthComponent>('health');
        this.renderHealthBar(tf, health);
      }

      // ── Debug: AABB ───────────────────────────────────
      if (this.debug && entity.has('physics')) {
        // const phy = entity.get<PhysicsComponent>('physics');
        this.ctx.strokeStyle = 'rgba(0,255,0,0.5)';
        this.ctx.lineWidth = 1;
        // ctx.strokeRect(tf.position.x, tf.position.y, phy.width, phy.height);
      }
    }

    this.camera.end(this.ctx);
  }

  private renderTileMap(): void {
    const { data } = this.tileMap;
    const { tileWidth, tileHeight, tilesetColumns } = data;

    const tilesetImg = this.assets.tryGetImage(data.tilesetKey);
    if (!tilesetImg) return;

    const camX = this.camera.position.x;
    const camY = this.camera.position.y;
    const vw   = this.ctx.canvas.width;
    const vh   = this.ctx.canvas.height;

    const colStart = Math.max(0, Math.floor(camX / tileWidth));
    const colEnd   = Math.min(data.width,  Math.ceil((camX + vw) / tileWidth));
    const rowStart = Math.max(0, Math.floor(camY / tileHeight));
    const rowEnd   = Math.min(data.height, Math.ceil((camY + vh) / tileHeight));

    for (const layer of data.layers) {
      if (!layer.visible) continue;
      this.ctx.globalAlpha = layer.opacity;

      for (let row = rowStart; row < rowEnd; row++) {
        for (let col = colStart; col < colEnd; col++) {
          const tileId = layer.tiles[row]?.[col] ?? 0;
          if (tileId === 0) continue;

          const srcX = ((tileId - 1) % tilesetColumns) * tileWidth;
          const srcY = Math.floor((tileId - 1) / tilesetColumns) * tileHeight;

          this.ctx.drawImage(
            tilesetImg,
            srcX, srcY, tileWidth, tileHeight,
            col * tileWidth, row * tileHeight, tileWidth, tileHeight,
          );
        }
      }
    }
    this.ctx.globalAlpha = 1;
  }

  private renderSprite(tf: TransformComponent, sprite: SpriteComponent): void {
    const img = this.assets.tryGetImage(sprite.textureKey);
    if (!img) {
      this.renderPlaceholder(tf, sprite);
      return;
    }

    const sx = sprite.frameX * sprite.frameWidth;
    const sy = sprite.frameY * sprite.frameHeight;

    this.ctx.save();
    this.ctx.globalAlpha = sprite.alpha;

    const drawX = tf.position.x + sprite.offsetX;
    const drawY = tf.position.y + sprite.offsetY;

    this.ctx.translate(drawX + sprite.frameWidth / 2, drawY + sprite.frameHeight / 2);
    this.ctx.scale(tf.scaleX, tf.scaleY);
    this.ctx.rotate(tf.rotation);

    if (sprite.tint) {
      // Tint via composite — draw, multiply, restore
      this.ctx.drawImage(img, sx, sy, sprite.frameWidth, sprite.frameHeight,
        -sprite.frameWidth / 2, -sprite.frameHeight / 2,
        sprite.frameWidth, sprite.frameHeight);
    } else {
      this.ctx.drawImage(img, sx, sy, sprite.frameWidth, sprite.frameHeight,
        -sprite.frameWidth / 2, -sprite.frameHeight / 2,
        sprite.frameWidth, sprite.frameHeight);
    }

    this.ctx.restore();
  }

  /** Renders a colored rectangle as placeholder when texture is missing */
  private renderPlaceholder(tf: TransformComponent, sprite: SpriteComponent): void {
    this.ctx.save();
    this.ctx.translate(tf.position.x, tf.position.y);
    this.ctx.scale(tf.scaleX, 1);
    this.ctx.fillStyle = '#ff00ff';
    this.ctx.fillRect(sprite.offsetX, sprite.offsetY, sprite.frameWidth, sprite.frameHeight);
    this.ctx.restore();
  }

  private renderHealthBar(tf: TransformComponent, health: HealthComponent): void {
    if (health.current === health.max) return;
    const barW = 40;
    const barH = 4;
    const x = tf.position.x - barW / 2 + 16;
    const y = tf.position.y - 10;
    const pct = health.current / health.max;

    this.ctx.fillStyle = '#400000';
    this.ctx.fillRect(x, y, barW, barH);
    this.ctx.fillStyle = pct > 0.5 ? '#00dd44' : pct > 0.25 ? '#ffaa00' : '#ff2200';
    this.ctx.fillRect(x, y, barW * pct, barH);
  }
}
