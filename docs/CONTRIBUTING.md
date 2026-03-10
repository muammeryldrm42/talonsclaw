# Contributing to WebClaw

Thanks for your interest! Here's how to get started.

## Setup

```bash
git clone https://github.com/your-username/webclaw.git
cd webclaw
npm install
npm run dev
```

## Project Structure

See [README.md](../README.md) for the full architecture overview.

## Adding a New Enemy Type

1. Add the type to `EnemyType` in `src/components/EnemyComponent.ts`
2. Add HP and size configs in `src/entities/Enemy.ts`
3. Add any special AI behavior to `src/systems/EnemyAISystem.ts`
4. Add the sprite sheet to `assets/sprites/`

## Adding a New Level

1. Copy `src/levels/level1.ts` as a template
2. Design your tile grid (use `_` for empty, `G` for ground, etc.)
3. Place enemy and pickup spawns
4. Register the level in the scene or level manager

## Adding a New Pickup Type

1. Add the type to `PickupType` in `src/components/PickupComponent.ts`
2. Set the score value in `VALUE_MAP`
3. Add the sprite frame in `src/entities/Pickup.ts`
4. Handle collection effect in `src/systems/PickupSystem.ts`

## Code Style

- Strict TypeScript — no `any`
- Components = pure data, no methods (except factories)
- Systems = pure logic, no state beyond what's needed for the system itself
- Prefer `const` and immutability where practical
- Run `npm run lint` and `npm run typecheck` before submitting a PR

## Pull Request Guidelines

- One feature or fix per PR
- Include a short description of what changed and why
- Add tests for new utilities (see `src/utils/*.test.ts` examples)
