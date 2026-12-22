import { useEffect,useState } from 'react';
import {
  CAREER_CLUBS, buyPlayer, getNextOpponent, getTransferTargets, sellPlayer,
  sortedTable, trainPlayer, updateCareerFormation, type CareerSave
} from './career';

type Props={
  save:CareerSave|null;
  onSave:(save:CareerSave)=>void;
  onStart:(club:string)=>void;
  onPlay:()=>void;
  onBack:()=>void;
};

const money=(amount:number)=>'£'+(amount/1000000).toFixed(1)+'m';

export default function CareerMenu({save,onSave,onStart,onPlay,onBack}:Props){
 const [club,setClub]=useState(CAREER_CLUBS[0]);
 const [tab,setTab]=useState<'home'|'squad'|'transfers'|'table'>('home');
 const [notice,setNotice]=useState('');
 const [showNewCareer,setShowNewCareer]=useState(false);
 useEffect(()=>{if(save)setClub(save.club);},[save?.club]);
 if(!save){
  return <div className="career-overlay"><div className="career-panel career-new">
   <span className="career-kicker">DLS 27 · CAREER MODE</span><strong>START A CAREER</strong>
   <p>Choose your fictional club and build a squad from the ground up.</p>
   <label>CHOOSE YOUR CLUB<select value={club} onChange={event=>setClub(event.target.value)}>{CAREER_CLUBS.map(name=><option key={name}>{name}</option>)}</select></label>
   <div className="career-actions"><button onClick={()=>onStart(club)}>CREATE CAREER</button><button className="secondary" onClick={onBack}>BACK</button></div>
  </div></div>;
 }
 const targets=getTransferTargets().filter(target=>!save.squad.some(player=>player.id===target.id));
 const table=sortedTable(save.table);
 const opponent=getNextOpponent(save);
 const buy=(target:ReturnType<typeof getTransferTargets>[number])=>{
  const next=buyPlayer(save,target);
  if(next){onSave(next);setNotice(target.name+' signed successfully.');}
  else setNotice('Not enough budget or squad is full.');
 };
 const sell=(id:string)=>{
  const next=sellPlayer(save,id);
  if(next){onSave(next);setNotice('Player sold.');}
  else setNotice('Keep at least 11 players in your squad.');
 };
 const train=(id:string)=>{const next=trainPlayer(save,id);if(next){onSave(next);const player=next.squad.find(item=>item.id===id);setNotice(player?player.name+' improved to '+player.rating+'.':'Training complete.');}else setNotice('Training costs £250k; player must be below 95 rating.');};
 return <div className="career-overlay"><div className="career-panel">
  <div className="career-header"><div><span className="career-kicker">CAREER MODE</span><strong>{save.club.toUpperCase()}</strong><small>SEASON {save.season} · WEEK {save.week}</small></div><b>{money(save.budget)}</b></div>
  <nav className="career-tabs">
   {(['home','squad','transfers','table'] as const).map(item=><button key={item} className={tab===item?'active':''} onClick={()=>{setTab(item);setNotice('');}}>{item.toUpperCase()}</button>)}
  </nav>
  {notice&&<div className="career-notice">{notice}</div>}
  {tab==='home'&&<div className="career-home">
   <div className="career-next"><span>NEXT FIXTURE</span><strong>{save.club} <i>VS</i> {opponent}</strong><small>League · Matchweek {save.week}</small></div>
   <div className="career-summary"><div><span>SQUAD</span><b>{save.squad.length}/25</b></div><div><span>TRANSFER BUDGET</span><b>{money(save.budget)}</b></div><div><span>FORMATION</span><b>{save.formation}</b></div></div>
   <button className="career-primary" onClick={onPlay}>PLAY NEXT FIXTURE <span>▶</span></button>
   {save.results.length>0&&<div className="career-results"><span>RECENT RESULTS</span>{save.results.slice(-3).reverse().map((result,index)=><small key={index}>{result}</small>)}</div>}
  </div>}
  {tab==='squad'&&<div className="career-listing">
   <div className="career-toolbar"><span>FIRST-TEAM SQUAD · {save.squad.length} PLAYERS</span><select value={save.formation} onChange={event=>onSave(updateCareerFormation(save,event.target.value as CareerSave['formation']))}><option>4-3-3</option><option>4-4-2</option><option>4-2-3-1</option></select></div>
   {save.squad.slice().sort((a,b)=>b.rating-a.rating).map(player=><div className="career-player" key={player.id}><b>{player.rating}</b><span><strong>{player.name}</strong><small>{player.position} · AGE {player.age} · #{player.number}</small></span><small>{money(player.value)}</small><button disabled={player.rating>=95||save.budget<250000} onClick={()=>train(player.id)}>TRAIN</button><button disabled={save.squad.length<=11} onClick={()=>sell(player.id)}>SELL</button></div>)}
  </div>}
  {tab==='transfers'&&<div className="career-listing">
   <div className="career-toolbar"><span>TRANSFER MARKET · {targets.length} AVAILABLE</span><b>{money(save.budget)}</b></div>
   {targets.map(player=><div className="career-player" key={player.id}><b>{player.rating}</b><span><strong>{player.name}</strong><small>{player.position} · AGE {player.age}</small></span><small>{money(player.askingPrice)}</small><button disabled={save.budget<player.askingPrice||save.squad.length>=25} onClick={()=>buy(player)}>SIGN</button></div>)}
   {targets.length===0&&<p className="career-empty">You've signed every available player.</p>}
  </div>}
  {tab==='table'&&<div className="career-listing">
   <div className="league-row league-head"><span>CLUB</span><b>P</b><b>GD</b><b>PTS</b></div>
   {table.map((team,index)=><div className={'league-row '+(team.name===save.club?'user-team':'')} key={team.name}><span>{index+1}. {team.name}</span><b>{team.played}</b><b>{team.goalsFor-team.goalsAgainst}</b><b>{team.points}</b></div>)}
  </div>}
  <div className="career-footer"><button className="secondary" onClick={()=>{setShowNewCareer(false);onBack();}}>BACK TO MODES</button><button className="secondary" onClick={()=>setShowNewCareer(value=>!value)}>NEW CAREER</button></div>
  {showNewCareer&&<div className="career-new career-new-panel">
   <strong>START A FRESH SAVE</strong>
   <p>This replaces your current career save in this browser.</p>
   <label>CHOOSE YOUR CLUB<select value={club} onChange={event=>setClub(event.target.value)}>{CAREER_CLUBS.map(name=><option key={name}>{name}</option>)}</select></label>
   <div className="career-actions"><button onClick={()=>{onStart(club);setShowNewCareer(false);setTab('home');setNotice('New career created.');}}>CREATE NEW CAREER</button><button className="secondary" onClick={()=>setShowNewCareer(false)}>CANCEL</button></div>
  </div>}
 </div></div>;
}
