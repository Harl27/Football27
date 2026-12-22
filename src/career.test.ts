import { describe,expect,it } from 'vitest';
import {
  buyPlayer,completeCareerMatch,createCareer,getStartingLineup,getTransferTargets,
  sellPlayer,sortedTable,trainPlayer,updateCareerFormation
} from './career';

describe('career save and squad',()=>{
 it('creates an 18-player fictional squad and league table',()=>{
  const save=createCareer('Green United');
  expect(save.squad).toHaveLength(18);
  expect(save.table).toHaveLength(6);
  expect(save.budget).toBe(12000000);
 });
 it('selects a starting eleven that matches each formation',()=>{
  const save=createCareer('Green United');
  const cases=[
   {formation:'4-3-3' as const,att:3,mid:3,def:4},
   {formation:'4-4-2' as const,att:2,mid:4,def:4},
   {formation:'4-2-3-1' as const,att:1,mid:5,def:4}
  ];
  for(const item of cases){
   const lineup=getStartingLineup(updateCareerFormation(save,item.formation));
   expect(lineup).toHaveLength(11);
   expect(lineup.filter(player=>player.position==='GK')).toHaveLength(1);
   expect(lineup.filter(player=>player.position==='ATT')).toHaveLength(item.att);
   expect(lineup.filter(player=>player.position==='MID')).toHaveLength(item.mid);
   expect(lineup.filter(player=>player.position==='DEF')).toHaveLength(item.def);
  }
 });
 it('signs transfer targets once and deducts the fee',()=>{
  const save=createCareer('Green United');
  const target=getTransferTargets()[0];
  const signed=buyPlayer(save,target);
  expect(signed).not.toBeNull();
  expect(signed?.squad).toHaveLength(19);
  expect(signed?.budget).toBe(save.budget-target.askingPrice);
  expect(buyPlayer(signed!,target)).toBeNull();
 });
 it('trains a player and increases rating and value',()=>{
  const save=createCareer('Green United');
  const player=save.squad[0];
  const trained=trainPlayer(save,player.id);
  expect(trained).not.toBeNull();
  expect(trained?.squad.find(item=>item.id===player.id)?.rating).toBe(player.rating+1);
  expect(trained?.budget).toBe(save.budget-250000);
 });
 it('prevents the squad from being sold below eleven players',()=>{
  let save=createCareer('Green United');
  while(save.squad.length>11){
   const next=sellPlayer(save,save.squad[save.squad.length-1].id);
   expect(next).not.toBeNull();
   save=next!;
  }
  expect(sellPlayer(save,save.squad[0].id)).toBeNull();
 });
});

describe('career league progression',()=>{
 it('records a win, updates other fixtures and advances the week',()=>{
  const save=createCareer('Green United');
  const next=completeCareerMatch(save,2,1,'Red Athletic');
  const green=next.table.find(team=>team.name==='Green United')!;
  const red=next.table.find(team=>team.name==='Red Athletic')!;
  expect(green.points).toBe(3);
  expect(green.wins).toBe(1);
  expect(red.losses).toBe(1);
  expect(next.table.every(team=>team.played===1)).toBe(true);
  expect(next.week).toBe(2);
  expect(next.budget).toBe(12650000);
 });
 it('ranks the table by points then goal difference',()=>{
  const save=createCareer('Green United');
  const table=sortedTable(save.table.map((team,index)=>({...team,points:index,wins:index,goalsFor:index*2,goalsAgainst:index})));
  expect(table[0].name).toBe('Coastal FC');
 });
 it('starts a new season after thirty fixtures',()=>{
  const save={...createCareer('Green United'),week:30};
  const next=completeCareerMatch(save,1,1,'Red Athletic');
  expect(next.season).toBe(2);
  expect(next.week).toBe(1);
  expect(next.table.every(team=>team.played===0)).toBe(true);
 });
});
