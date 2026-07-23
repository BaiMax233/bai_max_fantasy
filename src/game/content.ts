import type { EnemyId, SkillId } from './types';

export const enemies: Record<EnemyId, { hp: number; attack: number; defense: number; xp: number }> = {
  mist_rat: { hp: 28, attack: 7, defense: 1, xp: 16 },
  spirit_hare: { hp: 24, attack: 6, defense: 1, xp: 14 },
  field_boar: { hp: 72, attack: 11, defense: 3, xp: 38 },
  ash_wolf: { hp: 44, attack: 10, defense: 3, xp: 25 },
  shadow_crow: { hp: 36, attack: 12, defense: 2, xp: 22 },
  ash_wolf_alpha: { hp: 84, attack: 13, defense: 4, xp: 46 },
  crystal_scorpion: { hp: 48, attack: 11, defense: 5, xp: 28 },
  stone_puppet: { hp: 62, attack: 12, defense: 6, xp: 32 },
  vein_eater: { hp: 98, attack: 14, defense: 6, xp: 56 },
  wandering_soul: { hp: 42, attack: 12, defense: 2, xp: 27 },
  bone_servant: { hp: 58, attack: 13, defense: 4, xp: 31 },
  tomb_keeper: { hp: 104, attack: 15, defense: 5, xp: 60 },
  ember_moth: { hp: 46, attack: 13, defense: 3, xp: 30 },
  shrine_guard: { hp: 70, attack: 15, defense: 6, xp: 38 },
  ember_wolf_king: { hp: 112, attack: 15, defense: 5, xp: 70 },
  corrupted_mountain_spirit: { hp: 156, attack: 18, defense: 7, xp: 120 },
};

export const skills: SkillId[] = ['jade_slash', 'flowing_qi', 'body_guard', 'renewing_breath'];
