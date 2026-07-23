import{describe,expect,it}from'vitest';
import{canMove,completeInterlude,createInitialState,migrateState,movePlayer,moveSkill,resolveEncounter,resolveVictory,simulateBattle,talkToNpc,visibleCellIds}from'./engine';
import type{EnemyId,GameState}from'./types';

function winCurrentBattle(state:GameState,enemyId:EnemyId):GameState{
 const battle={won:true,enemyId,logs:[],playerHp:state.player.hp,xp:10};
 return resolveVictory({...state,battle});
}

function reachWolfVictory():GameState{
 let state=createInitialState(8);
 state=movePlayer(state,'north');
 state=movePlayer(state,'east');
 state=resolveEncounter(state);
 state={...state,position:'willow_village',encounter:{kind:'npc',npcId:'zhou_shi',resolved:false}};
 state=talkToNpc(state,'zhou_shi');
 state=movePlayer(state,'north');
 state=movePlayer(state,'north');
 state=movePlayer(state,'east');
 expect(state.encounter?.enemyId).toBe('ember_wolf_king');
 return winCurrentBattle(state,'ember_wolf_king');
}

function investigateMine(state:GameState):GameState{
 state=movePlayer(state,'east');
 expect(state.encounter?.clueId).toBe('mine_evidence');
 return resolveEncounter(state);
}

function investigateTomb(state:GameState):GameState{
 state={...state,position:'pine_slope',encounter:null};
 state=movePlayer(state,'west');
 expect(state.encounter?.clueId).toBe('tomb_evidence');
 return resolveEncounter(state);
}

