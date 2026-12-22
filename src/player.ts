import * as THREE from 'three';

export type PlayerAnimation = 'idle' | 'walking' | 'running' | 'sprinting' | 'turning' | 'kicking' | 'passing' | 'shooting';
export interface FootballerRig {
  root: THREE.Group; hips: THREE.Group; spine: THREE.Group; head: THREE.Group;
  leftArm: THREE.Group; rightArm: THREE.Group; leftForearm: THREE.Group; rightForearm: THREE.Group;
  leftThigh: THREE.Group; rightThigh: THREE.Group; leftShin: THREE.Group; rightShin: THREE.Group;
  leftFoot: THREE.Group; rightFoot: THREE.Group;
}
const skin = new THREE.MeshStandardMaterial({color:'#a96f4d',roughness:0.86});
const shirt = new THREE.MeshStandardMaterial({color:'#176b50',roughness:0.72});
const trim = new THREE.MeshStandardMaterial({color:'#e5c76a',roughness:0.6});
const shorts = new THREE.MeshStandardMaterial({color:'#142b39',roughness:0.82});
const socks = new THREE.MeshStandardMaterial({color:'#f0eee4',roughness:0.9});
const boots = new THREE.MeshStandardMaterial({color:'#d64a35',roughness:0.55});
const dark = new THREE.MeshStandardMaterial({color:'#28201d',roughness:0.9});
function capsule(parent:THREE.Object3D,r:number,length:number,mat:THREE.Material,y:number) {
 const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,length,4,8),mat); m.position.y=y; m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
