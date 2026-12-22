import * as THREE from 'three';
import type { FootballerRig, PlayerAnimation } from './player';

export type MatchInput = { forward:boolean; backward:boolean; left:boolean; right:boolean; sprint:boolean; kick:boolean };

export function updateControlledPlayer(
  rig:FootballerRig,
  ball:THREE.Group,
  input:MatchInput,
  dt:number,
  kickState:{time:number;active:boolean;direction:THREE.Vector3},
):PlayerAnimation {
  const move=new THREE.Vector3(
    Number(input.right)-Number(input.left),
    0,
    Number(input.forward)-Number(input.backward)
  );
  const moving=move.lengthSq()>0;
  if(moving) move.normalize();
  const speed=input.sprint?8.2:4.8;
  rig.root.position.addScaledVector(move,speed*dt);
  rig.root.position.x=THREE.MathUtils.clamp(rig.root.position.x,-49,49);
  rig.root.position.z=THREE.MathUtils.clamp(rig.root.position.z,-31,31);
  if(moving) rig.root.rotation.y=Math.atan2(move.x,move.z);
  const mode:PlayerAnimation=moving?(input.sprint?'sprinting':'running'):'idle';

  const forward=new THREE.Vector3(Math.sin(rig.root.rotation.y),0,Math.cos(rig.root.rotation.y));
  const footPoint=rig.root.position.clone().addScaledVector(forward,.82);
  if(input.kick&&!kickState.active) {
    kickState.active=true;
    kickState.time=0;
    kickState.direction=forward.clone();
  }
  if(kickState.active) {
    kickState.time+=dt;
    const t=kickState.time;
    if(t<.78) {
      const travel=Math.min(t/.78,1);
      ball.position.copy(rig.root.position).addScaledVector(kickState.direction,.82+travel*13);
      ball.position.y=.34+Math.sin(Math.PI*travel)*1.15;
      ball.rotation.x-=dt*10;
      return 'shooting';
    }
    kickState.active=false;
  }
  ball.position.copy(footPoint);
  ball.position.y=.34;
  if(moving) ball.rotation.x-=dt*speed*.55;
  return mode;
}
