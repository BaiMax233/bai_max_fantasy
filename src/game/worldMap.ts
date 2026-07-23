import type { Direction,NpcId,Terrain } from './types';
export type MapCell={id:string;x:number;y:number;terrain:Terrain;settlement:boolean;npcId?:NpcId;special?:'anomaly'|'wolf_den'|'ancient_tomb'|'old_mine'|'mountain_shrine'|'chapter_exit'};
const cells:MapCell[]=[
 {id:'high_pass',x:2,y:0,terrain:'mountain',settlement:false},{id:'sealed_ruin',x:3,y:0,terrain:'ruins',settlement:false,special:'wolf_den'},{id:'old_mine',x:4,y:0,terrain:'mine',settlement:false,special:'old_mine'},
 {id:'ancient_tomb',x:1,y:1,terrain:'graveyard',settlement:false,special:'ancient_tomb'},{id:'pine_slope',x:2,y:1,terrain:'mountain',settlement:false},{id:'mountain_shrine',x:3,y:1,terrain:'shrine',settlement:false,special:'mountain_shrine'},{id:'north_exit',x:4,y:1,terrain:'road',settlement:false,special:'chapter_exit'},{id:'hermit_hamlet',x:5,y:1,terrain:'village',settlement:true,npcId:'lin_zhaoxue'},
 {id:'west_ruins',x:0,y:2,terrain:'ruins',settlement:false},{id:'west_forest',x:1,y:2,terrain:'forest',settlement:false},{id:'willow_village',x:2,y:2,terrain:'village',settlement:true,npcId:'zhou_shi'},{id:'north_farm',x:3,y:2,terrain:'farm',settlement:false},{id:'whispering_grove',x:4,y:2,terrain:'forest',settlement:false,special:'anomaly'},{id:'east_forest',x:5,y:2,terrain:'forest',settlement:false},
 {id:'river_village',x:0,y:3,terrain:'village',settlement:true},{id:'west_road',x:1,y:3,terrain:'road',settlement:false},{id:'west_gate',x:2,y:3,terrain:'road',settlement:false},{id:'qingshi_town',x:3,y:3,terrain:'town',settlement:true,npcId:'shen_huaiyao'},{id:'east_gate',x:4,y:3,terrain:'road',settlement:false},{id:'official_road',x:5,y:3,terrain:'road',settlement:false},{id:'relay_post',x:6,y:3,terrain:'village',settlement:true},
 {id:'south_farm',x:1,y:4,terrain:'farm',settlement:false},{id:'field_path',x:2,y:4,terrain:'road',settlement:false},{id:'south_road',x:3,y:4,terrain:'road',settlement:false},{id:'old_orchard',x:4,y:4,terrain:'farm',settlement:false},{id:'quarry',x:5,y:4,terrain:'mountain',settlement:false},
 {id:'reed_marsh',x:2,y:5,terrain:'marsh',settlement:false},{id:'hill_road',x:3,y:5,terrain:'road',settlement:false},{id:'southern_barrow',x:4,y:5,terrain:'graveyard',settlement:false},{id:'barren_peak',x:3,y:6,terrain:'mountain',settlement:false},
];
export const worldCells:ReadonlyArray<MapCell>=cells;
export const mapWidth=7, mapHeight=7, startCellId='qingshi_town';
export const wolfChangedCellIds:readonly string[]=['qingshi_town','willow_village','north_farm','whispering_grove'];
export const cellById=(id:string)=>cells.find(c=>c.id===id);
export const cellAt=(x:number,y:number)=>cells.find(c=>c.x===x&&c.y===y);
export const directionDelta:Record<Direction,{x:number;y:number}>={north:{x:0,y:-1},south:{x:0,y:1},west:{x:-1,y:0},east:{x:1,y:0}};
export function neighbor(cellId:string,direction:Direction){const cell=cellById(cellId);if(!cell)return undefined;const delta=directionDelta[direction];return cellAt(cell.x+delta.x,cell.y+delta.y)}
export function adjacentCellIds(cellId:string){const cell=cellById(cellId);if(!cell)return[];return cells.filter(c=>Math.abs(c.x-cell.x)+Math.abs(c.y-cell.y)===1).map(c=>c.id)}
