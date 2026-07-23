# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

烬脉寻仙 / Ember Vein — a browser-local xianxia open-world text RPG prototype. Fixed 7×7 grid map with fog-of-war exploration, deterministic encounters/battles, a chapter quest line, and bilingual UI (zh-CN default, en). All progress lives in localStorage; there is no backend.

Stack: React + TypeScript + Vite, Zustand for state, Vitest for tests, pnpm as package manager.

## Commands

```bash
pnpm install
pnpm dev          # Vite dev server
pnpm test         # vitest run (suites: src/game/engine.test.ts, src/i18n.test.ts)
pnpm vitest run -t "test name"   # single test by name
pnpm build        # tsc -b && vite build — also the typecheck command
```

## Architecture

Strict layering, one direction only: `src/game/` (pure engine, no React/DOM imports) ← `src/store.ts` (Zustand bridge, only place that calls engine + persistence) ← `src/App.tsx` (all UI components in this single file).

- `src/game/types.ts` — every domain type. IDs (`EnemyId`, `NpcId`, `ClueId`, `SkillId`…) are string-literal unions; adding content means extending the union here, stats in `content.ts` if applicable, and keys in both i18n dictionaries.
- `src/game/engine.ts` — all game rules as pure functions `(GameState, args) => GameState`; never mutate state. Encounter generation (`encounterFor`), movement gating (`canMove`), battle simulation, quest progression, XP/leveling, save migration.
- `src/game/worldMap.ts` — static map data. Cells carry `terrain`, `settlement`, optional `npcId`, and optional `special` markers (`anomaly`, `wolf_den`, `old_mine`, `ancient_tomb`, `mountain_shrine`, `chapter_exit`) that drive quest gating in `canMove` and scripted encounters in `encounterFor`.
- `src/game/save.ts` — localStorage persistence via a versioned `SaveEnvelope`, plus two checkpoint slots: `expedition` (written before each move) and `battle` (before each fight), which power the "retry battle" / "return before move" actions in the store.
- `src/i18n.ts` — flat key→string dictionaries `zhCN` and `en`. `translate()` recursively resolves param values that are themselves dictionary keys (e.g. passing `enemy.ash_wolf.name` as a param).

### Core invariants

**Determinism.** The engine never uses `Math.random()`/`Date.now()`. All randomness goes through `createRng` (`rng.ts`) seeded from `state.seed`, `world.moveCount`, and a hash of the cell/enemy id. Loading the same checkpoint must reproduce identical encounters and battle outcomes — tests assert this. The one deliberate exception: `simulateBattle` takes an `attempt` salt (the store's retry counter) so the in-battle "retry" rerolls instead of replaying the identical defeat; attempt 0 remains the reproducible baseline.

**Battles are precomputed.** `simulateBattle` runs the whole fight up front and returns a `BattleResult` with a full log of `Message`s; the UI merely replays logs via `battleLogVisible`. Applying rewards/quest effects happens separately in `resolveVictory`.

**No display strings in game state.** State and battle logs store `Message = {key, params}`; translation happens at render time. Any new user-visible text needs a key in *both* the `zhCN` and `en` dictionaries (key patterns: `cell.<id>.name/.desc`, `enemy.<id>.name/.desc`, `skill.<id>.*`, `notice.*`, `journal.*`, `move.*`). `src/i18n.test.ts` asserts zh/en key parity and coverage of every id-derived and engine-emitted key.

**Save compatibility.** `GameState.schemaVersion` is currently 4. Any change to the `GameState` shape requires bumping the version in `types.ts` (including the `SaveEnvelope` union), extending `migrateState` in `engine.ts` to upgrade older saves, and keeping the older-version branches working — there are migration tests.

### Quest structure

Chapter progression is a stage machine (`QuestStage`: `seeking_clue → clue_found → guided → wolf_defeated → source_located → chapter_complete`) advanced in `talkToNpc`, `resolveEncounter`, and `resolveVictory`. Movement into special cells is gated on quest flags in `canMove`. Investigating both the mine and the tomb (vs. just one) grants a seal advantage against the final boss in `simulateBattle`. Defeating the wolf king sets `story:'interlude'`, which shows a full-screen story beat before returning to `playing`.

## Code style

`engine.ts`, `store.ts`, `App.tsx`, `types.ts`, and the test file are written in a deliberately dense, minimal-whitespace style (multiple statements per line, no blank lines); `save.ts`, `rng.ts`, `content.ts`, `i18n.ts` are conventionally formatted. Match the style of the file you are editing. There is no linter or formatter configured.
