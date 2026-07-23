import{describe,expect,it}from'vitest';
import{enemies,skills}from'./game/content';
import{wolfChangedCellIds,worldCells}from'./game/worldMap';
import{dictionaries}from'./i18n';
import type{ClueId,Locale,NpcId,QuestStage,QuietId}from'./game/types';

const locales:Locale[]=['zh-CN','en'];
const npcIds:NpcId[]=['shen_huaiyao','zhou_shi','lin_zhaoxue'];
const clueIds:ClueId[]=['black_tracks','scorched_moss','broken_talisman','hollow_echo','mine_evidence','tomb_evidence'];
const quietIds:QuietId[]=['wind_grass','distant_bell','falling_leaves'];
const stages:QuestStage[]=['seeking_clue','clue_found','guided','wolf_defeated','source_located','chapter_complete'];
const messageKeys=['notice.arrival','notice.levelUp','notice.migrated','notice.migratedChapter','notice.openWorld','notice.moved','notice.recovered','notice.battleWon','notice.wolfDefeated','notice.chapterComplete','journal.opening','journal.anomaly','journal.directions','journal.wolfDefeated','journal.mineEvidence','journal.tombEvidence','journal.shrineDirections','journal.doubleAdvantage','journal.chapterComplete','combat.start','combat.sealAdvantage','combat.heal','combat.guard','combat.playerHit','combat.playerCrit','combat.enemyHit','combat.enemyGuarded','combat.victory','combat.defeat','combat.stalemate','move.edge','move.impassable','move.invalid','move.needDirections','move.northSealed','move.shrineHidden','move.exitSealed','npc.zhou_shi.directions','npc.zhou_shi.afterWolf','npc.shen_huaiyao.afterWolf','npc.shen_huaiyao.chapterComplete','story.opening.title','story.opening.body','story.interlude.title','story.interlude.body','ui.stalemate','ui.storyContinue'];

describe('i18n dictionaries',()=>{
 it('keeps zh-CN and en key sets identical',()=>{expect(Object.keys(dictionaries.en).sort()).toEqual(Object.keys(dictionaries['zh-CN']).sort())});
 it('covers every id-derived and engine-emitted key in both locales',()=>{for(const locale of locales){const dict=dictionaries[locale],has=(key:string)=>expect(dict[key],`${locale} missing ${key}`).toBeTypeOf('string');
  for(const cell of worldCells){has(`cell.${cell.id}.name`);has(`cell.${cell.id}.desc`);has(`terrain.${cell.terrain}`)}
  for(const id of wolfChangedCellIds)has(`cell.${id}.afterWolf`);
  for(const id of Object.keys(enemies)){has(`enemy.${id}.name`);has(`enemy.${id}.desc`)}
  for(const id of skills){has(`skill.${id}.name`);has(`skill.${id}.desc`);has(`skill.${id}.mechanism`);has(`skill.${id}.formula`)}
  for(const id of npcIds){has(`npc.${id}.name`);has(`npc.${id}.talk`)}
  for(const id of clueIds)has(`clue.${id}`);
  for(const id of quietIds)has(`quiet.${id}`);
  for(const stage of stages)has(`chapter.${stage}`);
  for(const segment of[0,1,2,3])has(`segment.${segment}`);
  for(const key of messageKeys)has(key)}});
});
