import * as THREE from 'three';
import type { FootballerRig, PlayerAnimation } from './player';

export type MatchInput = { forward:boolean; backward:boolean; left:boolean; right:boolean; sprint:boolean; kick:boolean; pass:boolean };
export type BallState = { owner:'user'|'teammate'|'loose'; flight:number; from:THREE.Vector3; to:THREE.Vector3; kind:'pass'|'shot' };

export function updateControlledPlayer(
 rig:FootballerRig, teammate:FootballerRig, opponent:FootballerRig,
 ball:THREE.Group, input:MatchInput, dt:number,
 kickState:{time:number;active:boolean;direction:THREE.Vector3},
 ballState:BallState
):PlayerAnimation {
 const move=new THREE.Vector3(Number(input.right)-Number(input.left),0,Number(input.forward)-Number(input.backward));
 const moving=move.lengthSq()>0;
 if(moving) move.normalize();
 const speed=input.sprint?8.2:4.8;
 rig.root.position.addScaledVector(move,speed*dt);
 rig.root.position.x=THREE.MathUtils.clamp(rig.root.position.x,-49,49);
 rig.root.position.z=THREE.MathUtils.clamp(rig.root.position.z,-31,31);
 if(moving) rig.root.rotation.y=Math.atan2(move.x,move.z);
 const mode:PlayerAnimation=moving?(input.sprint?'sprinting':'running'):'idle';

 // A supporting teammate keeps a passing lane a few metres away.
 const support=new THREE.Vector3(rig.root.position.x-7,0,rig.root.position.z+5);
 support.x=THREE.MathUtils.clamp(support.x,-47,47);
 support.z=THREE.MathUtils.clamp(support.z,-29,29);
 teammate.root.position.lerp(support,Math.min(1,dt*1.7));
 if(teammate.root.position.distanceTo(support)>.15) teammate.root.rotation.y=Math.atan2(support.x-teammate.root.position.x,support.z-teammate.root.position.z);

 // One simple opponent presses the ball carrier or closes down a pass.
 const opponentTarget=ball.position.clone(); opponentTarget.y=0;
 const toBall=opponentTarget.clone().sub(opponent.root.position);
 if(toBall.length()>1.25) {
  toBall.normalize(); opponent.root.position.addScaledVector(toBall,3.15*dt);
  opponent.root.rotation.y=Math.atan2(toBall.x,toBall.z);
 }

 const userFoot=rig.root.position.clone().add(new THREE.Vector3(Math.sin(rig.root.rotation.y),0,Math.cos(rig.root.rotation.y)).multiplyScalar(.82));
 const mateFoot=teammate.root.position.clone().add(new THREE.Vector3(Math.sin(teammate.root.rotation.y),0,Math.cos(teammate.root.rotation.y)).multiplyScalar(.82));

 // Pass to the supporting teammate.
 if(input.pass && ballState.owner==='user' && ballState.flight<=0) {
  ballState.owner='loose'; ballState.kind='pass'; ballState.flight=.72;
  ballState.from.copy(ball.position); ballState.to.copy(mateFoot);
 }
 if(input.kick && ballState.owner==='user' && !kickState.active && ballState.flight<=0) {
  kickState.active=true; kickState.time=0;
  kickState.direction.set(Math.sin(rig.root.rotation.y),0,Math.cos(rig.root.rotation.y));
  ballState.owner='loose'; ballState.kind='shot';
  ballState.from.copy(ball.position);
  ballState.to.copy(rig.root.position).addScaledVector(kickState.direction,18);
  ballState.to.y=0;
 }
 if(ballState.flight>0) {
  ballState.flight=Math.max(0,ballState.flight-dt);
  const t=1-ballState.flight/(ballState.kind==='pass'?.72:.62);
  ball.position.lerpVectors(ballState.from,ballState.to,THREE.MathUtils.clamp(t,0,1));
  ball.position.y=.34+Math.sin(Math.PI*t)*(ballState.kind==='pass'?.75:2.1);
  ball.rotation.x-=dt*10;
  if(ballState.flight===0 && ballState.kind==='pass') ballState.owner='teammate';
  if(ballState.flight===0 && ballState.kind==='shot') ballState.owner='loose';
  return ballState.kind==='pass'?'passing':'shooting';
 }
 if(ballState.owner==='teammate') {
  ball.position.copy(mateFoot); ball.position.y=.34;
  if(ball.position.distanceTo(userFoot)<1.25) ballState.owner='user';
 } else if(ballState.owner==='loose') {
  // A loose ball slows naturally until it can be collected by the nearest player.
  if(ball.position.distanceTo(userFoot)<1.15) ballState.owner='user';
  else if(ball.position.distanceTo(mateFoot)<1.15) ballState.owner='teammate';
 } 
 if(ballState.owner==='user') {
  ball.position.copy(userFoot); ball.position.y=.34;
  if(moving) ball.rotation.x-=dt*speed*.55;
 }
 return mode;
}
