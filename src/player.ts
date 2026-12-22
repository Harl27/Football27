import * as THREE from 'three';

export type PlayerAnimation = 'idle' | 'walking' | 'running' | 'sprinting' | 'turning' | 'kicking' | 'passing' | 'shooting' | 'tackling' | 'saving' | 'celebrating';
export interface FootballerRig {
  root: THREE.Group; hips: THREE.Group; spine: THREE.Group; head: THREE.Group;
  leftArm: THREE.Group; rightArm: THREE.Group; leftForearm: THREE.Group; rightForearm: THREE.Group; leftHand: THREE.Group; rightHand: THREE.Group;
  leftThigh: THREE.Group; rightThigh: THREE.Group; leftShin: THREE.Group; rightShin: THREE.Group;
  leftFoot: THREE.Group; rightFoot: THREE.Group;
}
const skin = new THREE.MeshStandardMaterial({color:'#a96f4d',roughness:0.86});
const shirt = new THREE.MeshStandardMaterial({color:'#176b50',roughness:0.72});
shirt.name='team-kit-shirt';
const trim = new THREE.MeshStandardMaterial({color:'#e5c76a',roughness:0.6});
const shorts = new THREE.MeshStandardMaterial({color:'#142b39',roughness:0.82});
const socks = new THREE.MeshStandardMaterial({color:'#f0eee4',roughness:0.9});
const boots = new THREE.MeshStandardMaterial({color:'#d64a35',roughness:0.55});
const dark = new THREE.MeshStandardMaterial({color:'#28201d',roughness:0.9});
function numberMaterial(number:number){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
 const context=canvas.getContext('2d');
 if(context){context.clearRect(0,0,128,128);context.fillStyle='#f4e9c8';context.font='900 92px Arial';context.textAlign='center';context.textBaseline='middle';context.fillText(String(number),64,67);}
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide});
}

const skinPalette=['#a96f4d','#7c503b','#c88f69','#e0ad86','#925f49','#b77c5b'];
const hairPalette=['#241b18','#3a2820','#161b20','#6b452c','#8b5a36'];
function skinForNumber(number:number){const material=skin.clone();material.color.set(skinPalette[Math.abs(number)%skinPalette.length]);return material;}
function hairForNumber(number:number){const material=dark.clone();material.color.set(hairPalette[Math.abs(number*3)%hairPalette.length]);return material;}
function bootsForNumber(number:number){const material=boots.clone();const colors=['#d64a35','#e8e8e2','#e0b73e','#273dba','#1d2428'];material.color.set(colors[Math.abs(number*5)%colors.length]);return material;}
const eyeWhite=new THREE.MeshStandardMaterial({color:'#f5eee2',roughness:.5});

function capsule(parent:THREE.Object3D,r:number,length:number,mat:THREE.Material,y:number) {
 const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,length,4,8),mat); m.position.y=y; m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
