# WebClaw Architecture

## Design Philosophy

WebClaw is built around three core principles:

1. **Separation of data and logic** — Components hold data, Systems hold logic. No mixing.
2. **Explicit over magic** — Entity factories are just functions. No decorators, no reflection.
3. **Performance by default** — Object pooling, spatial queries, minimal allocations per frame.

---

## Entity-Component-System (ECS)

### Components (pure data)

```
TransformComponent  — position, scale, rotation
PhysicsComponent    — velocity, AABB size, gravity, onGround
SpriteComponent     — texture key, frame, offset, alpha, zIndex
AnimationComponent  — clips, current frame, elapsed time
HealthComponent     — current/max HP, invincibility frames
PlayerComponent     — score, jump state, weapon, coyote time
EnemyComponent      — AI state, patrol bounds, sight/attack range
PickupComponent     — type, value, bob animation
ProjectileComponent — damage, lifetime, owner
```

### Systems (pure logic, run in order each frame)

```
1. InputSystem       — reads keyboard, writes to PhysicsComponent & PlayerComponent
2. PhysicsSystem     — integrates velocity, resolves tile collisions
3. AnimationSystem   — advances frames, drives player state machine
4. EnemyAISystem     — FSM: patrol → chase → attack → hurt → dead
5. PickupSystem      — magnet effect, collection, effect application
6. ProjectileSystem  — lifetime, hit detection, splash
7. ParticleSystem    — pooled particles, fade/scale over time
8. RenderSystem      — camera cull, z-sort, tilemap, sprites, HUD
```

---

## Physics

WebClaw uses **discrete AABB collision** with tile grid queries:

1. Apply gravity to `velocity.y`
2. Integrate: `position += velocity * dt`
3. Query solid tiles in `position ± 2px` (broadphase)
4. For each overlapping tile, resolve by shortest axis
5. One-way platforms: only collide when falling from above

For fast-moving entities (bullets), sweep collision is used to avoid tunneling.

---

## Camera

Smooth lerp-follow with world clamping and trauma-based screen shake:

```
desired = target.position - viewport/2
actual  = lerp(actual, desired, followSpeed * dt * 60)
actual  = clamp(actual, 0, worldSize - viewportSize)
```

---

## Tilemap Format

Levels are defined as TypeScript objects (type: `LevelData`) and can be imported directly.  
Alternatively, [Tiled](https://www.mapeditor.org/) JSON export is supported via `TiledLoader`.

Each level has:
- **Collision layer** — tile IDs mapped to solid/oneWay/deadly flags
- **Visual layers** — decorative tiles (no collision)
- **Enemy spawns** — type, position, patrol range
- **Pickup spawns** — type, position

---

## Audio

Web Audio API with lazy initialization (first user gesture).  
Development uses procedural synthesis (`AudioManager.synth*()`) — no assets needed.  
Production maps to `.ogg` audio files loaded via `AssetManager`.

---

## Asset Pipeline

Assets are defined in a manifest object and loaded async before scene start:

```typescript
await engine.assets.load({
  images: { player: '/assets/sprites/player.png', ... },
  audio:  { jump:   '/assets/audio/jump.ogg', ... },
  json:   { level2: '/assets/maps/level2.json' },
});
```

Missing textures render as magenta `#ff00ff` rectangles — easy to spot, non-crashing.
