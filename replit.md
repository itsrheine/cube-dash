# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Dash Runner (`artifacts/dash-runner`)
- **Type**: react-vite, frontend-only (no backend)
- **Preview**: `/` (root)
- **Description**: A 2D endless runner game blending Geometry Dash (rhythm obstacles) and Super Mario (platformer feel)
- **Key files**:
  - `src/game/constants.ts` — all types, interfaces, and game constants
  - `src/game/engine.ts` — game state machine (tick loop, physics, spawning, collisions)
  - `src/game/renderer.ts` — canvas 2D renderer (background, player, obstacles, HUD, screens)
  - `src/App.tsx` — React wrapper with canvas, input handling, game loop
- **Features**: Double jump, lives system, shield powerup, coin collecting, combo multiplier, increasing difficulty levels, particle effects, high score persistence
