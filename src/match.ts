import * as THREE from 'three';
import type { FootballerRig, PlayerAnimation } from './player';

export type MatchInput = { forward:boolean; backward:boolean; left:boolean; right:boolean; sprint:boolean; kick:boolean; pass:boolean; tackle:boolean; shotPower?:number };
export type BallState = { owner:'user'|'teammate'|'opponent'|'loose'; flight:number; from:THREE.Vector3; to:THREE.Vector3; kind:'pass'|'shot'; passTarget?:'teammate'|'opponent'; velocity:THREE.Vector3; gravity:number; carrierIndex?:number; lastTouch:'user'|'opponent'; offside?:boolean; foul?:boolean; foulBy?:'user'|'opponent'; penalty?:'user'|'opponent'; blocked?:boolean; aiTackle?:boolean; aiTackleCooldown?:number };

export function updateControlledPlayer(
 rig:FootballerRig, teammate:FootballerRig, opponent:FootballerRig,
 ball:THREE.Group, input:MatchInput, dt:number,
 kickState:{time:number;active:boolean;direction:THREE.Vector3},
 ballState:BallState, defenders:FootballerRig[]=[opponent], teammates:FootballerRig[]=[rig,teammate], aiSpeed=1, playerRating=75, physicsDriven=false
):PlayerAnimation {
 const move=new THREE.Vector3(Number(input.forward)-Number(input.backward),0,Number(input.right)-Number(input.left));
 const moving=move.lengthSq()>0;
 if(moving) move.normalize();
 const ratingMultiplier=THREE.MathUtils.clamp(playerRating,50,99)/100;
 const speed=(input.sprint?8.2:4.8)*(.88+ratingMultiplier*.16);
 rig.root.position.addScaledVector(move,speed*dt);
 rig.root.position.x=THREE.MathUtils.clamp(rig.root.position.x,-49,49);
 rig.root.position.z=THREE.MathUtils.clamp(rig.root.position.z,-31,31);
 if(moving) rig.root.rotation.y=Math.atan2(move.z,move.x);
 let mode:PlayerAnimation=moving?(input.sprint?'sprinting':'running'):'idle';
 const activeOpponent=defenders[ballState.carrierIndex??0]??opponent;
 const activeTeammate=teammates[ballState.carrierIndex??teammates.indexOf(teammate)]??teammate;
 ballState.aiTackleCooldown=Math.max(0,(ballState.aiTackleCooldown??0)-dt);

 const support=new THREE.Vector3(rig.root.position.x+(rig.root.position.x>15?5:-7),0,rig.root.position.z+5);
 support.x=THREE.MathUtils.clamp(support.x,-47,47);
 support.z=THREE.MathUtils.clamp(support.z,-29,29);
 teammate.root.position.lerp(support,Math.min(1,dt*1.7));
 if(teammate.root.position.distanceTo(support)>.15) teammate.root.rotation.y=Math.atan2(support.z-teammate.root.position.z,support.x-teammate.root.position.x);

 const target=ball.position.clone(); target.y=0;
 const toBall=target.sub(opponent.root.position);
 if(ballState.owner==='opponent') {
  const goalRun=new THREE.Vector3(-52,0,0).sub(activeOpponent.root.position);
  const userPressure=rig.root.position.clone().sub(activeOpponent.root.position);
  if(userPressure.length()<3.2){
    const escapeSide=new THREE.Vector3(0,0,activeOpponent.root.position.z>=rig.root.position.z?1:-1);
    goalRun.addScaledVector(escapeSide,5.5);
  }
  if(goalRun.lengthSq()>.1){goalRun.normalize();activeOpponent.root.position.addScaledVector(goalRun,2.9*aiSpeed*dt);activeOpponent.root.rotation.y=Math.atan2(goalRun.z,goalRun.x);}
  activeOpponent.root.position.x=THREE.MathUtils.clamp(activeOpponent.root.position.x,-49,49);
  activeOpponent.root.position.z=THREE.MathUtils.clamp(activeOpponent.root.position.z,-31,31);
}
 else if(toBall.length()>1.25) {
  toBall.normalize(); opponent.root.position.addScaledVector(toBall,3.15*aiSpeed*dt);
  opponent.root.rotation.y=Math.atan2(toBall.z,toBall.x);
 }

 const facing=new THREE.Vector3(Math.cos(rig.root.rotation.y),0,Math.sin(rig.root.rotation.y));
 const userFoot=rig.root.position.clone().addScaledVector(facing,.82);

 if(input.tackle && ballState.owner==='opponent' && activeOpponent.root.position.distanceTo(rig.root.position)<2.5) {
  const opponentFacing=new THREE.Vector3(Math.cos(activeOpponent.root.rotation.y),0,Math.sin(activeOpponent.root.rotation.y));
  const approach=rig.root.position.clone().sub(activeOpponent.root.position).normalize();
  const fromBehind=approach.dot(opponentFacing)<-.55;
  mode='tackling';
  if(input.sprint && fromBehind){
   ballState.owner='opponent';ballState.carrierIndex=defenders.indexOf(activeOpponent);ballState.lastTouch='opponent';ballState.flight=0;ballState.foul=true;ballState.foulBy='user';ballState.penalty=activeOpponent.root.position.x< -36.5&&Math.abs(activeOpponent.root.position.z)<20.16?'opponent':undefined;
   ball.position.copy(activeOpponent.root.position).addScaledVector(opponentFacing,.82);ball.position.y=.34;
  } else {
   ballState.owner='user';ballState.carrierIndex=teammates.indexOf(rig);ballState.lastTouch='user';
  }
 }
 if(!input.tackle&&(ballState.owner==='user'||ballState.owner==='teammate')&&(ballState.aiTackleCooldown??0)<=0){
  const carrier=ballState.owner==='user'?rig:activeTeammate;
  let nearestDefender:FootballerRig|undefined,nearestIndex=-1,nearestDistance=1.48;
  defenders.forEach((defender,index)=>{const distance=defender.root.position.distanceTo(carrier.root.position);if(distance<nearestDistance){nearestDistance=distance;nearestDefender=defender;nearestIndex=index;}});
  if(nearestDefender&&nearestIndex>=0){
   const defenderFacing=new THREE.Vector3(Math.cos(nearestDefender.root.rotation.y),0,Math.sin(nearestDefender.root.rotation.y));
   const approach=carrier.root.position.clone().sub(nearestDefender.root.position).normalize();
   const carrierFacing=new THREE.Vector3(Math.cos(carrier.root.rotation.y),0,Math.sin(carrier.root.rotation.y));
   const fromBehind=carrierFacing.dot(approach)>.58;
   if(fromBehind){
    ballState.owner=carrier===rig?'user':'teammate';ballState.carrierIndex=teammates.indexOf(carrier);ballState.lastTouch='user';ballState.flight=0;
    ballState.velocity.set(0,0,0);ballState.foul=true;ballState.foulBy='opponent';ballState.penalty=carrier.root.position.x>36.5&&Math.abs(carrier.root.position.z)<20.16?'user':undefined;ballState.aiTackleCooldown=3.2/Math.max(.7,aiSpeed);
    ball.position.copy(carrier.root.position).addScaledVector(carrierFacing,.82);ball.position.y=.34;
   }else if(defenderFacing.dot(approach)>.08||nearestDistance<1.2){
    ballState.owner='opponent';ballState.carrierIndex=nearestIndex;ballState.lastTouch='opponent';ballState.flight=0;
    ballState.velocity.set(0,0,0);ballState.aiTackle=true;ballState.aiTackleCooldown=2.6/Math.max(.7,aiSpeed);
    ball.position.copy(nearestDefender.root.position).addScaledVector(defenderFacing,.82);ball.position.y=.34;
   }
  }
 }
 if(input.pass && ballState.owner==='user' && ballState.flight<=0) {
  let receiver=teammate,bestScore=Infinity;
  teammates.forEach(candidate=>{
   if(candidate===rig)return;
   const route=candidate.root.position.clone().sub(rig.root.position);
   const distance=route.length();
   if(distance<.01)return;
   const alignment=1-facing.dot(route.normalize());
   let nearestPressure=Infinity;
   defenders.forEach(defender=>{nearestPressure=Math.min(nearestPressure,candidate.root.position.distanceTo(defender.root.position));});
   const pressurePenalty=5/(nearestPressure+.5);
   const score=distance+alignment*5+pressurePenalty;
   if(score<bestScore){bestScore=score;receiver=candidate;}
  });
  const defenderLine=Math.max(...defenders.map(defender=>defender.root.position.x));
  if(facing.x>.15 && receiver.root.position.x>0 && receiver.root.position.x>ball.position.x && receiver.root.position.x>defenderLine){
   ballState.owner='opponent';ballState.carrierIndex=0;ballState.lastTouch='opponent';ballState.flight=0;ballState.passTarget=undefined;ballState.offside=true;
   ball.position.copy(receiver.root.position);ball.position.y=.34;
   return 'passing';
  }
  const receiverFacing=new THREE.Vector3(Math.cos(receiver.root.rotation.y),0,Math.sin(receiver.root.rotation.y));
  ballState.owner='loose';ballState.kind='pass';ballState.passTarget='teammate';ballState.flight=.72;ballState.lastTouch='user';
  ballState.carrierIndex=teammates.indexOf(receiver);
  ballState.from.copy(ball.position);ballState.to.copy(receiver.root.position).addScaledVector(receiverFacing,.82);
  ballState.velocity.copy(ballState.to).sub(ballState.from).divideScalar(.72);ballState.velocity.y=4.2;ballState.gravity=11.67;
 }
 if(input.kick && ballState.owner==='user' && !kickState.active && ballState.flight<=0) {
  kickState.active=true; kickState.time=0;
  kickState.direction.copy(facing);
  const power=THREE.MathUtils.clamp((input.shotPower??.65)*(.9+ratingMultiplier*.2),.25,1);
  ballState.owner='loose'; ballState.kind='shot'; ballState.flight=1.35-power*.35;ballState.lastTouch='user';
  ballState.from.copy(ball.position);
  const goalPlane=facing.x>=0?58:-58;
  const goalDistance=Math.abs(facing.x)>.15?(goalPlane-rig.root.position.x)/facing.x:56;
  const shotDistance=goalDistance>0?goalDistance:56;
  ballState.to.copy(rig.root.position).addScaledVector(facing,shotDistance);
  ballState.to.x=THREE.MathUtils.clamp(ballState.to.x,-58,58);
  ballState.velocity.copy(ballState.to).sub(ballState.from).divideScalar(ballState.flight);
  ballState.velocity.y=4.8+power*1.2;
  ballState.gravity=10.5;
 }
 if(ballState.flight>0) {
  ballState.flight=Math.max(0,ballState.flight-dt);
  if(!physicsDriven){
   ball.position.addScaledVector(ballState.velocity,dt);
   ballState.velocity.y-=ballState.gravity*dt;
  }
  if(!physicsDriven&&ball.position.y<=.34){
   ball.position.y=.34;
   if(ballState.velocity.y< -1.2) ballState.velocity.y=-ballState.velocity.y*.28;
   else ballState.velocity.y=0;
   ballState.velocity.x*=.985;ballState.velocity.z*=.985;
  }
  if(!physicsDriven&&ballState.kind==='shot' && ballState.flight>0){
   for(const sign of [-1,1]){
    const postX=sign*54.8;
    if(Math.abs(ball.position.x-postX)<.24 && Math.abs(Math.abs(ball.position.z)-3.66)<.48){
     ballState.velocity.x*=-.58;ballState.velocity.z*=-.72;
     ballState.flight=Math.max(0,ballState.flight-.08);
    }
    if(Math.abs(ball.position.x-postX)<.3 && Math.abs(ball.position.z)<3.66 && Math.abs(ball.position.y-2.44)<.22){
     ballState.velocity.y=-Math.abs(ballState.velocity.y)*.42;
     ballState.velocity.x*=.72;
     ballState.flight=Math.max(0,ballState.flight-.08);
    }
   }
  }
  if(!physicsDriven) ball.rotation.x-=dt*10;
  if(!physicsDriven&&ballState.kind==='shot' && ballState.flight>0.05){
   const blockers=ballState.lastTouch==='user'?defenders:teammates;
   let blockerIndex=-1,closestBlock=1.05;
   blockers.forEach((player,index)=>{
    const distance=Math.hypot(ball.position.x-player.root.position.x,ball.position.z-player.root.position.z);
    if(distance<closestBlock&&ball.position.y<2.15){closestBlock=distance;blockerIndex=index;}
   });
   if(blockerIndex>=0){
    ballState.flight=0;ballState.owner='loose';ballState.velocity.set(0,0,0);
    ballState.lastTouch=ballState.lastTouch==='user'?'opponent':'user';ballState.blocked=true;
   }
  }
  if(ballState.kind==='pass' && ballState.flight>0){
   if(ballState.passTarget==='teammate' && defenders.some(defender=>ball.position.distanceTo(defender.root.position)<1.15)){
    ballState.flight=0;ballState.owner='opponent';ballState.carrierIndex=defenders.findIndex(defender=>ball.position.distanceTo(defender.root.position)<1.15);ballState.passTarget=undefined;ballState.lastTouch='opponent';
   } else if(ballState.passTarget==='opponent'){
    const interceptorIndex=teammates.findIndex(player=>ball.position.distanceTo(player.root.position)<1.2);
    if(interceptorIndex>=0){
     ballState.flight=0;
     if(teammates[interceptorIndex]===rig){ballState.owner='user';ballState.carrierIndex=teammates.indexOf(rig);}
     else {ballState.owner='teammate';ballState.carrierIndex=interceptorIndex;}
     ballState.passTarget=undefined;ballState.lastTouch='user';
    }
   }
  }
  if(ballState.flight===0) {
   if(!physicsDriven) ball.position.y=.34;
   if(ballState.kind==='pass'){
    if(ballState.owner==='loose') ballState.owner=ballState.passTarget??'teammate';
    ballState.passTarget=undefined;
   } else {ballState.owner='loose';kickState.active=false;}
  }
  return ballState.kind==='pass'?'passing':'shooting';
 }
 if(!physicsDriven&&ballState.owner==='loose' && ballState.flight<=0 && ballState.velocity.lengthSq()>.04){
  ballState.velocity.y=0;
  ball.position.addScaledVector(ballState.velocity,dt);
  const friction=Math.exp(-2.7*dt);
  ballState.velocity.x*=friction;ballState.velocity.z*=friction;
  if(Math.hypot(ballState.velocity.x,ballState.velocity.z)<.32) ballState.velocity.set(0,0,0);
  ball.position.y=.34;
  ball.rotation.z+=ballState.velocity.x*dt*.22;
 }
 if(ballState.owner==='teammate') {
  const carrierFacing=new THREE.Vector3(Math.cos(activeTeammate.root.rotation.y),0,Math.sin(activeTeammate.root.rotation.y));
  ball.position.copy(activeTeammate.root.position).addScaledVector(carrierFacing,.82); ball.position.y=.34;
  if(ball.position.distanceTo(userFoot)<1.25){ballState.owner='user';ballState.carrierIndex=teammates.indexOf(rig);ballState.lastTouch='user';}
 } else if(ballState.owner==='loose') {
  if(ball.position.distanceTo(userFoot)<1.15){ballState.owner='user';ballState.carrierIndex=teammates.indexOf(rig);ballState.lastTouch='user';}
  else {
   let nearestMateIndex=-1,nearestMateDistance=1.15;
   teammates.forEach((player,index)=>{if(player===rig)return;const distance=ball.position.distanceTo(player.root.position);if(distance<nearestMateDistance){nearestMateDistance=distance;nearestMateIndex=index;}});
   if(nearestMateIndex>=0){ballState.owner='teammate';ballState.carrierIndex=nearestMateIndex;ballState.lastTouch='user';}
   else {
    let nearestIndex=-1,nearestDistance=1.2;
    defenders.forEach((defender,index)=>{const distance=ball.position.distanceTo(defender.root.position);if(distance<nearestDistance){nearestDistance=distance;nearestIndex=index;}});
    if(nearestIndex>=0){ballState.owner='opponent';ballState.carrierIndex=nearestIndex;ballState.lastTouch='opponent';}
   }
  }
 } else if(ballState.owner==='opponent') {
  const opponentFacing=new THREE.Vector3(Math.cos(activeOpponent.root.rotation.y),0,Math.sin(activeOpponent.root.rotation.y));
  ball.position.copy(activeOpponent.root.position).addScaledVector(opponentFacing,.82); ball.position.y=.34;
  if(ball.position.distanceTo(userFoot)<1.75 && input.tackle){ballState.owner='user';ballState.carrierIndex=teammates.indexOf(rig);ballState.lastTouch='user';}
 }
 if(ballState.owner==='user') {
  ball.position.copy(userFoot); ball.position.y=.34;
  if(moving) ball.rotation.x-=dt*speed*.55;
 }
 return mode;
}