describe('Qingshi chapter engine',()=>{
 it('starts with a broad journal goal and no escalating threat value',()=>{const state=createInitialState();expect(state.quest.journal[0].key).toBe('journal.opening');expect('wolfThreat' in state.world).toBe(false)});
 it('moves and advances one time segment',()=>{const start=createInitialState(1),next=movePlayer(start,'north');expect(next.position).toBe('north_farm');expect(next.world.segment).toBe(1);expect(start.position).toBe('qingshi_town')});
 it('reveals explored and adjacent cells only',()=>{const visible=visibleCellIds(createInitialState());expect(visible).toContain('qingshi_town');expect(visible).toContain('north_farm');expect(visible).not.toContain('sealed_ruin')});
 it('reproduces an encounter from the same checkpoint',()=>{const checkpoint=createInitialState(33),a=movePlayer(checkpoint,'north'),b=movePlayer(checkpoint,'north');expect(a.encounter).toEqual(b.encounter);expect(a.world).toEqual(b.world)});
 it('blocks chapter locations until their story conditions are met',()=>{let state=createInitialState();state={...state,position:'pine_slope'};expect(canMove(state,'west').reason).toBe('move.northSealed');state={...state,quest:{...state.quest,wolfDefeated:true,stage:'wolf_defeated'}};expect(canMove(state,'west').allowed).toBe(true);expect(canMove(state,'east').reason).toBe('move.shrineHidden')});
 it('follows matching natural directions and defeats the Wolf King',()=>{const state=reachWolfVictory();expect(state.position).toBe('sealed_ruin');expect(state.quest.wolfDefeated).toBe(true);expect(state.quest.stage).toBe('wolf_defeated');expect(canMove(state,'east').allowed).toBe(true)});
 it('can finish through the mine-only route and opens a real northern exit',()=>{let state=investigateMine(reachWolfVictory());expect(state.quest.mineInvestigated).toBe(true);state=movePlayer(state,'west');state=movePlayer(state,'south');expect(state.encounter?.enemyId).toBe('corrupted_mountain_spirit');state=winCurrentBattle(state,'corrupted_mountain_spirit');expect(state.quest.stage).toBe('chapter_complete');expect(state.quest.nextRegionUnlocked).toBe(true);expect(canMove(state,'east').allowed).toBe(true);state=movePlayer(state,'east');expect(state.position).toBe('north_exit')});
 it('can finish through the tomb-only route',()=>{let state=investigateTomb(reachWolfVictory());expect(state.quest.tombInvestigated).toBe(true);state=movePlayer(state,'east');state=movePlayer(state,'east');expect(state.position).toBe('mountain_shrine');expect(state.encounter?.enemyId).toBe('corrupted_mountain_spirit')});
 it('grants an explicit final-boss advantage after both investigations',()=>{let state=investigateMine(reachWolfVictory());state=investigateTomb(state);expect(state.quest.journal.filter(message=>message.key==='journal.doubleAdvantage')).toHaveLength(1);const advantaged=simulateBattle(state,'corrupted_mountain_spirit'),single=simulateBattle({...state,quest:{...state.quest,tombInvestigated:false}},'corrupted_mountain_spirit');expect(advantaged.logs.some(message=>message.key==='combat.sealAdvantage')).toBe(true);expect(single.logs.some(message=>message.key==='combat.sealAdvantage')).toBe(false)});
 it('does not repeat one-time investigation journal rewards after revisiting',()=>{let state=investigateMine(reachWolfVictory());const entries=state.quest.journal.length;state={...state,encounter:{kind:'clue',clueId:'mine_evidence',resolved:false}};state=resolveEncounter(state);expect(state.quest.journal).toHaveLength(entries)});
 it('migrates v3 saves and preserves progression and priority',()=>{const state=migrateState({schemaVersion:3,position:'sealed_ruin',player:{level:7,power:12,skillOrder:['jade_slash','renewing_breath']},world:{day:3,segment:2,moveCount:9,wolfThreat:90},quest:{stage:'complete',journal:[]}});expect(state.schemaVersion).toBe(4);expect(state.quest.wolfDefeated).toBe(true);expect(state.player.level).toBe(7);expect(state.player.skillOrder[0]).toBe('jade_slash');expect('wolfThreat' in state.world).toBe(false)});
 it('uses skill priority deterministically',()=>{const base=createInitialState(5),ordered=moveSkill(base,'jade_slash',-1);expect(ordered.player.skillOrder.indexOf('jade_slash')).toBe(base.player.skillOrder.indexOf('jade_slash')-1);expect(simulateBattle(ordered,'mist_rat')).toEqual(simulateBattle(ordered,'mist_rat'))});
 it('plays a story interlude after the Wolf King falls',()=>{const state=reachWolfVictory();expect(state.story).toBe('interlude');expect(completeInterlude(state).story).toBe('playing')});
 it('rerolls a retried battle without breaking checkpoint determinism',()=>{const state=createInitialState(3),first=simulateBattle(state,'ash_wolf'),retry=simulateBattle(state,'ash_wolf',1);expect(simulateBattle(state,'ash_wolf')).toEqual(first);expect(retry.logs).not.toEqual(first.logs)});
 it('announces level ups from battle rewards',()=>{let state=createInitialState(2);state={...state,player:{...state.player,xp:38}};state=resolveVictory({...state,battle:{won:true,enemyId:'mist_rat',logs:[],playerHp:state.player.hp,xp:16}});expect(state.player.level).toBe(2);expect(state.player.statPoints).toBe(3);expect(state.notices.some(m=>m.key==='notice.levelUp')).toBe(true)});
 it('adds the pack alpha and tomb keeper to the right pools',()=>{const forest:string[]=[],lateGraveyard:string[]=[],earlyGraveyard:string[]=[];for(let seed=0;seed<200;seed+=1){const base=createInitialState(seed);const f=movePlayer({...base,position:'official_road',encounter:null},'north');if(f.encounter?.kind==='monster'&&f.encounter.enemyId)forest.push(f.encounter.enemyId);const g=movePlayer({...base,position:'hill_road',encounter:null,quest:{...base.quest,stage:'wolf_defeated',wolfDefeated:true}},'east');if(g.encounter?.kind==='monster'&&g.encounter.enemyId)lateGraveyard.push(g.encounter.enemyId);const e=movePlayer({...base,position:'hill_road',encounter:null},'east');if(e.encounter?.kind==='monster'&&e.encounter.enemyId)earlyGraveyard.push(e.encounter.enemyId)}expect(forest).toContain('ash_wolf_alpha');expect(lateGraveyard).toContain('tomb_keeper');expect(earlyGraveyard).not.toContain('tomb_keeper')});
});
