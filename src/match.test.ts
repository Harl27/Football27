import * as THREE from 'three';
import { describe,expect,it } from 'vitest';
import { tryGoalkeeperSave,updateControlledPlayer,updateGoalkeeper,type BallState,type MatchInput,type GoalkeeperSaveState } from './match';
import type { FootballerRig } from './player';

const rig=(x=0,z=0,rotation=0)=>{
 const root=new THREE.Group();
 root.position.set(x,0,z);root.rotation.y=rotation;
 return {root} as unknown as FootballerRig;
};
const input=(overrides:Partial<MatchInput>={}):MatchInput=>({
 forward:false,backward:false,left:false,right:false,sprint:false,kick:false,pass:false,tackle:false,...overrides
});
const ballState=(owner:BallState['owner']='user'):BallState=>({
 owner,flight:0,from:new THREE.Vector3(),to:new THREE.Vector3(),kind:'pass',
 velocity:new THREE.Vector3(),gravity:10.5,lastTouch:'user'
});
const kickState=()=>({time:0,active:false,direction:new THREE.Vector3(1,0,0)});

describe('match controls and ball actions',()=>{
 it('moves the controlled player and clamps them to the pitch',()=>{
  const player=rig(48,30),mate=rig(-10,4),opponent=rig(20,0),ball=new THREE.Group(),state=ballState();
  const mode=updateControlledPlayer(player,mate,opponent,ball,input({forward:true,right:true}),1,kickState(),state,[opponent],[player,mate]);
  expect(mode).toBe('running');
  expect(player.root.position.x).toBe(49);
  expect(player.root.position.z).toBe(31);
 });
 it('starts a pass toward a supporting teammate',()=>{
  const player=rig(0,0),mate=rig(9,2),opponent=rig(35,-10),ball=new THREE.Group(),state=ballState();
  const mode=updateControlledPlayer(player,mate,opponent,ball,input({pass:true}),.016,kickState(),state,[opponent],[player,mate],1,75,true);
  expect(mode).toBe('passing');
  expect(state.owner).toBe('loose');
  expect(state.kind).toBe('pass');
  expect(state.passTarget).toBe('teammate');
  expect(state.flight).toBeGreaterThan(0);
 });
 it('flags a forward pass to a teammate beyond the defensive line as offside',()=>{
  const player=rig(0,0),mate=rig(40,0),opponent=rig(30,0),ball=new THREE.Group(),state=ballState();
  const mode=updateControlledPlayer(player,mate,opponent,ball,input({pass:true}),.016,kickState(),state,[opponent],[player,mate]);
  expect(mode).toBe('passing');
  expect(state.offside).toBe(true);
  expect(state.owner).toBe('opponent');
 });
 it('starts a charged shot using the controlled player rating',()=>{
  const player=rig(0,0),mate=rig(-8,4),opponent=rig(30,10),ball=new THREE.Group(),state=ballState();
  const mode=updateControlledPlayer(player,mate,opponent,ball,input({kick:true,shotPower:.95}),.016,kickState(),state,[opponent],[player,mate],1,90,true);
  expect(mode).toBe('shooting');
  expect(state.kind).toBe('shot');
  expect(state.velocity.x).toBeGreaterThan(0);
  expect(state.velocity.y).toBeGreaterThan(0);
 });
 it('awards a penalty when the CPU fouls the carrier inside the attacking box',()=>{
  const player=rig(40.5,0,0),mate=rig(20,8),opponent=rig(39.4,0,0),ball=new THREE.Group(),state=ballState('user');
  updateControlledPlayer(player,mate,opponent,ball,input(),.016,kickState(),state,[opponent],[player,mate]);
  expect(state.foul).toBe(true);
  expect(state.foulBy).toBe('opponent');
  expect(state.penalty).toBe('user');
 });
 it('awards the CPU a penalty when the user fouls inside their own box',()=>{
  const player=rig(-38.4,0),mate=rig(-25,8),opponent=rig(-39.5,0,Math.PI),ball=new THREE.Group(),state=ballState('opponent');
  updateControlledPlayer(player,mate,opponent,ball,input({tackle:true,sprint:true}),.016,kickState(),state,[opponent],[player,mate]);
  expect(state.foul).toBe(true);
  expect(state.foulBy).toBe('user');
  expect(state.penalty).toBe('opponent');
 });
 it('awards a foul when the user tackles from behind while sprinting',()=>{
  const player=rig(1.1,0),mate=rig(-8,4),opponent=rig(0,0,0),ball=new THREE.Group(),state=ballState('opponent');
  const mode=updateControlledPlayer(player,mate,opponent,ball,input({tackle:true,sprint:true}),.016,kickState(),state,[opponent],[player,mate]);
  expect(mode).toBe('tackling');
  expect(state.foul).toBe(true);
  expect(state.foulBy).toBe('user');
 });
 it('awards a foul when the CPU tackles the ball carrier from behind',()=>{
  const player=rig(0,0,0),mate=rig(-8,4),opponent=rig(-1,0,0),ball=new THREE.Group(),state=ballState('user');
  updateControlledPlayer(player,mate,opponent,ball,input(),.016,kickState(),state,[opponent],[player,mate]);
  expect(state.foul).toBe(true);
  expect(state.foulBy).toBe('opponent');
  expect(state.owner).toBe('user');
 });
});

describe('goalkeeper saves',()=>{
 it('blocks a shot within the goalkeeper reach and clears its velocity',()=>{
  const keeper=rig(50.5,0),ball=new THREE.Group(),state=ballState('loose'),save:GoalkeeperSaveState={remaining:0,direction:1};
  state.kind='shot';state.flight=.3;state.from.set(40,0,0);state.to.set(56,0,0);state.velocity.set(12,1,0);ball.position.set(51.8,1,0);
  expect(tryGoalkeeperSave(keeper,ball,state,save)).toBe(true);
  expect(state.flight).toBe(0);
  expect(state.velocity.length()).toBe(0);
  expect(ball.position.x).toBe(45.8);
  expect(save.remaining).toBeGreaterThan(0);
 });
 it('animates a lateral goalkeeper dive and returns to recovery',()=>{
  const keeper=rig(50.5,0),ball=new THREE.Group(),save:GoalkeeperSaveState={remaining:.62,direction:1,originZ:0};
  expect(updateGoalkeeper(keeper,ball,.1,52,save)).toBe('saving');
  expect(keeper.root.position.z).toBeGreaterThan(0);
  expect(keeper.root.position.y).toBeGreaterThan(0);
 });
});
