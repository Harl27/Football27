import { describe,expect,it } from 'vitest';
import { createRapierBallPhysics } from './physics';

describe('Rapier match physics',()=>{
 it('initialises the WASM world, resolves player collisions and keeps the ball on the pitch',async()=>{
  const physics=await createRapierBallPhysics();
  try{
   physics.addPlayer(1,{x:0,y:.92,z:0});
   physics.addPlayer(2,{x:.2,y:.92,z:0});
   physics.launch({x:-2,y:.34,z:0},{x:8,y:0,z:0});
   let simulated={position:{x:0,y:0,z:0},velocity:{x:0,y:0,z:0}};
   for(let frame=0;frame<120;frame++)simulated=physics.step(1/60,10.5);
   const first=physics.getPlayerPosition(1)!;
   const second=physics.getPlayerPosition(2)!;
   expect(Number.isFinite(simulated.position.x)).toBe(true);
   expect(simulated.position.y).toBeGreaterThan(.25);
   expect(simulated.position.y).toBeLessThan(.5);
   expect(Math.hypot(first.x-second.x,first.z-second.z)).toBeGreaterThan(.45);
  }finally{
   physics.dispose();
  }
 });
});