function sphere(parent:THREE.Object3D,r:number,mat:THREE.Material,x:number,y:number,z:number,s?:THREE.Vector3) {
 const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat); m.position.set(x,y,z); if(s)m.scale.copy(s); m.castShadow=true; parent.add(m); return m;
}
function limb(parent:THREE.Object3D,x:number,y:number,z:number,r:number,len:number,mat:THREE.Material) {
 const p=new THREE.Group(); p.position.set(x,y,z); parent.add(p); capsule(p,r,len,mat,-len*.5); return p;
}
export function createFootballer():FootballerRig {
 const root=new THREE.Group(); root.name='Original Footballer — No. 9'; root.position.set(-4,0,0);
 const hips=new THREE.Group(); hips.position.y=.96; root.add(hips);
 const pelvis=new THREE.Mesh(new THREE.BoxGeometry(.42,.25,.25),shorts); pelvis.position.y=.02; pelvis.castShadow=true; hips.add(pelvis);
 const spine=new THREE.Group(); spine.position.y=.13; hips.add(spine);
 capsule(spine,.255,.55,shirt,.28); sphere(spine,.26,shirt,0,.54,0,new THREE.Vector3(1.05,.72,.82));
 const collar=new THREE.Mesh(new THREE.TorusGeometry(.105,.025,6,20),trim); collar.rotation.x=Math.PI/2; collar.position.set(0,.76,.02); spine.add(collar);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.045,.5,.012),trim); stripe.position.set(0,.31,.238); spine.add(stripe);
 const number=new THREE.Mesh(new THREE.PlaneGeometry(.22,.25),new THREE.MeshBasicMaterial({color:'#f3e6b8'})); number.position.set(0,.36,.252); spine.add(number);
 const neck=new THREE.Group(); neck.position.y=.78; spine.add(neck); capsule(neck,.105,.14,skin,.04);
 const head=new THREE.Group(); head.position.y=.19; neck.add(head);
 sphere(head,.19,skin,0,.04,0,new THREE.Vector3(.9,1.15,.88));
 sphere(head,.045,skin,-.17,.04,0); sphere(head,.045,skin,.17,.04,0);
 sphere(head,.035,skin,0,.005,.17,new THREE.Vector3(.8,.8,1.2));
 sphere(head,.19,dark,0,.17,-.015,new THREE.Vector3(1,.48,.92));
 for(const x of [-.07,.07]) { sphere(head,.018,new THREE.MeshStandardMaterial({color:'#f6eee0'}),x,.075,.16); sphere(head,.009,dark,x,.075,.176); }
 const leftArm=limb(spine,-.29,.66,0,.105,.29,shirt), rightArm=limb(spine,.29,.66,0,.105,.29,shirt);
 const leftForearm=limb(leftArm,0,-.28,0,.078,.27,skin), rightForearm=limb(rightArm,0,-.28,0,.078,.27,skin);
 capsule(leftForearm,.055,.09,skin,-.2); capsule(rightForearm,.055,.09,skin,-.2);
 const leftThigh=limb(hips,-.13,-.06,0,.115,.38,shorts), rightThigh=limb(hips,.13,-.06,0,.115,.38,shorts);
 const leftShin=limb(leftThigh,0,-.38,0,.075,.39,socks), rightShin=limb(rightThigh,0,-.38,0,.075,.39,socks);
 const leftFoot=new THREE.Group(); leftFoot.position.y=-.38; leftShin.add(leftFoot);
 const rightFoot=new THREE.Group(); rightFoot.position.y=-.38; rightShin.add(rightFoot);
 for(const foot of [leftFoot,rightFoot]) {
  const b=new THREE.Mesh(new THREE.BoxGeometry(.14,.105,.29),boots); b.position.set(0,-.025,.095); b.castShadow=true; foot.add(b);
  const sole=new THREE.Mesh(new THREE.BoxGeometry(.145,.025,.3),dark); sole.position.set(0,-.08,.095); foot.add(sole);
 }
 for(const shin of [leftShin,rightShin]) { const band=new THREE.Mesh(new THREE.CylinderGeometry(.077,.077,.055,12),trim); band.position.y=-.08; shin.add(band); }
 return {root,hips,spine,head,leftArm,rightArm,leftForearm,rightForearm,leftThigh,rightThigh,leftShin,rightShin,leftFoot,rightFoot};
}
export function animateFootballer(r:FootballerRig,mode:PlayerAnimation,time:number) {
 const wave=Math.sin(time*(mode==='sprinting'?13:mode==='running'?9:5));
 const stride=mode==='sprinting'?.92:mode==='running'?.68:mode==='walking'?.34:0;
 r.root.position.y=mode==='idle'?0:Math.abs(Math.sin(time*(stride?2.4+stride:2)))*(stride?.045:.012);
 r.hips.rotation.y=mode==='turning'?Math.sin(time*2.2)*.72:Math.sin(time*.7)*.025;
 r.spine.rotation.y=mode==='turning'?-r.hips.rotation.y*.35:Math.sin(time*1.4)*.025;
 r.head.rotation.y=mode==='turning'?Math.sin(time*2.2+.8)*.22:Math.sin(time*.9)*.035;
 r.leftThigh.rotation.x=stride*wave; r.rightThigh.rotation.x=-stride*wave;
 r.leftShin.rotation.x=stride?Math.max(0,-wave)*stride*.85:0;
 r.rightShin.rotation.x=stride?Math.max(0,wave)*stride*.85:0;
 r.leftArm.rotation.x=-r.leftThigh.rotation.x*.7; r.rightArm.rotation.x=-r.rightThigh.rotation.x*.7;
 r.leftForearm.rotation.x=-.35-Math.max(0,wave)*stride*.4; r.rightForearm.rotation.x=-.35-Math.max(0,-wave)*stride*.4;
 r.leftFoot.rotation.x=-r.leftShin.rotation.x*.4; r.rightFoot.rotation.x=-r.rightShin.rotation.x*.4;
 if(mode==='kicking'||mode==='shooting'||mode==='passing') {
  const power=mode==='shooting'?1.25:mode==='kicking'?1:.72, swing=Math.sin(time*1.7);
  r.rightThigh.rotation.x=-Math.max(0,swing)*power*1.15; r.rightShin.rotation.x=Math.max(0,swing)*power*1.5;
  r.leftThigh.rotation.x=-.18; r.leftArm.rotation.x=-.45; r.rightArm.rotation.x=.65;
  r.spine.rotation.x=-.12*power; r.root.rotation.y=-.08;
 } else r.root.rotation.y=0;
}
