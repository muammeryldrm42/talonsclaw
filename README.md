# ⚓ WebClaw

> A modern, open-source reimplementation of the classic **Captain Claw** platformer — built entirely in TypeScript for the web.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0-purple.svg)](https://vitejs.dev/)

---

## ✨ Why WebClaw over OpenClaw?

| Feature | OpenClaw (C++) | WebClaw (TypeScript) |
|---|---|---|
| Platform | Desktop only | **Any browser, any device** |
| Architecture | Monolithic C++ | **Clean ECS (Entity-Component-System)** |
| Modding | Recompile required | **Hot-reload JSON maps & assets** |
| Map Editor | None | **Built-in visual map editor** |
| Multiplayer | No | **Planned WebSocket co-op** |
| Install | Binary download | **Zero install — open URL** |

---

## 🚀 Getting Started

```bash
git clone https://github.com/your-username/webclaw.git
cd webclaw
npm install
npm run dev
```

Open `http://localhost:5173` and sail the seas.

### Build for production
```bash
npm run build
npm run preview
```

---

## 🏗️ Architecture

WebClaw uses a clean **Entity-Component-System (ECS)** architecture:

```
src/
├── engine/          # Core engine: loop, renderer, audio, input, assets
├── ecs/             # ECS world, entity manager, component registry
├── components/      # Pure data: Transform, Physics, Sprite, Health, AI...
├── systems/         # Pure logic: PhysicsSystem, RenderSystem, AISystem...
├── physics/         # AABB collision, broadphase, resolution
├── tilemap/         # Tile map loader, renderer, collision layer
├── entities/        # Entity factories: createPlayer(), createEnemy()...
├── scenes/          # Menu, Game, GameOver, Editor scenes
└── utils/           # Vector2, Rectangle, ObjectPool, EventBus
```

### Key design decisions

- **No inheritance hell** — Components are plain data objects, Systems contain all logic
- **Object pooling** — Bullets, particles, pickups are pooled to avoid GC pressure
- **Event Bus** — Loose coupling between systems via typed events
- **Tilemap format** — JSON-based, compatible with [Tiled](https://www.mapeditor.org/)
- **Asset pipeline** — Sprite sheets defined in JSON, loaded async with progress

---

## 🎮 Controls

| Key | Action |
|---|---|
| `← / →` | Move |
| `↑` or `Space` | Jump (double jump supported!) |
| `↓` | Crouch / drop through platforms |
| `Z` | Sword attack |
| `X` | Shoot pistol |
| `C` | Use magic |
| `Shift` | Run |
| `Esc` | Pause |

---

## 📦 Roadmap

- [x] Core ECS engine
- [x] AABB physics with slopes
- [x] Tilemap rendering & collision
- [x] Player movement + animations
- [x] Enemy AI (patrol, chase, attack)
- [x] Weapons: sword, pistol, magic
- [x] Pickups: gems, health, ammo
- [x] Parallax background layers
- [x] Particle system
- [ ] Full Level 1 recreation
- [ ] Save/load system (IndexedDB)
- [ ] Visual map editor
- [ ] Sound & music (Web Audio API)
- [ ] WebSocket multiplayer co-op
- [ ] Mobile touch controls
- [ ] Original asset loader (.WAD format)

---

## 🛠️ Contributing

Pull requests are welcome! See [CONTRIBUTING.md](./docs/CONTRIBUTING.md) for guidelines.

```bash
npm run lint      # ESLint
npm run test      # Vitest
npm run typecheck # tsc --noEmit
```

---

## 📄 License

MIT — see [LICENSE](./LICENSE)

> *This project is a fan reimplementation for educational purposes. Captain Claw is © 1997 Monolith Productions.*
