import { migrateState } from './engine';
import type { GameState, SaveEnvelope } from './types';

const saveKey = 'ember-vein.save.v1';
const checkpointKeys = {
  expedition: 'ember-vein.checkpoint.expedition.v1',
  battle: 'ember-vein.checkpoint.battle.v1',
} as const;
type CheckpointSlot = keyof typeof checkpointKeys;

export interface SaveRepository {
  load: () => GameState | null;
  save: (state: GameState) => undefined;
  saveCheckpoint: (slot: CheckpointSlot, state: GameState) => undefined;
  loadCheckpoint: (slot: CheckpointSlot) => GameState | null;
  clear: () => undefined;
}

function parse(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const envelope = JSON.parse(raw) as SaveEnvelope;
    return envelope.schemaVersion === 1 || envelope.schemaVersion === 2 || envelope.schemaVersion === 3 || envelope.schemaVersion === 4 ? migrateState(envelope.state) : null;
  } catch {
    return null;
  }
}

function envelope(state: GameState): SaveEnvelope {
  return { schemaVersion: 4, updatedAt: Date.now(), state };
}

export const localSaveRepository: SaveRepository = {
  load: () => parse(localStorage.getItem(saveKey)),
  save: (state) => {
    localStorage.setItem(saveKey, JSON.stringify(envelope(state)));
  },
  saveCheckpoint: (slot, state) => {
    localStorage.setItem(checkpointKeys[slot], JSON.stringify(envelope(state)));
  },
  loadCheckpoint: (slot) => parse(localStorage.getItem(checkpointKeys[slot])),
  clear: () => {
    localStorage.removeItem(saveKey);
    localStorage.removeItem(checkpointKeys.expedition);
    localStorage.removeItem(checkpointKeys.battle);
  },
};
