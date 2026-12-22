export type Position = 'GK'|'DEF'|'MID'|'ATT';
export interface CareerPlayer { id:string; name:string; position:Position; rating:number; age:number; value:number; number:number; }
export interface LeagueTeam { name:string; played:number; wins:number; draws:number; losses:number; goalsFor:number; goalsAgainst:number; points:number; }
export interface CareerSave { club:string; budget:number; season:number; week:number; formation:'4-3-3'|'4-4-2'|'4-2-3-1'; squad:CareerPlayer[]; table:LeagueTeam[]; results:string[]; }
export interface TransferTarget extends CareerPlayer { askingPrice:number; }

export const CAREER_CLUBS=['Green United','Red Athletic','Blue City','Gold County','Violet Town','Coastal FC'];
const playerNames=["Elliot Hayes","Noah Bennett","Luca Mercer","Kai Morgan","Mason Clarke","Rory Ellis","Theo Walsh","Jude Parker","Aiden Brooks","Owen Price","Finley Shaw","Leo Carter","Callum Reed","Ethan Cole","Jamie Foster","Harvey Lane","Dylan Ward","Max Turner"];
const positions:Position[]=["GK","GK","DEF","DEF","DEF","DEF","DEF","DEF","MID","MID","MID","MID","MID","MID","ATT","ATT","ATT","ATT"];
const ratings=[70,68,72,69,71,67,73,70,74,71,76,72,70,75,78,74,72,77];
const makeSquad=(club:string):CareerPlayer[]=>playerNames.map((name:string,index:number)=>({
 id:club.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+(index+1),
 name,position:positions[index],rating:ratings[index],age:18+(index*3)%13,
 value:(ratings[index]-55)*110000,number:index+1
}));
const blankTable=():LeagueTeam[]=>CAREER_CLUBS.map(name=>({name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,points:0}));
export function createCareer(club:string):CareerSave {
 return {club,budget:12000000,season:1,week:1,formation:'4-3-3',squad:makeSquad(club),table:blankTable(),results:[]};
}
export function loadCareer():CareerSave|null {
 try { const raw=localStorage.getItem('football27-career'); if(!raw)return null; const parsed=JSON.parse(raw) as CareerSave; if(!parsed.club||!Array.isArray(parsed.squad)||!Array.isArray(parsed.table))return null; return parsed; } catch { return null; }
}
export function saveCareer(save:CareerSave):void {
 try { localStorage.setItem('football27-career',JSON.stringify(save)); } catch {}
}
export function deleteCareer():void { try { localStorage.removeItem('football27-career'); } catch {} }
export function getNextOpponent(save:CareerSave):string {
 const opponents=CAREER_CLUBS.filter(name=>name!==save.club);
 return opponents[(save.week-1)%opponents.length]??'Red Athletic';
}
export function getTransferTargets():TransferTarget[] {
 const candidates=[
  ['Mateo Silva','GK',82,24,4200000],['Ruben Costa','DEF',80,25,3900000],['Nico Laurent','DEF',78,21,3100000],
  ['Samir Haddad','MID',84,23,5200000],['Milan Petrov','MID',81,26,4400000],['Iker Soler','MID',79,20,3600000],
  ['Andre Mensah','ATT',85,22,5900000],['Tariq Diallo','ATT',82,24,4700000],['Benji Okafor','ATT',77,19,2800000],
  ['Jonas Berg','GK',76,20,2600000],['Lewis Grant','DEF',74,19,2100000],['Rafa Nunes','MID',75,20,2300000]
 ] as const;
 return candidates.map((row,index)=>({id:'market-'+(index+1),name:row[0],position:row[1] as Position,rating:row[2],age:row[3],value:row[4],askingPrice:row[4],number:30+index}));
}
export function buyPlayer(save:CareerSave,target:TransferTarget):CareerSave|null {
 if(save.budget<target.askingPrice||save.squad.length>=25||save.squad.some(player=>player.id===target.id))return null;
 return {...save,budget:save.budget-target.askingPrice,squad:[...save.squad,{...target,id:target.id}]};
}
export function sellPlayer(save:CareerSave,playerId:string):CareerSave|null {
 const player=save.squad.find(item=>item.id===playerId);
 if(!player||save.squad.length<=11)return null;
 return {...save,budget:save.budget+Math.round(player.value*.6),squad:save.squad.filter(item=>item.id!==playerId)};
}
export function updateCareerFormation(save:CareerSave,formation:CareerSave['formation']):CareerSave {
 return {...save,formation};
}
export function completeCareerMatch(save:CareerSave,homeScore:number,awayScore:number,opponent:string):CareerSave {
 const table=save.table.map(team=>({...team}));
 const record=(name:string,goalsFor:number,goalsAgainst:number)=>{
  const team=table.find(item=>item.name===name);
  if(!team)return;
  const win=goalsFor>goalsAgainst,draw=goalsFor===goalsAgainst;
  team.played+=1;team.wins+=win?1:0;team.draws+=draw?1:0;team.losses+=!win&&!draw?1:0;
  team.goalsFor+=goalsFor;team.goalsAgainst+=goalsAgainst;team.points+=win?3:draw?1:0;
 };
 record(save.club,homeScore,awayScore);
 record(opponent,awayScore,homeScore);
 const otherClubs=CAREER_CLUBS.filter(name=>name!==save.club&&name!==opponent);
 for(let index=0;index<otherClubs.length;index+=2){
  const first=otherClubs[index],second=otherClubs[index+1];
  if(!first||!second)continue;
  const firstGoals=(save.week*7+index*3+save.season)%4;
  const secondGoals=(save.week*5+index+save.season*2)%3;
  record(first,firstGoals,secondGoals);
  record(second,secondGoals,firstGoals);
 }
 const win=homeScore>awayScore,draw=homeScore===awayScore;
 const prize=win?650000:draw?250000:100000;
 const seasonFinished=save.week>=30;
 const nextWeek=seasonFinished?1:save.week+1;
 return {...save,budget:save.budget+prize,week:nextWeek,season:seasonFinished?save.season+1:save.season,table:seasonFinished?blankTable():table,results:[...save.results,save.club+' '+homeScore+'–'+awayScore+' '+opponent]};
}
export function sortedTable(table:LeagueTeam[]):LeagueTeam[] {
 return [...table].sort((a,b)=>b.points-a.points||(b.goalsFor-b.goalsAgainst)-(a.goalsFor-a.goalsAgainst)||b.goalsFor-a.goalsFor);
}

export function getStartingLineup(save:CareerSave):CareerPlayer[] {
 const attackingCount=save.formation==='4-4-2'?2:save.formation==='4-2-3-1'?1:3;
 const midfieldCount=10-4-attackingCount;
 const ranked=(position:Position,count:number)=>save.squad.filter(player=>player.position===position).sort((a,b)=>b.rating-a.rating).slice(0,count);
 const selected=[...ranked('GK',1),...ranked('ATT',attackingCount),...ranked('MID',midfieldCount),...ranked('DEF',4)];
 const used=new Set(selected.map(player=>player.id));
 for(const player of save.squad.slice().sort((a,b)=>b.rating-a.rating)){
  if(selected.length>=11)break;
  if(!used.has(player.id)){selected.push(player);used.add(player.id);}
 }
 return selected.slice(0,11);
}

export function trainPlayer(save:CareerSave,playerId:string):CareerSave|null {
 const player=save.squad.find(item=>item.id===playerId);
 const cost=250000;
 if(!player||player.rating>=95||save.budget<cost)return null;
 return {...save,budget:save.budget-cost,squad:save.squad.map(item=>item.id===playerId?{...item,rating:item.rating+1,value:item.value+180000}:item)};
}