export type GoalkeeperSaveState={remaining:number;direction:number;originZ?:number};

export function tryGoalkeeperSave(keeper:FootballerRig,ball:THREE.Group,ballState:BallState,save:GoalkeeperSaveState,goalX=52):boolean {
 const sign=Math.sign(goalX)||1;
 const travellingTowardGoal=(ballState.to.x-ballState.from.x)*sign>0;
 if(ballState.kind!=='shot'||ballState.flight<=0||!travellingTowardGoal||Math.abs(ball.position.x-goalX)>3.4) return false;
 const reach=Math.abs(ball.position.z-keeper.root.position.z);
 if(reach>2.0||ball.position.y>3.2) return false;
 save.remaining=.62;save.direction=ball.position.z>=keeper.root.position.z?1:-1;save.originZ=keeper.root.position.z;
 ball.position.x=goalX-sign*6.2;ball.position.y=.38;ballState.flight=0;ballState.owner='loose';ballState.velocity.set(0,0,0);ballState.lastTouch=goalX>0?'opponent':'user';
 return true;
}

export function updateGoalkeeper(keeper:FootballerRig,ball:THREE.Group,dt:number,goalX:number,save?:GoalkeeperSaveState):PlayerAnimation {
 if(save&&save.remaining>0){
  save.remaining=Math.max(0,save.remaining-dt);
  const progress=THREE.MathUtils.clamp(1-save.remaining/.62,0,1);
  const dive=Math.sin(Math.PI*progress);
  keeper.root.position.z=THREE.MathUtils.clamp((save.originZ??0)+save.direction*1.05*progress,-3.15,3.15);
  keeper.root.position.y=.46*dive;
  keeper.root.rotation.x=-save.direction*.82*dive;
  keeper.root.rotation.z=-Math.sign(goalX)*.32*dive;
  if(save.remaining===0){keeper.root.rotation.x=0;keeper.root.rotation.z=0;keeper.root.position.y=0;}
  return 'saving';
 }
 keeper.root.position.y=THREE.MathUtils.damp(keeper.root.position.y,0,10,dt);
 keeper.root.rotation.z=THREE.MathUtils.damp(keeper.root.rotation.z,0,10,dt);
 keeper.root.rotation.x=THREE.MathUtils.damp(keeper.root.rotation.x,0,10,dt);
 const desiredZ=THREE.MathUtils.clamp(ball.position.z,-3.15,3.15);
 const closeToGoal=Math.abs(ball.position.x-goalX)<19;
 if(closeToGoal) {
  keeper.root.position.z=THREE.MathUtils.damp(keeper.root.position.z,desiredZ,5.5,dt);
  keeper.root.position.x=THREE.MathUtils.damp(keeper.root.position.x,goalX- Math.sign(goalX)*1.5,4,dt);
 } else {
  keeper.root.position.z=THREE.MathUtils.damp(keeper.root.position.z,0,2,dt);
  keeper.root.position.x=THREE.MathUtils.damp(keeper.root.position.x,goalX-Math.sign(goalX)*1.5,2,dt);
 }
 keeper.root.rotation.y=goalX>0?Math.PI/2:-Math.PI/2;
 return closeToGoal&&Math.abs(desiredZ-keeper.root.position.z)>.25?'running':'idle';
}