function sphere(parent:THREE.Object3D,r:number,mat:THREE.Material,x:number,y:number,z:number,s?:THREE.Vector3) {
 const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat); m.position.set(x,y,z); if(s)m.scale.copy(s); m.castShadow=true; parent.add(m); return m;
}
function limb(parent:THREE.Object3D,x:number,y:number,z:number,r:number,len:number,mat:THREE.Material) {
 const p=new THREE.Group(); p.position.set(x,y,z); parent.add(p); capsule(p,r,len,mat,-len*.5); return p;
}
export function createFootballer(number=9):FootballerRig {
 const root=new THREE.Group(); root.name='Original Footballer — No. '+number; root.position.set(-4,0,0);root.userData.rating=75;root.userData.shirtNumber=number;root.userData.playerName='Player '+number;
 const playerSkin=skinForNumber(number),playerHair=hairForNumber(number),playerBoots=bootsForNumber(number);
 const hips=new THREE.Group(); hips.position.y=.96; root.add(hips);
 const pelvis=new THREE.Mesh(new THREE.BoxGeometry(.42,.25,.25),shorts); pelvis.position.y=.02; pelvis.castShadow=true; hips.add(pelvis);
 const spine=new THREE.Group(); spine.position.y=.13; hips.add(spine);
 capsule(spine,.255,.55,shirt,.28); sphere(spine,.26,shirt,0,.54,0,new THREE.Vector3(1.05,.72,.82));
 const collar=new THREE.Mesh(new THREE.TorusGeometry(.105,.025,6,20),trim); collar.rotation.x=Math.PI/2; collar.position.set(0,.76,.02); spine.add(collar);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.045,.5,.012),trim); stripe.position.set(0,.31,.238); spine.add(stripe);
 const crest=new THREE.Mesh(new THREE.CircleGeometry(.07,6),trim);crest.position.set(.17,.48,.245);spine.add(crest);
 const crestCore=new THREE.Mesh(new THREE.CircleGeometry(.033,6),dark);crestCore.position.set(.17,.48,.251);spine.add(crestCore);
 const sideStripeMat=new THREE.MeshBasicMaterial({color:'#e5c76a'});
 for(const side of [-1,1]){const sideStripe=new THREE.Mesh(new THREE.BoxGeometry(.018,.43,.012),sideStripeMat);sideStripe.position.set(side*.2,.31,.22);spine.add(sideStripe);}
 const numberBadge=new THREE.Mesh(new THREE.PlaneGeometry(.22,.25),numberMaterial(number)); numberBadge.name='shirt-number';numberBadge.position.set(0,.36,.252); spine.add(numberBadge);
 const neck=new THREE.Group(); neck.position.y=.78; spine.add(neck); capsule(neck,.105,.14,playerSkin,.04);
 const head=new THREE.Group(); head.position.y=.19; neck.add(head);
 sphere(head,.19,playerSkin,0,.04,0,new THREE.Vector3(.9,1.15,.88));
 sphere(head,.045,playerSkin,-.17,.04,0); sphere(head,.045,playerSkin,.17,.04,0);
 sphere(head,.035,playerSkin,0,.005,.17,new THREE.Vector3(.8,.8,1.2));
 sphere(head,.19,playerHair,0,.17,-.015,new THREE.Vector3(1,.48,.92));
 for(const x of [-.07,.07]) { sphere(head,.018,new THREE.MeshStandardMaterial({color:'#f6eee0'}),x,.075,.16); sphere(head,.009,dark,x,.075,.176); }
 const leftArm=limb(spine,-.29,.66,0,.105,.29,shirt), rightArm=limb(spine,.29,.66,0,.105,.29,shirt);
 const leftForearm=limb(leftArm,0,-.28,0,.078,.27,playerSkin), rightForearm=limb(rightArm,0,-.28,0,.078,.27,playerSkin);
 capsule(leftForearm,.055,.09,playerSkin,-.2); capsule(rightForearm,.055,.09,playerSkin,-.2);
 const leftHand=new THREE.Group(); leftHand.position.y=-.31; leftForearm.add(leftHand);
 const rightHand=new THREE.Group(); rightHand.position.y=-.31; rightForearm.add(rightHand);
 for(const hand of [leftHand,rightHand]) {
  sphere(hand,.065,playerSkin,0,0,0,new THREE.Vector3(.85,1,.55));
  for(let finger=0;finger<4;finger++) {
   const fx=(finger-1.5)*.027;
   const length=.085-(Math.abs(finger-1.5)*.012);
   const digit=capsule(hand,.014,length,playerSkin,-.065);
   digit.position.x=fx;
   digit.rotation.z=(finger-1.5)*-.11;
  }
  const thumb=capsule(hand,.018,.075,playerSkin,-.045);
  thumb.position.set(.065,-.015,0); thumb.rotation.z=-.85;
 }
 const leftThigh=limb(hips,-.13,-.06,0,.115,.38,shorts), rightThigh=limb(hips,.13,-.06,0,.115,.38,shorts);
 const leftShin=limb(leftThigh,0,-.38,0,.075,.39,socks), rightShin=limb(rightThigh,0,-.38,0,.075,.39,socks);
 const leftFoot=new THREE.Group(); leftFoot.position.y=-.38; leftShin.add(leftFoot);
 const rightFoot=new THREE.Group(); rightFoot.position.y=-.38; rightShin.add(rightFoot);
 for(const foot of [leftFoot,rightFoot]) {
  const b=new THREE.Mesh(new THREE.BoxGeometry(.14,.105,.29),playerBoots); b.position.set(0,-.025,.095); b.castShadow=true; foot.add(b);
  const sole=new THREE.Mesh(new THREE.BoxGeometry(.145,.025,.3),dark); sole.position.set(0,-.08,.095); foot.add(sole);
  for(let stud=0;stud<3;stud++){const spike=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.026,6),dark);spike.position.set((stud-1)*.045,-.095,.18);foot.add(spike);}
 }
 for(const shin of [leftShin,rightShin]) { const band=new THREE.Mesh(new THREE.CylinderGeometry(.077,.077,.055,12),trim); band.position.y=-.08; shin.add(band); }
 return {root,hips,spine,head,leftArm,rightArm,leftForearm,rightForearm,leftHand,rightHand,leftThigh,rightThigh,leftShin,rightShin,leftFoot,rightFoot};
}
export function animateFootballer(r:FootballerRig,mode:PlayerAnimation,time:number) {
 if(mode==='celebrating'){
  r.root.position.y=Math.abs(Math.sin(time*7.5))*.18;
  r.spine.rotation.x=-.18;
  r.leftArm.rotation.x=-1.25;r.rightArm.rotation.x=-1.25;
  r.leftArm.rotation.z=-.82;r.rightArm.rotation.z=.82;
  r.leftForearm.rotation.x=-.62;r.rightForearm.rotation.x=-.62;
  r.leftHand.rotation.x=-.18;r.rightHand.rotation.x=.18;
  r.leftThigh.rotation.x=.16;r.rightThigh.rotation.x=-.16;
  r.leftShin.rotation.x=-.08;r.rightShin.rotation.x=-.08;
  r.head.rotation.x=-.12;
  return;
 }
 if(mode==='saving'){
  r.spine.rotation.x=-.28;
  r.leftArm.rotation.x=-.35;r.rightArm.rotation.x=-.35;
  r.leftArm.rotation.z=-1.15;r.rightArm.rotation.z=1.15;
  r.leftForearm.rotation.x=-.25;r.rightForearm.rotation.x=-.25;
  r.leftThigh.rotation.x=.42;r.rightThigh.rotation.x=-.32;
  r.leftShin.rotation.x=-.22;r.rightShin.rotation.x=-.18;
  return;
 }
 const isWalk=mode==='walking'||mode==='running'||mode==='sprinting';
 const stride=mode==='sprinting'?.92:mode==='running'?.68:mode==='walking'?.34:0;
 const speed=mode==='sprinting'?13:mode==='running'?9:5;
 const wave=Math.sin(time*speed);
 const bounce=isWalk?Math.abs(Math.sin(time*(speed/2)))*.045:0;
 r.root.position.y=bounce;
 r.hips.rotation.y=mode==='turning'?Math.sin(time*2.2)*.18:Math.sin(time*.7)*.018;
 r.spine.rotation.set(isWalk?Math.cos(time*speed)*.035:0,mode==='turning'?-r.hips.rotation.y*.35:Math.sin(time*1.4)*.018,0);
 r.head.rotation.set(0,mode==='turning'?Math.sin(time*2.2+.8)*.22:Math.sin(time*.9)*.025,Math.sin(time*1.1)*.012);
 r.leftThigh.rotation.x=stride*wave;
 r.rightThigh.rotation.x=-stride*wave;
 r.leftShin.rotation.x=stride?Math.max(0,-wave)*stride*.9:0;
 r.rightShin.rotation.x=stride?Math.max(0,wave)*stride*.9:0;
 r.leftArm.rotation.x=-r.leftThigh.rotation.x*.72;
 r.rightArm.rotation.x=-r.rightThigh.rotation.x*.72;
 r.leftArm.rotation.z=.08+Math.sin(time*speed)*.04;
 r.rightArm.rotation.z=-.08-Math.sin(time*speed)*.04;
 r.leftForearm.rotation.x=-.28-Math.max(0,wave)*stride*.35;
 r.rightForearm.rotation.x=-.28-Math.max(0,-wave)*stride*.35;
 r.leftHand.rotation.x=Math.sin(time*speed+.4)*.08;
 r.rightHand.rotation.x=Math.sin(time*speed-.4)*.08;
 r.leftFoot.rotation.x=-r.leftShin.rotation.x*.35;
 r.rightFoot.rotation.x=-r.rightShin.rotation.x*.35;
 if(mode==='tackling'){
  r.spine.rotation.x=.32;
  r.leftThigh.rotation.x=-.78;r.rightThigh.rotation.x=.42;
  r.leftShin.rotation.x=.38;r.rightShin.rotation.x=-.12;
  r.leftArm.rotation.x=-.62;r.rightArm.rotation.x=.48;
  r.leftForearm.rotation.x=-.5;r.rightForearm.rotation.x=-.25;
 } else if(mode==='kicking'||mode==='shooting'||mode==='passing') {
  const cycle=(time*1.35)%5.2;
  const active=cycle<.95;
  const phase=active?cycle/.95:0;
  const swing=active?Math.sin(Math.PI*phase):0;
  const power=mode==='shooting'?1.25:mode==='kicking'?1:.72;
  r.rightThigh.rotation.x=-swing*power*1.12;
  r.rightShin.rotation.x=swing*power*1.42;
  r.leftThigh.rotation.x=-swing*.18;
  r.leftShin.rotation.x=swing*.12;
  r.leftArm.rotation.x=-.42*swing;
  r.rightArm.rotation.x=.62*swing;
  r.leftForearm.rotation.x=-.3;
  r.rightForearm.rotation.x=-.5;
  r.spine.rotation.x=-.12*power*swing;
  r.head.rotation.x=.035*swing;
 } else {
  r.spine.rotation.x=0;
 }
}


