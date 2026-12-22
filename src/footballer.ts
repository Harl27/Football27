import * as THREE from 'three';
export type PlayerAnimation='idle'|'walking'|'running'|'sprinting'|'turning'|'kicking'|'passing'|'shooting';
export interface FootballerRig{group:THREE.Group;spine:THREE.Bone;chest:THREE.Bone;head:THREE.Bone;leftArm:THREE.Bone;rightArm:THREE.Bone;leftForearm:THREE.Bone;rightForearm:THREE.Bone;leftThigh:THREE.Bone;rightThigh:THREE.Bone;leftShin:THREE.Bone;rightShin:THREE.Bone;leftFoot:THREE.Bone;rightFoot:THREE.Bone}
const mat=(color:THREE.ColorRepresentation)=>new THREE.MeshStandardMaterial({color,roughness:.78});
function add(parent:THREE.Object3D,geo:THREE.BufferGeometry,m:THREE.Material,pos:[number,number,number],scale?:[number,number,number]){const o=new THREE.Mesh(geo,m);o.position.set(...pos);if(scale)o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function cap(parent:THREE.Object3D,m:THREE.Material,r:number,h:number,pos:[number,number,number]){return add(parent,new THREE.CapsuleGeometry(r,h,5,10),m,pos)}
function jersey(){const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d')!;x.fillStyle='#087f70';x.fillRect(0,0,256,512);x.fillStyle='#d9f2e8';for(let i=20;i<256;i+=56)x.fillRect(i,0,13,512);x.fillStyle='#fff';x.font='bold 112px Arial';x.textAlign='center';x.fillText('17',128,310);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.72})}
export function createFootballer():FootballerRig{
 const group=new THREE.Group();group.name='F27 fictional player 17';const skin=mat('#98694f'),hair=mat('#171b20'),shorts=mat('#102f40'),sock=mat('#e7eee9'),boot=mat('#111a20'),shirt=jersey(),trim=mat('#d7f2e6');
 const hips=new THREE.Bone();hips.name='Hips';hips.position.y=.96;group.add(hips);
 const spine=new THREE.Bone();spine.name='Spine';spine.position.y=.12;hips.add(spine);
 const chest=new THREE.Bone();chest.name='Chest';chest.position.y=.27;spine.add(chest);
 const neck=new THREE.Bone();neck.name='Neck';neck.position.y=.39;chest.add(neck);
 const head=new THREE.Bone();head.name='Head';head.position.y=.12;neck.add(head);
 add(chest,new THREE.LatheGeometry([new THREE.Vector2(.18,-.34),new THREE.Vector2(.23,-.22),new THREE.Vector2(.22,-.02),new THREE.Vector2(.29,.18),new THREE.Vector2(.30,.34),new THREE.Vector2(.22,.42)],18),shirt,[0,0,0]);
 add(chest,new THREE.TorusGeometry(.105,.024,8,24),trim,[0,.4,0]);
 cap(neck,skin,.075,.12,[0,.04,0]);add(head,new THREE.SphereGeometry(.155,18,14),skin,[0,.04,0]);add(head,new THREE.SphereGeometry(.16,18,12),hair,[0,.12,-.018],[1,.58,1.02]);
 for(const s of [-1,1]){add(head,new THREE.SphereGeometry(.018,10,8),mat('#f5eee3'),[s*.057,.055,.139]);add(head,new THREE.SphereGeometry(.009,8,8),mat('#20252a'),[s*.057,.055,.153]);add(head,new THREE.SphereGeometry(.035,10,8),skin,[s*.15,.03,0])}
 const arm=(s:number)=>{const upper=new THREE.Bone();upper.name=s<0?'LeftUpperArm':'RightUpperArm';upper.position.set(s*.31,.28,0);chest.add(upper);cap(upper,shirt,.09,.2,[0,-.13,0]);const fore=new THREE.Bone();fore.name=s<0?'LeftForearm':'RightForearm';fore.position.y=-.28;upper.add(fore);cap(fore,skin,.066,.2,[0,-.13,0]);add(fore,new THREE.SphereGeometry(.065,12,10),skin,[0,-.29,.01]);return{upper,fore}};
 const la=arm(-1),ra=arm(1);
 const leg=(s:number)=>{const thigh=new THREE.Bone();thigh.name=s<0?'LeftThigh':'RightThigh';thigh.position.set(s*.13,-.03,0);hips.add(thigh);cap(thigh,shorts,.12,.2,[0,-.12,0]);cap(thigh,skin,.105,.29,[0,-.37,0]);const shin=new THREE.Bone();shin.name=s<0?'LeftShin':'RightShin';shin.position.y=-.57;thigh.add(shin);cap(shin,sock,.075,.3,[0,-.19,0]);add(shin,new THREE.BoxGeometry(.15,.04,.16),trim,[0,-.34,0]);const foot=new THREE.Bone();foot.name=s<0?'LeftFoot':'RightFoot';foot.position.y=-.4;shin.add(foot);add(foot,new THREE.BoxGeometry(.15,.13,.32),boot,[0,-.01,.09]);add(foot,new THREE.BoxGeometry(.155,.025,.31),trim,[0,-.078,.09]);return{thigh,shin,foot}};
 const l=leg(-1),r=leg(1);return{group,spine,chest,head,leftArm:la.upper,rightArm:ra.upper,leftForearm:la.fore,rightForearm:ra.fore,leftThigh:l.thigh,rightThigh:r.thigh,leftShin:l.shin,rightShin:r.shin,leftFoot:l.foot,rightFoot:r.foot}
}
export function updateFootballer(p:FootballerRig,a:PlayerAnimation,t:number){const bones=[p.spine,p.chest,p.head,p.leftArm,p.rightArm,p.leftForearm,p.rightForearm,p.leftThigh,p.rightThigh,p.leftShin,p.rightShin,p.leftFoot,p.rightFoot];bones.forEach(b=>b.rotation.set(0,0,0));p.group.position.y=.08;p.group.rotation.y=0;
 if(a==='idle'){p.spine.rotation.x=Math.sin(t*2)*.018;p.head.rotation.y=Math.sin(t*.7)*.035;return}
 if(a==='turning'){p.group.rotation.y=Math.sin(t*2.2)*.85;p.spine.rotation.y=-Math.sin(t*2.2)*.12;return}
 if(a==='walking'||a==='running'||a==='sprinting'){const speed=a==='walking'?4.2:a==='running'?7.4:10.2,stride=a==='walking'?.34:a==='running'?.62:.82,s=Math.sin(t*speed);p.leftThigh.rotation.x=s*stride;p.rightThigh.rotation.x=-s*stride;p.leftShin.rotation.x=Math.max(0,-s)*stride*1.2;p.rightShin.rotation.x=Math.max(0,s)*stride*1.2;p.leftArm.rotation.x=-s*stride*.72;p.rightArm.rotation.x=s*stride*.72;p.leftForearm.rotation.x=p.rightForearm.rotation.x=-.32;p.chest.rotation.x=a==='sprinting'?-.12:-.045;p.group.position.y=.08+Math.abs(s)*.035;return}
 const swing=Math.max(0,Math.sin((t%1.35)/1.35*Math.PI*2)),power=a==='shooting'?1.25:a==='kicking'?.95:.55;p.rightThigh.rotation.x=power*swing;p.rightShin.rotation.x=-power*1.1*swing;p.leftThigh.rotation.x=-.18;p.leftArm.rotation.x=-.55;p.rightArm.rotation.x=.35;p.spine.rotation.x=a==='passing'?.08:-.13
}
