import * as THREE from 'three';
import type { PlayerAnimation } from './player';

export function createMatchBall() {
  const group = new THREE.Group();
  group.name = 'Match ball';
  const white = new THREE.MeshStandardMaterial({ color:'#f4f2e9', roughness:0.48 });
  const black = new THREE.MeshStandardMaterial({ color:'#20282a', roughness:0.58 });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.34,28,20),white);
  shell.castShadow = true; shell.receiveShadow = true; group.add(shell);

  // Five-sided dark panels laid onto the ball surface.
  const directions = [
    new THREE.Vector3(0,1,0), new THREE.Vector3(0,-1,0),
    new THREE.Vector3(1,0,0), new THREE.Vector3(-1,0,0),
    new THREE.Vector3(0,0,1), new THREE.Vector3(0,0,-1)
  ];
  for (const normal of directions) {
    const shape = new THREE.Shape();
    for (let i=0;i<5;i++) {
      const a = Math.PI*2*i/5 - Math.PI/2;
      const x = Math.cos(a)*0.105, y = Math.sin(a)*0.105;
      if (i===0) shape.moveTo(x,y); else shape.lineTo(x,y);
    }
    shape.closePath();
    const patch = new THREE.Mesh(new THREE.ShapeGeometry(shape),black);
    patch.position.copy(normal.clone().multiplyScalar(0.337));
    patch.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),normal);
    group.add(patch);
  }
  group.position.set(-4,0.34,0.72);
  return group;
}

export function animateMatchBall(ball:THREE.Group, mode:PlayerAnimation, time:number) {
  const kick = mode==='passing' || mode==='shooting' || mode==='kicking';
  if (kick) {
    const cycle = (time*1.35)%5.2;
    if (cycle < 0.95) {
      const t = cycle/0.95;
      const distance = mode==='shooting' ? 19 : mode==='kicking' ? 13 : 11;
      ball.position.set(-4,0.34+Math.sin(Math.PI*t)*(mode==='shooting'?3.4:2.1),0.72+distance*t);
      ball.rotation.x += 0.13;
      ball.rotation.z += 0.04;
    } else {
      ball.position.set(-4,0.34,0.72);
    }
    return;
  }
  if (mode==='walking' || mode==='running' || mode==='sprinting') {
    const speed = mode==='sprinting' ? 5.2 : mode==='running' ? 3.8 : 2.2;
    ball.position.x = -4 + Math.sin(time*speed)*0.24;
    ball.position.z = 0.72 + Math.cos(time*speed)*0.3;
    ball.position.y = 0.34;
    ball.rotation.x += speed*0.012;
    return;
  }
  ball.position.set(-4,0.34,0.72);
}