export function createLiteFootballer(number=10):FootballerRig {
 const root=new THREE.Group(); root.name='Lightweight fictional footballer — No. '+number;root.userData.rating=70;root.userData.shirtNumber=number;root.userData.playerName='Player '+number;
 const playerSkin=skinForNumber(number),playerHair=hairForNumber(number),playerBoots=bootsForNumber(number);
 const hips=new THREE.Group(); hips.position.y=.96; root.add(hips);
 const pelvis=new THREE.Group(); hips.add(pelvis);
 const spine=new THREE.Group(); spine.position.y=.13; hips.add(spine);
 capsule(spine,.25,.58,shirt,.32);
 const crest=new THREE.Mesh(new THREE.CircleGeometry(.065,6),trim);crest.position.set(.16,.42,.245);spine.add(crest);
 const crestCore=new THREE.Mesh(new THREE.CircleGeometry(.03,6),dark);crestCore.position.set(.16,.42,.251);spine.add(crestCore);
 const sideStripeMat=new THREE.MeshBasicMaterial({color:'#e5c76a'});
 for(const side of [-1,1]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.018,.43,.012),sideStripeMat);stripe.position.set(side*.19,.29,.22);spine.add(stripe);}
 const shirtNumber=new THREE.Mesh(new THREE.PlaneGeometry(.19,.22),numberMaterial(number));shirtNumber.name='shirt-number';shirtNumber.position.set(0,.32,.252);spine.add(shirtNumber);
 const head=new THREE.Group(); head.position.set(0,.86,0); spine.add(head);
 sphere(head,.18,playerSkin,0,.04,0,new THREE.Vector3(.92,1.12,.9));
 sphere(head,.035,playerSkin,-.16,.03,0);sphere(head,.035,playerSkin,.16,.03,0);
 for(const x of [-.065,.065]){sphere(head,.015,eyeWhite,x,.075,.15);sphere(head,.008,dark,x,.075,.165);}
 sphere(head,.028,playerSkin,0,.015,.16,new THREE.Vector3(.8,.8,1.1));
 sphere(head,.17,playerHair,0,.16,-.02,new THREE.Vector3(1,.42,.9));
 const leftArm=limb(spine,-.3,.65,0,.085,.48,shirt);
 const rightArm=limb(spine,.3,.65,0,.085,.48,shirt);
 const leftForearm=new THREE.Group(); leftArm.add(leftForearm);
 const rightForearm=new THREE.Group(); rightArm.add(rightForearm);
 capsule(leftForearm,.065,.25,playerSkin, -.34);
 capsule(rightForearm,.065,.25,playerSkin, -.34);
 const leftHand=new THREE.Group(); leftForearm.add(leftHand);
 const rightHand=new THREE.Group(); rightForearm.add(rightHand);
 const leftThigh=limb(hips,-.13,-.06,0,.105,.38,shorts);
 const rightThigh=limb(hips,.13,-.06,0,.105,.38,shorts);
 const leftShin=limb(leftThigh,0,-.38,0,.07,.38,socks);
 const rightShin=limb(rightThigh,0,-.38,0,.07,.38,socks);
 for(const shin of [leftShin,rightShin]){const band=new THREE.Mesh(new THREE.CylinderGeometry(.072,.072,.045,10),trim);band.position.y=-.07;shin.add(band);}
 const leftFoot=new THREE.Group(); leftFoot.position.y=-.38; leftShin.add(leftFoot);
 const rightFoot=new THREE.Group(); rightFoot.position.y=-.38; rightShin.add(rightFoot);
 for(const foot of [leftFoot,rightFoot]){
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.13,.1,.27),playerBoots);boot.position.set(0,-.02,.09);foot.add(boot);
  const sole=new THREE.Mesh(new THREE.BoxGeometry(.135,.02,.28),dark);sole.position.set(0,-.075,.09);foot.add(sole);
  for(let stud=0;stud<3;stud++){const spike=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.022,6),dark);spike.position.set((stud-1)*.04,-.087,.17);foot.add(spike);}
 }
 return {root,hips,spine,head,leftArm,rightArm,leftForearm,rightForearm,leftHand,rightHand,leftThigh,rightThigh,leftShin,rightShin,leftFoot,rightFoot};
}

export function setFootballerIdentity(rig:FootballerRig,name:string,number:number,rating:number){
 rig.root.name=name;
 rig.root.userData.playerName=name;
 rig.root.userData.shirtNumber=number;
 rig.root.userData.rating=rating;
 rig.root.traverse(object=>{
  if(object instanceof THREE.Mesh&&object.name==='shirt-number'){
   const previous=object.material as THREE.MeshBasicMaterial;
   previous.map?.dispose();
   object.material=numberMaterial(number);
  }
 });
}
