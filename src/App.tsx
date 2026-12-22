import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createFootballer, createLiteFootballer, animateFootballer, setFootballerIdentity, type PlayerAnimation } from './player';
import { createMatchBall, animateMatchBall } from './ball';
import CareerMenu from './CareerMenu';
import { GameAudio } from './audio';
import { createRapierBallPhysics, type RapierBallPhysics } from './physics';
import { createCareer, loadCareer, saveCareer, completeCareerMatch, getNextOpponent, getStartingLineup, type CareerSave, type CareerPlayer } from './career';
import { updateControlledPlayer, updateGoalkeeper, tryGoalkeeperSave, type MatchInput, type BallState, type GoalkeeperSaveState } from './match';

type View = 'broadcast' | 'wide' | 'corner';
type TouchControlKey = 'forward'|'backward'|'left'|'right'|'sprint'|'kick'|'pass'|'tackle';
const CLUBS=[{name:'Green United',color:'#176b50'},{name:'Red Athletic',color:'#b83b36'},{name:'Blue City',color:'#2865b8'},{name:'Gold County',color:'#c79a32'},{name:'Violet Town',color:'#7547a5'},{name:'Coastal FC',color:'#168b9a'}] as const;
type ClubName=typeof CLUBS[number]['name'];
const FORMATION_OFFSETS={
  '4-3-3':[[-19,-23],[-19,23],[-28,-13],[-28,13],[-39,-20],[-39,20]],
  '4-4-2':[[-16,-25],[-16,-8],[-16,8],[-16,25],[-38,-18],[-38,18]],
  '4-2-3-1':[[-23,-22],[-23,22],[-30,-9],[-30,9],[-41,-20],[-41,20]]
} as const;

function makeLabelTexture(text: string, color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addBox(group: THREE.Group, x: number, y: number, z: number,
  w: number, h: number, d: number, color: THREE.ColorRepresentation,
  material?: THREE.Material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material ?? new THREE.MeshStandardMaterial({ color, roughness: 0.82 })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function createStadium(scene: THREE.Scene) {
  const stadium = new THREE.Group();
  scene.add(stadium);

  // Ground and pitch
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 210),
    new THREE.MeshStandardMaterial({ color: '#17251f', roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.18;
  ground.receiveShadow = true; stadium.add(ground);

  const pitchW = 105, pitchD = 68;
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(pitchW, pitchD),
    new THREE.MeshStandardMaterial({ color: '#277b43', roughness: 1 })
  );
  grass.rotation.x = -Math.PI / 2; grass.position.y = 0;
  grass.receiveShadow = true; stadium.add(grass);

  // Alternating mowing stripes
  for (let i = 0; i < 10; i++) {
    const stripe = new THREE.Mesh(
      new THREE.PlaneGeometry(pitchW / 10, pitchD),
      new THREE.MeshStandardMaterial({ color: i % 2 ? '#2b8548' : '#24743e', roughness: 1 })
    );
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(-pitchW / 2 + pitchW / 20 + i * pitchW / 10, 0.012, 0);
    stadium.add(stripe);
  }

  // Pitch markings drawn as thin 3D strips
  const lineMat = new THREE.MeshBasicMaterial({ color: '#f4f5e9' });
  function line(x1: number, z1: number, x2: number, z2: number, thickness = 0.16) {
    const dx = x2 - x1, dz = z2 - z1;
    const length = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(length, 0.025, thickness), lineMat);
    mesh.position.set((x1+x2)/2, 0.035, (z1+z2)/2);
    mesh.rotation.y = -Math.atan2(dz, dx);
    stadium.add(mesh);
  }
  const x0 = -pitchW/2, x1 = pitchW/2, z0 = -pitchD/2, z1 = pitchD/2;
  line(x0,z0,x1,z0); line(x1,z0,x1,z1); line(x1,z1,x0,z1); line(x0,z1,x0,z0);
  line(0,z0,0,z1);
  const circle = new THREE.Mesh(new THREE.RingGeometry(9.05, 9.22, 96), lineMat);
  circle.rotation.x = -Math.PI/2; circle.position.y = 0.045; stadium.add(circle);
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), lineMat);
  spot.rotation.x = -Math.PI/2; spot.position.set(0,0.05,0); stadium.add(spot);

  // Penalty and six-yard boxes, spots, arcs and corner marks
  for (const sign of [-1, 1]) {
    const goalX = sign * pitchW/2;
    const boxX = goalX - sign * 16.5;
    line(goalX, -20.16, boxX, -20.16); line(boxX,-20.16,boxX,20.16); line(boxX,20.16,goalX,20.16);
    const sixX = goalX - sign * 5.5;
    line(goalX,-9.16,sixX,-9.16); line(sixX,-9.16,sixX,9.16); line(sixX,9.16,goalX,9.16);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), lineMat);
    p.rotation.x = -Math.PI/2; p.position.set(sign * 41.5,0.05,0); stadium.add(p);
    const arc = new THREE.Mesh(new THREE.RingGeometry(9.0,9.17,64,1, sign===1?Math.PI/2: -Math.PI/2, Math.PI), lineMat);
    arc.rotation.x = -Math.PI/2; arc.position.set(sign*41.5,0.04,0); stadium.add(arc);
  }

  // Goals: posts, crossbar and net grid
  for (const sign of [-1,1]) {
    const gx = sign * (pitchW/2 + 2.3);
    const postMat = new THREE.MeshStandardMaterial({ color: '#f4f4ee', roughness: 0.35, metalness: 0.1 });
    addBox(stadium, gx, 1.22, -3.66, 0.18, 2.44, 0.18, '#ffffff', postMat);
    addBox(stadium, gx, 1.22, 3.66, 0.18, 2.44, 0.18, '#ffffff', postMat);
    addBox(stadium, gx, 2.44, 0, 0.18, 0.18, 7.32, '#ffffff', postMat);
    const netMat = new THREE.LineBasicMaterial({ color: '#d9e4dc', transparent: true, opacity: 0.65 });
    const pts: THREE.Vector3[] = [];
    const backX = gx + sign * 2.0;
    for (let z=-3.66; z<=3.67; z+=0.5) {
      pts.push(new THREE.Vector3(gx,0.05,z),new THREE.Vector3(backX,0.05,z));
      pts.push(new THREE.Vector3(backX,0.05,z),new THREE.Vector3(backX,2.42,z));
    }
    for (let y=0.1; y<=2.45; y+=0.4) {
      pts.push(new THREE.Vector3(backX,y,-3.66),new THREE.Vector3(backX,y,3.66));
    }
    stadium.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),netMat));
  }

  // Stands: four continuous tiers around the pitch, with open corner access gaps
  const tierColors = ['#263b48','#304a59','#38586a','#263f4b'];
  const sides = [
    { along: 'long', sign: -1 }, { along: 'long', sign: 1 },
    { along: 'end', sign: -1 }, { along: 'end', sign: 1 }
  ] as const;
  for (const side of sides) {
    for (let tier=0; tier<4; tier++) {
      const y = 4.1 + tier * 3.05;
      const rise = 2.7;
      const depth = 8.8;
      const inner = 39 + tier * 8;
      if (side.along === 'long') {
        const z = side.sign * (inner + depth/2);
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(137 + tier*3, rise, depth),
          new THREE.MeshStandardMaterial({ color: tierColors[tier], roughness: 0.9 })
        );
        block.position.set(0,y,z); block.castShadow=true; block.receiveShadow=true; stadium.add(block);
        // Roof fascia and support columns
        addBox(stadium,0,y+rise/2+0.15,z,140+tier*3,0.35,depth+0.5,'#17242c');
      } else {
        const x = side.sign * (57 + tier*8);
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(depth, rise, 88 + tier*2),
          new THREE.MeshStandardMaterial({ color: tierColors[tier], roughness: 0.9 })
        );
        block.position.set(x,y,0); block.castShadow=true; block.receiveShadow=true; stadium.add(block);
      }
    }
  }

  // Crowd: thousands of low-poly coloured spectator forms using InstancedMesh
  const crowdColors = ['#d9e1e5','#e2b84b','#c84b4b','#397fba','#52a477','#202a38','#ece7d8'];
  const crowdMat = crowdColors.map(c => new THREE.MeshStandardMaterial({ color:c, roughness:1 }));
  const crowdGeo = new THREE.CapsuleGeometry(0.22,0.48,2,5);
  const dummy = new THREE.Object3D();
  const crowdPositions: Array<{x:number,y:number,z:number,rot:number,color:number}> = [];
  let seed = 927;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed-1)/2147483646; };
  // Rows on the long stands
  for (const sign of [-1,1]) {
    for (let row=0; row<4; row++) {
      for (let i=0; i<250; i++) {
        crowdPositions.push({x:-65+i*0.52,y:5.1+row*3.02,z:sign*(43+row*8.8),rot:(rand()-0.5)*0.12,color:Math.floor(rand()*crowdMat.length)});
      }
    }
  }
  // Rows on the end stands
  for (const sign of [-1,1]) {
    for (let row=0; row<4; row++) {
      for (let i=0; i<150; i++) {
        crowdPositions.push({x:sign*(61+row*8.8),y:5.1+row*3.02,z:-34+i*0.46,rot:(rand()-0.5)*0.12,color:Math.floor(rand()*crowdMat.length)});
      }
    }
  }
  const crowdInstances = crowdMat.map((mat,ci) => {
    const list = crowdPositions.filter(p=>p.color===ci);
    const inst = new THREE.InstancedMesh(crowdGeo,mat,list.length);
    list.forEach((p,i)=>{
      dummy.position.set(p.x,p.y,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(1,1,1); dummy.updateMatrix();
      inst.setMatrixAt(i,dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate=true; stadium.add(inst); return inst;
  });

  // Advertising boards on both touchlines and behind goals
  const boardY = 1.0;
  const boardMat = new THREE.MeshStandardMaterial({ color:'#071b25', emissive:'#071b25', roughness:0.55 });
  for (const sign of [-1,1]) {
    const z = sign * 37.5;
    addBox(stadium,0,boardY,z,108,1.15,0.35,'#071b25',boardMat);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(18,0.8), new THREE.MeshBasicMaterial({map:makeLabelTexture('DLS 27  •  PLAY THE GAME','#102e3a')}));
    label.position.set(0,boardY+0.04,z+sign*0.19); label.rotation.y = sign===1?Math.PI:0; stadium.add(label);
    const sideX = sign * 55.5;
    addBox(stadium,sideX,boardY,0,0.35,1.15,67,'#071b25',boardMat);
  }

  // Dugouts
  for (const sign of [-1,1]) {
    const x = sign * 12;
    addBox(stadium,x,1.0,sign*43,12,1.9,3.4,'#263d49');
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.5,0.25,3.8),
      new THREE.MeshStandardMaterial({color:'#9fb4bd',transparent:true,opacity:0.65,roughness:0.2}));
    roof.position.set(x,2.05,sign*43); stadium.add(roof);
    for(let seat=0;seat<8;seat++) addBox(stadium,x-5+seat*1.4,0.65,sign*42.5,0.8,0.65,0.8,'#e4e9e8');
  }

  // Four floodlight towers
  for (const x of [-1,1]) for (const z of [-1,1]) {
    const px=x*78, pz=z*59;
    const poleMat = new THREE.MeshStandardMaterial({color:'#7e9299',metalness:0.65,roughness:0.35});
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.48,25,8),poleMat);
    pole.position.set(px,12.5,pz); pole.castShadow=true; stadium.add(pole);
    addBox(stadium,px,25.2,pz,7,1.1,2.2,'#dce9ed');
    for(let j=0;j<5;j++){
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.8,0.45,0.35),
        new THREE.MeshBasicMaterial({color:'#fff4d4'}));
      lamp.position.set(px-2.5+j*1.25,25.2,pz); stadium.add(lamp);
    }
  }

  // A small centre ball to establish scale
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34,20,16),
    new THREE.MeshStandardMaterial({color:'#f5f5ed',roughness:0.55}));
  ball.position.set(0,0.34,0); stadium.add(ball);

  return stadium;
}

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const audioRef=useRef<GameAudio|null>(null);
  if(!audioRef.current)audioRef.current=new GameAudio();
  const [soundEnabled,setSoundEnabled]=useState(true);
  const [view,setView] = useState<View>('broadcast');
  const [showHelp,setShowHelp] = useState(true);
  const [score,setScore] = useState({home:0,away:0});
  const [matchStats,setMatchStats]=useState({homeShots:0,awayShots:0,homePasses:0,awayPasses:0,homeTackles:0,awayTackles:0,homeSaves:0,awaySaves:0,homeFouls:0,awayFouls:0});
  const [homeClub,setHomeClub]=useState<ClubName>('Green United');
  const [awayClub,setAwayClub]=useState<ClubName>('Red Athletic');
  const homeClubRef=useRef<ClubName>('Green United');
  const awayClubRef=useRef<ClubName>('Red Athletic');
  const [stamina,setStamina] = useState(100);
  const [shotPowerDisplay,setShotPowerDisplay] = useState(0);
  const [activePlayerName,setActivePlayerName]=useState('Player 9');
  const [activePlayerRating,setActivePlayerRating]=useState(75);
  const [matchSeconds,setMatchSeconds] = useState(90);
  const [fullTime,setFullTime] = useState(false);
  const [matchNotice,setMatchNotice] = useState('');
  const [matchStarted,setMatchStarted] = useState(false);
  const [titleScreen,setTitleScreen] = useState(()=>{try{return sessionStorage.getItem('f27-return-career')!=='1';}catch{return true;}});
  const [modeScreen,setModeScreen]=useState(false);
  const [careerScreen,setCareerScreen]=useState(()=>{try{return sessionStorage.getItem('f27-return-career')==='1';}catch{return false;}});
  const [careerSave,setCareerSave]=useState<CareerSave|null>(()=>loadCareer());
  const [isCareerMatch,setIsCareerMatch]=useState(false);
  const careerSaveRef=useRef<CareerSave|null>(careerSave);
  const careerMatchActiveRef=useRef(false);
  const careerOpponentRef=useRef('Red Athletic');
  const careerResultAppliedRef=useRef(false);
  const [isFullscreen,setIsFullscreen] = useState(false);
  const [paused,setPaused] = useState(false);
  const [halfTime,setHalfTime] = useState(false);
  const halfTimeRef=useRef(false);
  const pausedRef=useRef(false);
  const [formation,setFormation] = useState<'4-3-3'|'4-4-2'|'4-2-3-1'>('4-3-3');
  const [difficulty,setDifficulty] = useState<'EASY'|'NORMAL'|'HARD'>('NORMAL');
  const difficultyRef=useRef<'EASY'|'NORMAL'|'HARD'>('NORMAL');
  const formationRef=useRef<'4-3-3'|'4-4-2'|'4-2-3-1'>('4-3-3');
  const matchStartedRef=useRef(false);
  const switchPlayerRef=useRef<()=>void>(()=>{});
  const animationRef = useRef<PlayerAnimation>('idle');
  const controlsRef = useRef<MatchInput | null>(null);
  const sprintHeldRef=useRef(false);
  const shootHeldRef=useRef(false);
  const setTouchControl=(key:TouchControlKey,pressed:boolean)=>{
    if(key==='sprint') sprintHeldRef.current=pressed;
    if(key==='kick') {shootHeldRef.current=pressed;if(!pressed&&controlsRef.current) controlsRef.current.kick=true;}
    if(controlsRef.current&&key!=='kick') controlsRef.current[key]=pressed;
  };
  useEffect(()=>{
    const updateFullscreen=()=>setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange',updateFullscreen);
    try{sessionStorage.removeItem('f27-return-career');}catch{}
    return ()=>document.removeEventListener('fullscreenchange',updateFullscreen);
  },[]);
  const toggleFullscreen=async()=>{
    try{if(document.fullscreenElement) await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
    catch{}
    setIsFullscreen(!!document.fullscreenElement);
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#9bb8c5');
    scene.fog = new THREE.Fog('#9bb8c5',180,330);

    const camera = new THREE.PerspectiveCamera(43,1,0.1,500);
    const lowPowerDevice=window.innerWidth<950||window.innerHeight<560;
    const renderer = new THREE.WebGLRenderer({antialias:!lowPowerDevice,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,lowPowerDevice?1.1:1.5));
    renderer.shadowMap.enabled=!lowPowerDevice;
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.08;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight('#e6f3ff','#26372b',2.0));
    const sun = new THREE.DirectionalLight('#fff0d5',2.7);
    sun.position.set(-55,95,35); sun.castShadow=!lowPowerDevice;
    sun.shadow.mapSize.set(lowPowerDevice?512:1024,lowPowerDevice?512:1024);
    sun.shadow.camera.left=-100; sun.shadow.camera.right=100;
    sun.shadow.camera.top=100; sun.shadow.camera.bottom=-100;
    scene.add(sun);
    const stadium=createStadium(scene);
    const footballer=createFootballer(9);
    scene.add(footballer.root);
    const matchBall=createMatchBall();
    scene.add(matchBall);
    let rapierBallPhysics:RapierBallPhysics|null=null;
    let rapierDisposed=false,rapierInitStarted=false;
    const initialisePhysics=()=>{if(rapierInitStarted)return;rapierInitStarted=true;void createRapierBallPhysics().then(physics=>{if(rapierDisposed)physics.dispose();else rapierBallPhysics=physics;}).catch(()=>{rapierBallPhysics=null;});};
    const teammate=createFootballer(10);
    teammate.root.name='Green team supporting teammate';
    teammate.root.position.set(-11,0,5);
    teammate.root.traverse(object=>{if(object instanceof THREE.Mesh){object.castShadow=false;object.receiveShadow=false;}});
    scene.add(teammate.root);
    const extraTeammates=[createFootballer(7),createFootballer(11)];
    extraTeammates.forEach((player,index)=>{
      player.root.name='Green team supporting player '+(index+2);
      player.root.position.set(-18+index*8,0,index===0?-13:15);
      player.root.traverse(object=>{if(object instanceof THREE.Mesh){object.castShadow=false;object.receiveShadow=false;}});
      scene.add(player.root);
    });
    const greenReservePositions=[[-24,-22],[-24,22],[-32,-12],[-32,12],[-42,-20],[-42,20]];
    const greenReserves=greenReservePositions.map((position,index)=>{
      const greenNumbers=[2,3,4,5,6,8];
      const player=createLiteFootballer(greenNumbers[index]);player.root.name='Green squad player '+(index+5);
      player.root.position.set(position[0],0,position[1]);
      player.root.traverse(object=>{if(object instanceof THREE.Mesh){object.castShadow=false;object.receiveShadow=false;}});
      scene.add(player.root);return player;
    });
    const opponent=createFootballer(9);
    opponent.root.name='Opposition pressing player';
    opponent.root.position.set(5,0,-5);
    opponent.root.rotation.y=Math.PI;
    opponent.root.traverse(object=>{
      if(object instanceof THREE.Mesh){
        const original=Array.isArray(object.material)?object.material:[object.material];
        const copies=original.map(material=>{
          const copy=material.clone();
          if('color' in copy && (copy as THREE.MeshStandardMaterial).color?.getHexString()==='176b50') (copy as THREE.MeshStandardMaterial).color.set('#b83b36');
          return copy;
        });
        object.material=Array.isArray(object.material)?copies:copies[0];
      }
    });
    opponent.root.traverse(object=>{if(object instanceof THREE.Mesh){object.castShadow=false;object.receiveShadow=false;}});
    scene.add(opponent.root);
    const extraOpponents=[createFootballer(7),createFootballer(11)];
    extraOpponents.forEach((player,index)=>{
      player.root.name='Red team defender '+(index+2);
      player.root.position.set(16+index*7,0,index===0?13:-14);
      player.root.rotation.y=Math.PI;
      player.root.traverse(object=>{if(object instanceof THREE.Mesh){object.castShadow=false;object.receiveShadow=false;}});
      player.root.traverse(object=>{
        if(object instanceof THREE.Mesh){
          const mats=Array.isArray(object.material)?object.material:[object.material];
          const copies=mats.map(material=>{
            const copy=material.clone();
            if('color' in copy && (copy as THREE.MeshStandardMaterial).color?.getHexString()==='176b50') (copy as THREE.MeshStandardMaterial).color.set('#b83b36');
            return copy;
          });
          object.material=Array.isArray(object.material)?copies:copies[0];
        }
      });
      scene.add(player.root);
    });
    const redReservePositions=[[15,-22],[15,22],[25,-12],[25,12],[35,-20],[35,20],[27,0]];
    const redReserves=redReservePositions.map((position,index)=>{
      const redNumbers=[2,3,4,5,6,8,10];
      const player=createLiteFootballer(redNumbers[index]);player.root.name='Red squad player '+(index+4);
      player.root.position.set(position[0],0,position[1]);player.root.rotation.y=Math.PI;
      player.root.traverse(object=>{
        if(object instanceof THREE.Mesh){
          object.castShadow=false;object.receiveShadow=false;
          const mats=Array.isArray(object.material)?object.material:[object.material];
          const copies=mats.map(material=>{
            const copy=material.clone();
            if('color' in copy && (copy as THREE.MeshStandardMaterial).color?.getHexString()==='176b50') (copy as THREE.MeshStandardMaterial).color.set('#b83b36');
            return copy;
          });
          object.material=Array.isArray(object.material)?copies:copies[0];
        }
      });
      scene.add(player.root);return player;
    });
    const redOutfieldPlayers=[opponent,...extraOpponents,...redReserves];
    const greenOutfieldPlayers=[footballer,teammate,...extraTeammates,...greenReserves];
    const rosterFirstNames=['Elliot','Mason','Callum','Finley','Jenson','Reuben','Kian','Ellis','Theo','Luca','Rowan','Dexter'];
    const rosterLastNames=['Hayes','Mercer','Vale','Beckett','Lennox','Calder','Rourke','Ellison','Sloane','Whitaker','Huxley','Carver'];
    const rosterIdentity=(club:ClubName,index:number,side:number)=>{
      const clubIndex=Math.max(0,CLUBS.findIndex(item=>item.name===club));
      const code=(clubIndex*19+index*11+side*47)%144;
      return {name:rosterFirstNames[code%12]+' '+rosterLastNames[Math.floor(code/12)],rating:66+((clubIndex*7+index*3+side*5)%19)};
    };
    const applyTeamKits=(home:ClubName,away:ClubName)=>{
      const homeColor=CLUBS.find(club=>club.name===home)?.color??'#176b50';
      const awayColor=CLUBS.find(club=>club.name===away)?.color??'#b83b36';
      const recolor=(players:typeof footballer[],color:string)=>players.forEach(player=>player.root.traverse(object=>{
        if(object instanceof THREE.Mesh){
          const materials=Array.isArray(object.material)?object.material:[object.material];
          materials.forEach(material=>{if(material.name==='team-kit-shirt'&&'color' in material)(material as THREE.MeshStandardMaterial).color.set(color);});
        }
      }));
      recolor(greenOutfieldPlayers,homeColor);recolor(redOutfieldPlayers,awayColor);
      greenOutfieldPlayers.forEach((player,index)=>{const identity=rosterIdentity(home,index,0);player.root.userData.playerName=identity.name;player.root.userData.rating=identity.rating;});
      redOutfieldPlayers.forEach((player,index)=>{const identity=rosterIdentity(away,index,1);player.root.userData.playerName=identity.name;player.root.userData.rating=identity.rating;});
    };
    applyTeamKits(homeClubRef.current,awayClubRef.current);
    let selectedGreenIndex=0;
    const selectionMarker=new THREE.Mesh(new THREE.RingGeometry(.56,.72,32),new THREE.MeshBasicMaterial({color:'#f3d66d',side:THREE.DoubleSide,transparent:true,opacity:.9}));
    selectionMarker.rotation.x=-Math.PI/2;selectionMarker.position.y=.045;
    greenOutfieldPlayers[0].root.add(selectionMarker);

    const homeGoalkeeper=createLiteFootballer(1);
    homeGoalkeeper.root.name='Green team goalkeeper';homeGoalkeeper.root.position.set(-50.5,0,0);
    homeGoalkeeper.root.rotation.y=Math.PI/2;
    homeGoalkeeper.root.traverse(object=>{
      if(object instanceof THREE.Mesh){
        object.castShadow=false;object.receiveShadow=false;
        const mats=Array.isArray(object.material)?object.material:[object.material];
        const copies=mats.map(material=>{
          const copy=material.clone();
          if('color' in copy && (copy as THREE.MeshStandardMaterial).color?.getHexString()==='176b50') (copy as THREE.MeshStandardMaterial).color.set('#d8a83d');
          return copy;
        });
        object.material=Array.isArray(object.material)?copies:copies[0];
      }
    });
    scene.add(homeGoalkeeper.root);
    const applyCareerLineup=(lineup:CareerPlayer[])=>{
      if(lineup[0])setFootballerIdentity(homeGoalkeeper,lineup[0].name,lineup[0].number,lineup[0].rating);
      greenOutfieldPlayers.forEach((player,index)=>{const squadPlayer=lineup[index+1];if(squadPlayer)setFootballerIdentity(player,squadPlayer.name,squadPlayer.number,squadPlayer.rating);});
    };
    const allOutfieldPlayers=[footballer,teammate,...extraTeammates,...greenReserves,opponent,...extraOpponents,...redReserves];
    const resolvePlayerSpacing=(players:typeof footballer[])=>{
      for(let i=0;i<players.length;i++) for(let j=i+1;j<players.length;j++){
        const a=players[i].root.position,b=players[j].root.position;
        const dx=b.x-a.x,dz=b.z-a.z,distance=Math.hypot(dx,dz),minimum=1.12;
        if(distance>0.001&&distance<minimum){const push=(minimum-distance)*.32/distance;a.x-=dx*push;a.z-=dz*push;b.x+=dx*push;b.z+=dz*push;}
      }
      players.forEach(player=>{player.root.position.x=THREE.MathUtils.clamp(player.root.position.x,-49,49);player.root.position.z=THREE.MathUtils.clamp(player.root.position.z,-31,31);});
    };
    const goalkeeper=createFootballer(1);
    goalkeeper.root.name='Opposition goalkeeper';
    goalkeeper.root.position.set(50.5,0,0);
    goalkeeper.root.rotation.y=-Math.PI/2;
    goalkeeper.root.traverse(object=>{
      if(object instanceof THREE.Mesh){
        const original=Array.isArray(object.material)?object.material:[object.material];
        const copies=original.map(material=>{
          const copy=material.clone();
          if('color' in copy && (copy as THREE.MeshStandardMaterial).color?.getHexString()==='176b50') (copy as THREE.MeshStandardMaterial).color.set('#2865b8');
          return copy;
        });
        object.material=Array.isArray(object.material)?copies:copies[0];
      }
    });
    goalkeeper.root.traverse(object=>{if(object instanceof THREE.Mesh){object.castShadow=false;object.receiveShadow=false;}});
    scene.add(goalkeeper.root);
    const allMatchPlayers=[...allOutfieldPlayers,goalkeeper,homeGoalkeeper];
    const ballState:BallState={owner:'user' as 'user'|'teammate'|'opponent'|'loose',flight:0,from:new THREE.Vector3(),to:new THREE.Vector3(),kind:'pass' as 'pass'|'shot',passTarget:undefined as 'teammate'|'opponent'|undefined,velocity:new THREE.Vector3(),gravity:0,carrierIndex:0,lastTouch:'user' as 'user'|'opponent',offside:undefined as boolean|undefined,foul:undefined as boolean|undefined,blocked:undefined as boolean|undefined,aiTackle:false,aiTackleCooldown:0};
    switchPlayerRef.current=()=>{if(ballState.owner==='user'){ballState.owner='teammate';ballState.carrierIndex=selectedGreenIndex;}selectedGreenIndex=(selectedGreenIndex+1)%greenOutfieldPlayers.length;greenOutfieldPlayers[selectedGreenIndex].root.add(selectionMarker);};
    const goalkeeperSave:GoalkeeperSaveState={remaining:0,direction:1};
    const homeGoalkeeperSave:GoalkeeperSaveState={remaining:0,direction:1};
    const clock=new THREE.Clock();
    const input:MatchInput={forward:false,backward:false,left:false,right:false,sprint:false,kick:false,pass:false,tackle:false};
    controlsRef.current=input;
    const keyDown=(e:KeyboardEvent)=>{
      const k=e.key.toLowerCase();
      if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
      if(k==='w'||k==='arrowup') input.forward=true;
      if(k==='s'||k==='arrowdown') input.backward=true;
      if(k==='a'||k==='arrowleft') input.left=true;
      if(k==='d'||k==='arrowright') input.right=true;
      if(k==='shift') sprintHeldRef.current=true;
      if(k===' ') shootHeldRef.current=true;
      if(k==='e') input.pass=true;
      if(k==='f') input.tackle=true;
      if(k==='q') switchPlayerRef.current();
      if(k==='escape'&&!halfTimeRef.current){pausedRef.current=!pausedRef.current;setPaused(pausedRef.current);clearInput();}
    };
    const keyUp=(e:KeyboardEvent)=>{
      const k=e.key.toLowerCase();
      if(k==='w'||k==='arrowup') input.forward=false;
      if(k==='s'||k==='arrowdown') input.backward=false;
      if(k==='a'||k==='arrowleft') input.left=false;
      if(k==='d'||k==='arrowright') input.right=false;
      if(k==='shift') sprintHeldRef.current=false;
      if(k===' ') {shootHeldRef.current=false;input.kick=true;}
      if(k==='f') input.tackle=false;
    };
    window.addEventListener('keydown',keyDown);
    window.addEventListener('keyup',keyUp);
    const clearInput=()=>{input.forward=false;input.backward=false;input.left=false;input.right=false;input.sprint=false;sprintHeldRef.current=false;shootHeldRef.current=false;shotCharge=0;setShotPowerDisplay(0);input.kick=false;input.pass=false;input.tackle=false;};
    window.addEventListener('blur',clearInput);
    const pauseWhenHidden=()=>{if(document.hidden&&matchStartedRef.current&&!matchFinished){pausedRef.current=true;setPaused(true);clearInput();}};
    document.addEventListener('visibilitychange',pauseWhenHidden);
    const kickState={time:0,active:false,direction:new THREE.Vector3(0,0,1)};
    let controlStarted=false;
    let matchElapsed=0;
    let homeGoals=0,awayGoals=0;
    let rapierWasMoving=false,rapierPlayersRegistered=false;
    let lastClockDisplay=90;
    let matchFinished=false;
    let oppositionPassTimer=0;
    let oppositionShotCooldown=0;
    const difficultyScale={EASY:.82,NORMAL:1,HARD:1.18};
    let tackleAnimationTimer=0;
    let noticeRemaining=0;
    let celebrationRemaining=0;
    let celebrationSide:'home'|'away'|null=null;
    let halfTimeRemaining=0;
    let halfTimeTriggered=false;

    // Drag-to-orbit controls, deliberately lightweight and dependency-free.
    let dragging=false, lastX=0,lastY=0;
    let theta=0.62, phi=1.05, radius=105;
    const target=new THREE.Vector3(-2,4,0);
    const updateCamera=()=>{
      const x=target.x+radius*Math.sin(phi)*Math.sin(theta);
      const y=target.y+radius*Math.cos(phi);
      const z=target.z+radius*Math.sin(phi)*Math.cos(theta);
      camera.position.set(x,y,z); camera.lookAt(target);
    };
    updateCamera();
    const down=(e:PointerEvent)=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);};
    const move=(e:PointerEvent)=>{if(!dragging)return;theta-=(e.clientX-lastX)*0.006;phi=Math.max(0.32,Math.min(1.45,phi+(e.clientY-lastY)*0.004));lastX=e.clientX;lastY=e.clientY;updateCamera();};
    const up=()=>{dragging=false;};
    const wheel=(e:WheelEvent)=>{radius=Math.max(95,Math.min(230,radius+e.deltaY*0.08));updateCamera();};
    renderer.domElement.addEventListener('pointerdown',down);
    renderer.domElement.addEventListener('pointermove',move);
    renderer.domElement.addEventListener('pointerup',up);
    renderer.domElement.addEventListener('pointercancel',up);
    renderer.domElement.addEventListener('wheel',wheel,{passive:true});

    const resize=()=>{
      const w=mount.clientWidth,h=mount.clientHeight;
      camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
    };
    const ro=new ResizeObserver(resize);ro.observe(mount);resize();
    let frame=0;
    let playerStamina=100,displayedStamina=100,shotCharge=0,displayedShotPower=0,lastActivePlayer=-1;
    const animate=()=>{
      frame=requestAnimationFrame(animate);
      if(matchStartedRef.current&&!rapierInitStarted)initialisePhysics();
      const dt=Math.min(clock.getDelta(),0.04);
      const elapsed=clock.elapsedTime;
      if(celebrationRemaining>0){celebrationRemaining=Math.max(0,celebrationRemaining-dt);if(celebrationRemaining===0)celebrationSide=null;}
      if(halfTimeRef.current){
        halfTimeRemaining=Math.max(0,halfTimeRemaining-dt);
        if(halfTimeRemaining===0){halfTimeRef.current=false;pausedRef.current=false;setHalfTime(false);setPaused(false);}
      }
      const hasInput=input.forward||input.backward||input.left||input.right||input.kick||input.pass||input.tackle;
      if(matchStartedRef.current||hasInput) controlStarted=true;
      if(controlStarted && !matchFinished && !pausedRef.current){
        matchElapsed+=dt;
        if(!halfTimeTriggered && matchElapsed>=45){halfTimeTriggered=true;halfTimeRef.current=true;halfTimeRemaining=5;pausedRef.current=true;setHalfTime(true);}
        const remaining=Math.max(0,90-Math.floor(matchElapsed));
        if(remaining!==lastClockDisplay){lastClockDisplay=remaining;setMatchSeconds(remaining);}
        if(remaining===0 && !matchFinished){
          matchFinished=true;setFullTime(true);audioRef.current?.whistle();input.forward=false;input.backward=false;input.left=false;input.right=false;input.sprint=false;
          if(careerMatchActiveRef.current&&!careerResultAppliedRef.current&&careerSaveRef.current){
            const nextCareer=completeCareerMatch(careerSaveRef.current,homeGoals,awayGoals,careerOpponentRef.current);
            careerSaveRef.current=nextCareer;setCareerSave(nextCareer);saveCareer(nextCareer);careerResultAppliedRef.current=true;
          }
        }
        if(shootHeldRef.current) shotCharge=Math.min(1,shotCharge+dt*.85);
        if(input.kick){input.shotPower=Math.max(.25,shotCharge);shotCharge=0;}
        const shotDisplay=shootHeldRef.current?Math.round(shotCharge*100):0;
        if(shotDisplay!==displayedShotPower){displayedShotPower=shotDisplay;setShotPowerDisplay(shotDisplay);}
        const isMoving=input.forward||input.backward||input.left||input.right;
        if(sprintHeldRef.current&&isMoving&&playerStamina>0) playerStamina=Math.max(0,playerStamina-dt*22);
        else playerStamina=Math.min(100,playerStamina+dt*14);
        input.sprint=sprintHeldRef.current&&playerStamina>0&&isMoving;
        const staminaDisplay=Math.ceil(playerStamina);
        if(staminaDisplay!==displayedStamina){displayedStamina=staminaDisplay;setStamina(staminaDisplay);}
        const controlledPlayer=greenOutfieldPlayers[selectedGreenIndex]??footballer;
        if(selectedGreenIndex!==lastActivePlayer){lastActivePlayer=selectedGreenIndex;setActivePlayerName(String(controlledPlayer.root.userData.playerName??controlledPlayer.root.name));setActivePlayerRating(Number(controlledPlayer.root.userData.rating??75));}
        const supportPlayer=greenOutfieldPlayers.find((player,index)=>index!==selectedGreenIndex)??teammate;
        const ownerBeforeUpdate=ballState.owner;
        const greenShotAttempt=input.kick&&ownerBeforeUpdate==='user';
        const greenPassAttempt=input.pass&&ownerBeforeUpdate==='user';
        const greenTackleAttempt=input.tackle&&ownerBeforeUpdate==='opponent';
        const nextAnimation=updateControlledPlayer(controlledPlayer,supportPlayer,opponent,matchBall,input,dt,kickState,ballState,redOutfieldPlayers,greenOutfieldPlayers,difficultyScale[difficultyRef.current],Number(controlledPlayer.root.userData.rating??75),!!rapierBallPhysics);
        if(greenShotAttempt){setMatchStats(previous=>({...previous,homeShots:previous.homeShots+1}));audioRef.current?.kick(input.shotPower??.65);}
        if(greenPassAttempt){setMatchStats(previous=>({...previous,homePasses:previous.homePasses+1}));audioRef.current?.pass();}
        if(greenTackleAttempt&&ballState.owner==='user'){setMatchStats(previous=>({...previous,homeTackles:previous.homeTackles+1}));audioRef.current?.tackle();}
        if(nextAnimation==='tackling'){tackleAnimationTimer=.38;animationRef.current='tackling';}
        else if(tackleAnimationTimer>0){tackleAnimationTimer=Math.max(0,tackleAnimationTimer-dt);animationRef.current=tackleAnimationTimer>0?'tackling':nextAnimation;}
        else animationRef.current=nextAnimation;
        if(ownerBeforeUpdate==='loose' && ballState.owner==='teammate'){selectedGreenIndex=ballState.carrierIndex??selectedGreenIndex;greenOutfieldPlayers[selectedGreenIndex].root.add(selectionMarker);}
        if(ballState.blocked){setMatchNotice('SHOT BLOCKED');noticeRemaining=1.4;audioRef.current?.tackle();ballState.blocked=false;}
        if(ballState.aiTackle){setMatchNotice('TACKLED — POSSESSION LOST');noticeRemaining=1.4;audioRef.current?.tackle();setMatchStats(previous=>({...previous,awayTackles:previous.awayTackles+1}));ballState.aiTackle=false;}
        if(ballState.offside){setMatchNotice('OFFSIDE');noticeRemaining=2;ballState.offside=false;}
        if(ballState.foul){
          setMatchNotice(ballState.penalty?'PENALTY':'FREE KICK');noticeRemaining=ballState.penalty?3:2.4;audioRef.current?.whistle();
          if(ballState.foulBy==='user'){
            setMatchStats(previous=>({...previous,homeFouls:previous.homeFouls+1}));
            const fouledCarrier=redOutfieldPlayers[ballState.carrierIndex??0]??opponent;
            let nearestDefender=0,nearestDistance=Infinity;
            greenOutfieldPlayers.forEach((player,index)=>{const distance=player.root.position.distanceTo(fouledCarrier.root.position);if(distance<nearestDistance){nearestDistance=distance;nearestDefender=index;}});
            selectedGreenIndex=nearestDefender;greenOutfieldPlayers[selectedGreenIndex].root.add(selectionMarker);
          }else{
            setMatchStats(previous=>({...previous,awayFouls:previous.awayFouls+1}));
            selectedGreenIndex=ballState.carrierIndex??selectedGreenIndex;
            greenOutfieldPlayers[selectedGreenIndex]?.root.add(selectionMarker);
          }
          if(ballState.penalty==='user'){
            const kicker=greenOutfieldPlayers[selectedGreenIndex]??footballer;
            kicker.root.position.set(40.5,0,0);kicker.root.rotation.y=0;
            ballState.owner='user';ballState.carrierIndex=selectedGreenIndex;ballState.lastTouch='user';
            ballState.flight=0;ballState.velocity.set(0,0,0);ballState.passTarget=undefined;
            matchBall.position.set(41.32,.34,0);
          }else if(ballState.penalty==='opponent'){
            const kicker=redOutfieldPlayers[0]??opponent;
            kicker.root.position.set(-40.5,0,0);kicker.root.rotation.y=Math.PI;
            ballState.owner='opponent';ballState.carrierIndex=0;ballState.lastTouch='opponent';
            ballState.flight=0;ballState.velocity.set(0,0,0);ballState.passTarget=undefined;
            matchBall.position.set(-41.32,.34,0);oppositionShotCooldown=.35;
          }
          ballState.foul=false;ballState.foulBy=undefined;ballState.penalty=undefined;
        }
        if(ownerBeforeUpdate!=='opponent' && ballState.owner==='opponent'){
          const redCarrier=redOutfieldPlayers[ballState.carrierIndex??0]??opponent;
          let nearestIndex=0,nearestDistance=Infinity;
          greenOutfieldPlayers.forEach((player,index)=>{const distance=player.root.position.distanceTo(redCarrier.root.position);if(distance<nearestDistance){nearestDistance=distance;nearestIndex=index;}});
          selectedGreenIndex=nearestIndex;greenOutfieldPlayers[selectedGreenIndex].root.add(selectionMarker);
        }
        input.kick=false;input.shotPower=undefined;input.pass=false;input.tackle=false;
        if(noticeRemaining>0){noticeRemaining=Math.max(0,noticeRemaining-dt);if(noticeRemaining===0)setMatchNotice('');}
        const carrierPlayer=redOutfieldPlayers[ballState.carrierIndex??0]??opponent;
        oppositionShotCooldown=Math.max(0,oppositionShotCooldown-dt);
        if(ballState.owner==='opponent' && ballState.flight<=0){
          oppositionPassTimer+=dt;
          if(carrierPlayer.root.position.x< -36 && oppositionShotCooldown===0){
            const targetZ=THREE.MathUtils.clamp(carrierPlayer.root.position.z*.28,-2.1,2.1);
            ballState.owner='loose';ballState.kind='shot';ballState.passTarget=undefined;ballState.flight=.68;
            ballState.from.copy(matchBall.position);ballState.to.set(-58,1.05,targetZ);
            ballState.velocity.copy(ballState.to).sub(ballState.from).divideScalar(.68);ballState.velocity.y=10;ballState.gravity=29.4;
            setMatchStats(previous=>({...previous,awayShots:previous.awayShots+1}));audioRef.current?.kick(.8);
            oppositionShotCooldown=4.5/difficultyScale[difficultyRef.current];oppositionPassTimer=0;
          } else if(oppositionPassTimer>2.8/difficultyScale[difficultyRef.current]){
            let receiverIndex=-1,bestPassScore=Infinity;
            redOutfieldPlayers.forEach((candidate,index)=>{
              if(index===(ballState.carrierIndex??0)) return;
              const distance=candidate.root.position.distanceTo(carrierPlayer.root.position);
              const nearestPressure=Math.min(...greenOutfieldPlayers.map(player=>player.root.position.distanceTo(candidate.root.position)));
              const forwardProgress=carrierPlayer.root.position.x-candidate.root.position.x;
              const score=distance+5/(nearestPressure+.5)-forwardProgress*.25;
              if(score<bestPassScore){bestPassScore=score;receiverIndex=index;}
            });
            if(receiverIndex<0) receiverIndex=(ballState.carrierIndex??0)===0?1:0;
            const receiver=redOutfieldPlayers[receiverIndex];
            const greenDefenderLine=Math.min(...greenOutfieldPlayers.map(player=>player.root.position.x));
            if(receiver.root.position.x<0 && receiver.root.position.x<matchBall.position.x && receiver.root.position.x<greenDefenderLine){
              let nearestGreen=0,nearestDistance=Infinity;
              greenOutfieldPlayers.forEach((player,index)=>{const distance=player.root.position.distanceTo(receiver.root.position);if(distance<nearestDistance){nearestDistance=distance;nearestGreen=index;}});
              selectedGreenIndex=nearestGreen;greenOutfieldPlayers[selectedGreenIndex].root.add(selectionMarker);
              ballState.owner='user';ballState.carrierIndex=nearestGreen;ballState.lastTouch='user';ballState.flight=0;ballState.passTarget=undefined;ballState.offside=true;
              matchBall.position.copy(greenOutfieldPlayers[nearestGreen].root.position).add(new THREE.Vector3(.82,0,0));matchBall.position.y=.34;
            } else {
              const receiverFacing=new THREE.Vector3(Math.cos(receiver.root.rotation.y),0,Math.sin(receiver.root.rotation.y));
              ballState.owner='loose';ballState.kind='pass';ballState.passTarget='opponent';ballState.flight=.76;ballState.lastTouch='opponent';
              ballState.from.copy(matchBall.position);
              ballState.to.copy(receiver.root.position).addScaledVector(receiverFacing,.85);
              ballState.velocity.copy(ballState.to).sub(ballState.from).divideScalar(.76);ballState.velocity.y=4.2;ballState.gravity=11.05;
              ballState.carrierIndex=receiverIndex;
            }
            setMatchStats(previous=>({...previous,awayPasses:previous.awayPasses+1}));audioRef.current?.pass();
            oppositionPassTimer=0;
          }
        } else if(ballState.owner!=='loose' || ballState.flight<=0){oppositionPassTimer=0;}
        if(teammate!==controlledPlayer && teammate!==supportPlayer){
          const teammateTarget=controlledPlayer.root.position.clone().add(new THREE.Vector3(controlledPlayer.root.position.x>15?5:-12,0,5));
          teammateTarget.x=THREE.MathUtils.clamp(teammateTarget.x,-46,46);teammateTarget.z=THREE.MathUtils.clamp(teammateTarget.z,-28,28);
          teammate.root.position.lerp(teammateTarget,Math.min(1,dt*1.1));
          const teammateDelta=teammateTarget.clone().sub(teammate.root.position);
          if(teammateDelta.lengthSq()>.04) teammate.root.rotation.y=Math.atan2(teammateDelta.z,teammateDelta.x);
          animateFootballer(teammate,teammateDelta.length()>1.4?'running':'idle',elapsed);
        } else if(teammate!==controlledPlayer) animateFootballer(teammate,teammate.root.position.distanceTo(controlledPlayer.root.position)>1.5?'running':'idle',elapsed);
        const supportOffsets=controlledPlayer.root.position.x>15?[new THREE.Vector3(4,0,-12),new THREE.Vector3(5,0,13)]:[new THREE.Vector3(-12,0,-12),new THREE.Vector3(-17,0,13)];
        extraTeammates.forEach((player,index)=>{
          if(player===controlledPlayer) return;
          if(player===supportPlayer){animateFootballer(player,player.root.position.distanceTo(controlledPlayer.root.position)>1.5?'running':'idle',elapsed);return;}
          const desired=controlledPlayer.root.position.clone().add(supportOffsets[index]);
          desired.x=THREE.MathUtils.clamp(desired.x,-46,46);
          desired.z=THREE.MathUtils.clamp(desired.z,-29,29);
          player.root.position.lerp(desired,Math.min(1,dt*1.15));
          const delta=desired.clone().sub(player.root.position);
          if(delta.lengthSq()>.04) player.root.rotation.y=Math.atan2(delta.z,delta.x);
          animateFootballer(player,delta.length()>.25?'running':'idle',elapsed);
        });
        greenReserves.forEach((player,index)=>{
          if(player===controlledPlayer) return;
          if(player===supportPlayer){animateFootballer(player,player.root.position.distanceTo(controlledPlayer.root.position)>1.5?'running':'idle',elapsed);return;}
          const offsets=FORMATION_OFFSETS[formationRef.current];
          const offset=offsets[index];
          const attackRun=controlledPlayer.root.position.x>14&&index<2?8:0;
          const desired=controlledPlayer.root.position.clone().add(new THREE.Vector3(offset[0]+attackRun,0,offset[1]));
          desired.x=THREE.MathUtils.clamp(desired.x,-47,47);desired.z=THREE.MathUtils.clamp(desired.z,-29,29);
          const delta=desired.clone().sub(player.root.position);
          if(delta.length()>1.1){const direction=delta.clone().normalize();player.root.position.addScaledVector(direction,2.2*dt);player.root.rotation.y=Math.atan2(direction.z,direction.x);}
          animateFootballer(player,delta.length()>1.4?'running':'idle',elapsed);
        });
        animateFootballer(opponent,ballState.owner==='opponent'&&(ballState.carrierIndex??0)!==0?'idle':'running',elapsed);
        extraOpponents.forEach((player,index)=>{
          const destination=ballState.owner==='opponent'
            ? carrierPlayer.root.position.clone().add(new THREE.Vector3(index===0?-9:-13,0,index===0?-7:7))
            : matchBall.position.clone().add(new THREE.Vector3(index===0?7:10,0,index===0?-7:7));
          destination.x=THREE.MathUtils.clamp(destination.x,-46,46);
          destination.z=THREE.MathUtils.clamp(destination.z,-28,28);
          const delta=destination.sub(player.root.position);
          if(delta.length()>1.25){const direction=delta.clone().normalize();player.root.position.addScaledVector(direction,2.55*dt);player.root.rotation.y=Math.atan2(direction.z,direction.x);}
          animateFootballer(player,delta.length()>1.5?'running':'idle',elapsed);
        });
        const redDefensiveLine=THREE.MathUtils.clamp(matchBall.position.x+10,-39,45);
        const redShape=[
          [2,-22],[2,22],[-4,-12],[-4,12],[-14,-20],[-14,20],[-10,0]
        ];
        redReserves.forEach((player,index)=>{
          const [roleX,roleZ]=redShape[index]??[-8,0];
          let destination:THREE.Vector3;
          if(ballState.owner==='opponent'){
            destination=carrierPlayer.root.position.clone().add(new THREE.Vector3(roleX,0,roleZ));
          } else {
            const shiftedLane=roleZ*.72+matchBall.position.z*.28;
            destination=new THREE.Vector3(redDefensiveLine+roleX,0,shiftedLane);
          }
          destination.x=THREE.MathUtils.clamp(destination.x,-46,46);destination.z=THREE.MathUtils.clamp(destination.z,-29,29);
          const delta=destination.sub(player.root.position);
          const movementSpeed=ballState.owner==='opponent'?2.25:2.45;
          if(delta.length()>1.15){const direction=delta.clone().normalize();player.root.position.addScaledVector(direction,movementSpeed*difficultyScale[difficultyRef.current]*dt);player.root.rotation.y=Math.atan2(direction.z,direction.x);}
          animateFootballer(player,delta.length()>1.5?'running':'idle',elapsed);
        });
      } else if(!controlStarted){
        animateMatchBall(matchBall, animationRef.current, elapsed);
        animateFootballer(teammate,'idle',elapsed);
        extraTeammates.forEach(player=>animateFootballer(player,'idle',elapsed));
        greenReserves.forEach(player=>animateFootballer(player,'idle',elapsed));
        animateFootballer(opponent,'idle',elapsed);
        extraOpponents.forEach(player=>animateFootballer(player,'idle',elapsed));
        redReserves.forEach(player=>animateFootballer(player,'idle',elapsed));
      }
      if(!pausedRef.current&&!matchFinished&&!rapierBallPhysics) resolvePlayerSpacing(allOutfieldPlayers);
      if(rapierBallPhysics&&!pausedRef.current&&!matchFinished){
        if(!rapierPlayersRegistered){
          allMatchPlayers.forEach(player=>rapierBallPhysics?.addPlayer(player.root.id,{x:player.root.position.x,y:.92,z:player.root.position.z}));
          rapierPlayersRegistered=true;
        }
        allMatchPlayers.forEach(player=>rapierBallPhysics?.movePlayer(player.root.id,{x:player.root.position.x,y:.92,z:player.root.position.z}));
        const ballInMotion=ballState.owner==='loose'&&(ballState.flight>0||ballState.velocity.lengthSq()>.04);
        if(ballInMotion&&!rapierWasMoving){
          rapierBallPhysics.launch({x:matchBall.position.x,y:matchBall.position.y,z:matchBall.position.z},{x:ballState.velocity.x,y:ballState.velocity.y,z:ballState.velocity.z});
        }else if(!ballInMotion){
          rapierBallPhysics.sync({x:matchBall.position.x,y:matchBall.position.y,z:matchBall.position.z});
        }
        const simulated=rapierBallPhysics.step(dt,ballState.gravity>0?ballState.gravity:10.5);
        if(ballState.owner==='loose'){
          matchBall.position.set(simulated.position.x,simulated.position.y,simulated.position.z);
          ballState.velocity.set(simulated.velocity.x,simulated.velocity.y,simulated.velocity.z);
          matchBall.rotation.x-=dt*Math.hypot(simulated.velocity.x,simulated.velocity.z)*.24;
          if(ballState.kind==='shot'&&ballState.flight>.05){
            const blockers=ballState.lastTouch==='user'?redOutfieldPlayers:greenOutfieldPlayers;
            const blocked=blockers.some(player=>Math.hypot(matchBall.position.x-player.root.position.x,matchBall.position.z-player.root.position.z)<1.05&&matchBall.position.y<2.15);
            if(blocked){ballState.flight=0;ballState.velocity.set(0,0,0);ballState.lastTouch=ballState.lastTouch==='user'?'opponent':'user';ballState.blocked=true;}
          }
        }
        allMatchPlayers.forEach(player=>{
          const position=rapierBallPhysics?.getPlayerPosition(player.root.id);
          if(position){
            player.root.position.x=THREE.MathUtils.clamp(position.x,player===goalkeeper||player===homeGoalkeeper?-52.5:-49,player===goalkeeper||player===homeGoalkeeper?52.5:49);
            player.root.position.z=THREE.MathUtils.clamp(position.z,player===goalkeeper||player===homeGoalkeeper?-3.15:-31,player===goalkeeper||player===homeGoalkeeper?3.15:31);
          }
        });
        rapierWasMoving=ballInMotion;
      }
      const carrier=ballState.owner==='user'?(greenOutfieldPlayers[selectedGreenIndex]??footballer):ballState.owner==='teammate'?(greenOutfieldPlayers[ballState.carrierIndex??0]??teammate):ballState.owner==='opponent'?(redOutfieldPlayers[ballState.carrierIndex??0]??opponent):null;
      const follow=carrier?carrier.root.position:matchBall.position;
      target.lerp(new THREE.Vector3(follow.x,4.2,follow.z),Math.min(1,dt*1.8));
      updateCamera();
      if(!pausedRef.current&&!matchFinished){
        if(tryGoalkeeperSave(goalkeeper,matchBall,ballState,goalkeeperSave,52)){kickState.active=false;setMatchStats(previous=>({...previous,awaySaves:previous.awaySaves+1}));}
        if(tryGoalkeeperSave(homeGoalkeeper,matchBall,ballState,homeGoalkeeperSave,-52)){kickState.active=false;setMatchStats(previous=>({...previous,homeSaves:previous.homeSaves+1}));}
      }
      if(controlStarted && !matchFinished && !pausedRef.current && ballState.flight<=0 && Math.abs(matchBall.position.z)<3.3 && matchBall.position.y<2.44){
        const scoredForHome=matchBall.position.x>55.2;
        const scoredForAway=matchBall.position.x< -55.2;
        if(scoredForHome||scoredForAway){
          if(scoredForHome){homeGoals++;setScore(previous=>({...previous,home:previous.home+1}));}
          else {awayGoals++;setScore(previous=>({...previous,away:previous.away+1}));}
          setMatchNotice(scoredForHome?'GOAL — '+homeClubRef.current.toUpperCase():'GOAL — '+awayClubRef.current.toUpperCase());noticeRemaining=2.8;celebrationRemaining=2.5;celebrationSide=scoredForHome?'home':'away';audioRef.current?.goal();
          ballState.flight=0;ballState.kind='pass';ballState.passTarget=undefined;ballState.velocity.set(0,0,0);
          selectedGreenIndex=0;footballer.root.add(selectionMarker);
          const greenKickoff=[[-1.8,0],[-13,-8],[-13,8],[-23,-20],[-23,20],[-31,-8],[-31,8],[-42,-20],[-42,20],[-37,0]];
          const redKickoff=[[1.8,0],[13,-8],[13,8],[23,-20],[23,20],[31,-8],[31,8],[42,-20],[42,20],[37,0]];
          greenOutfieldPlayers.forEach((player,index)=>{const position=greenKickoff[index];player.root.position.set(position[0],0,position[1]);player.root.rotation.y=0;});
          redOutfieldPlayers.forEach((player,index)=>{const position=redKickoff[index];player.root.position.set(position[0],0,position[1]);player.root.rotation.y=Math.PI;});
          if(scoredForHome){
            ballState.owner='opponent';ballState.carrierIndex=0;ballState.lastTouch='opponent';
            opponent.root.position.set(1.8,0,0);opponent.root.rotation.y=Math.PI;
            matchBall.position.set(2.62,.34,0);
          } else {
            ballState.owner='user';ballState.carrierIndex=selectedGreenIndex;ballState.lastTouch='user';
            footballer.root.position.set(-1.8,0,0);matchBall.position.set(-.98,.34,0);
          }
          goalkeeperSave.remaining=0;homeGoalkeeperSave.remaining=0;goalkeeper.root.rotation.x=0;goalkeeper.root.rotation.z=0;goalkeeper.root.position.y=0;homeGoalkeeper.root.rotation.x=0;homeGoalkeeper.root.rotation.z=0;homeGoalkeeper.root.position.y=0;
          kickState.active=false;input.kick=false;input.pass=false;
        }
      }
      if(controlStarted && !matchFinished && !pausedRef.current && ballState.flight<=0 && (Math.abs(matchBall.position.x)>52.5 || Math.abs(matchBall.position.z)>34)){
        const lastTouch=ballState.lastTouch;
        const restartNotice=Math.abs(matchBall.position.x)>52.5
          ?(matchBall.position.x>52.5
            ?(lastTouch==='user'?'RED GOAL KICK':'GREEN CORNER')
            :(lastTouch==='opponent'?'GREEN GOAL KICK':'RED CORNER'))
          :(lastTouch==='user'?'RED THROW-IN':'GREEN THROW-IN');
        setMatchNotice(restartNotice);noticeRemaining=1.8;
        if(matchBall.position.x>52.5){
          if(lastTouch==='user') matchBall.position.set(48,.34,0); else matchBall.position.set(51,.34,Math.sign(matchBall.position.z||1)*32.5);
        } else if(matchBall.position.x< -52.5){
          if(lastTouch==='opponent') matchBall.position.set(-48,.34,0); else matchBall.position.set(-51,.34,Math.sign(matchBall.position.z||1)*32.5);
        } else {
          matchBall.position.z=Math.sign(matchBall.position.z)*33.2;
          matchBall.position.x=THREE.MathUtils.clamp(matchBall.position.x,-49,49);
        }
        ballState.flight=0;ballState.passTarget=undefined;ballState.velocity.set(0,0,0);
        ballState.offside=undefined;ballState.foul=undefined;
        if(lastTouch==='user'){
          let nearest=0,distance=Infinity;
          redOutfieldPlayers.forEach((player,index)=>{const d=player.root.position.distanceTo(matchBall.position);if(d<distance){distance=d;nearest=index;}});
          const restartPlayer=redOutfieldPlayers[nearest];restartPlayer.root.rotation.y=Math.PI;
          restartPlayer.root.position.copy(matchBall.position).add(new THREE.Vector3(.82,0,0));
          ballState.owner='opponent';ballState.carrierIndex=nearest;ballState.lastTouch='opponent';
        } else {
          let nearest=0,distance=Infinity;
          greenOutfieldPlayers.forEach((player,index)=>{const d=player.root.position.distanceTo(matchBall.position);if(d<distance){distance=d;nearest=index;}});
          selectedGreenIndex=nearest;greenOutfieldPlayers[nearest].root.add(selectionMarker);
          const restartPlayer=greenOutfieldPlayers[nearest];restartPlayer.root.rotation.y=0;
          restartPlayer.root.position.copy(matchBall.position).add(new THREE.Vector3(-.82,0,0));
          ballState.owner='user';ballState.carrierIndex=nearest;ballState.lastTouch='user';
        }
      }
      if(!pausedRef.current&&!matchFinished){
        const awayKeeperMode=updateGoalkeeper(goalkeeper,matchBall,dt,52,goalkeeperSave);
        animateFootballer(goalkeeper,awayKeeperMode,elapsed);
        if(goalkeeperSave.remaining>0) goalkeeper.root.position.y=.28;
        const homeKeeperMode=updateGoalkeeper(homeGoalkeeper,matchBall,dt,-52,homeGoalkeeperSave);
        animateFootballer(homeGoalkeeper,homeKeeperMode,elapsed);
        if(homeGoalkeeperSave.remaining>0) homeGoalkeeper.root.position.y=.28;
        animateFootballer(greenOutfieldPlayers[selectedGreenIndex]??footballer, animationRef.current, elapsed);
        if(celebrationRemaining>0&&celebrationSide){
          const celebratingPlayers=celebrationSide==='home'?[...greenOutfieldPlayers,homeGoalkeeper]:[...redOutfieldPlayers,goalkeeper];
          celebratingPlayers.forEach(player=>animateFootballer(player,'celebrating',elapsed));
        }
      }
      renderer.render(scene,camera);
    };
    animate();

    (mount as any).__setTeams=applyTeamKits;
    (mount as any).__setCareerLineup=applyCareerLineup;
    (mount as any).__setView=(v:View)=>{
      if(v==='broadcast'){theta=0.62;phi=1.05;radius=150;}
      if(v==='wide'){theta=0.0;phi=0.92;radius=205;}
      if(v==='corner'){theta=1.18;phi=0.82;radius=135;}
      updateCamera();
    };
    return ()=>{
      rapierDisposed=true;rapierBallPhysics?.dispose();audioRef.current?.dispose();
      cancelAnimationFrame(frame);ro.disconnect();
      window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',clearInput);document.removeEventListener('visibilitychange',pauseWhenHidden);
      controlsRef.current=null;switchPlayerRef.current=()=>{};
      renderer.domElement.removeEventListener('pointerdown',down);
      renderer.domElement.removeEventListener('pointermove',move);
      renderer.domElement.removeEventListener('pointerup',up);
      renderer.domElement.removeEventListener('pointercancel',up);
      renderer.domElement.removeEventListener('wheel',wheel);
      renderer.dispose();mount.removeChild(renderer.domElement);
      const geometries=new Set<THREE.BufferGeometry>();
      const materials=new Set<THREE.Material>();
      const textures=new Set<THREE.Texture>();
      scene.traverse(object=>{
        if(object instanceof THREE.Mesh || object instanceof THREE.LineSegments){
          geometries.add(object.geometry);
          const material=object.material;
          if(Array.isArray(material)) material.forEach(item=>{materials.add(item);const map=(item as THREE.MeshStandardMaterial).map;if(map) textures.add(map);});
          else {materials.add(material);const map=(material as THREE.MeshStandardMaterial).map;if(map) textures.add(map);}
        }
      });
      geometries.forEach(geometry=>geometry.dispose());
      materials.forEach(material=>material.dispose());
      textures.forEach(texture=>texture.dispose());
    };
  },[]);

  const changeView=(v:View)=>{setView(v);(mountRef.current as any)?.__setView?.(v);};
  const toggleSound=()=>{const next=!soundEnabled;setSoundEnabled(next);audioRef.current?.setEnabled(next);};
  const changeHomeClub=(club:ClubName)=>{homeClubRef.current=club;setHomeClub(club);(mountRef.current as any)?.__setTeams?.(club,awayClubRef.current);};
  const changeAwayClub=(club:ClubName)=>{awayClubRef.current=club;setAwayClub(club);(mountRef.current as any)?.__setTeams?.(homeClubRef.current,club);};
  const updateCareerSave=(next:CareerSave)=>{careerSaveRef.current=next;setCareerSave(next);saveCareer(next);};
  const startCareer=(club:string)=>{const next=createCareer(club);updateCareerSave(next);changeHomeClub(club as ClubName);};
  const startCareerMatch=()=>{
    if(!careerSave)return;
    audioRef.current?.unlock();
    const opponent=getNextOpponent(careerSave) as ClubName;
    changeHomeClub(careerSave.club as ClubName);changeAwayClub(opponent);
    formationRef.current=careerSave.formation;setFormation(careerSave.formation);
    careerOpponentRef.current=opponent;careerMatchActiveRef.current=true;careerResultAppliedRef.current=false;setIsCareerMatch(true);
    (mountRef.current as any)?.__setCareerLineup?.(getStartingLineup(careerSave));
    setCareerScreen(false);setModeScreen(false);setMatchStarted(true);matchStartedRef.current=true;
  };
  return <main className="app">
    <header className="topbar">
      <div className="brand"><span className="brand-mark">D</span><div><strong>DLS 27</strong><small>TEAM PLAY · MAIN MENU</small></div></div>
      <button className="sound-toggle" onClick={toggleSound}>{soundEnabled?'SOUND ON':'SOUND OFF'}</button>
      <div className="status"><i/> {matchStarted?'LIVE MATCH':careerScreen?'CAREER HUB':modeScreen?'CHOOSE MODE':'MATCH READY'}</div>
    </header>
    <section className="stage">
      <div className="stage-label"><span>{titleScreen?'WELCOME':modeScreen?'GAME MODES':careerScreen?'CAREER HUB':matchStarted?'LIVE MATCH':'MATCH SETUP'}</span><b>11-A-SIDE FOOTBALL</b></div>
      <div className="player-hud"><span>CONTROLLED PLAYER</span><strong>{activePlayerName}</strong><b>{activePlayerRating} OVR</b></div>
      <div className="stamina-hud"><span>STAMINA</span><div><i style={{width:`${stamina}%`}}/></div><b>{stamina}%</b></div>
      {shotPowerDisplay > 0 ? <div className="shot-power-hud"><span>SHOT POWER</span><div><i style={{width:`${shotPowerDisplay}%`}}/></div><b>{shotPowerDisplay}%</b></div> : null}
      <div className="match-hud"><strong>{homeClub.toUpperCase()} <b>{score.home}</b> — <b>{score.away}</b> {awayClub.toUpperCase()}</strong><span>{fullTime ? 'FULL TIME' : (90-matchSeconds) + "'"}</span>{fullTime && <button onClick={()=>{if(isCareerMatch){try{sessionStorage.setItem('f27-return-career','1');}catch{}}window.location.reload();}}>{isCareerMatch?'CAREER HUB':'RESTART'}</button>}</div>
      {matchNotice && <div className="match-notice">{matchNotice}</div>}
      {fullTime && <div className="full-time-overlay"><div><span>FULL TIME</span><strong>{score.home>score.away?homeClub.toUpperCase()+' WIN':score.home<score.away?awayClub.toUpperCase()+' WIN':'MATCH DRAWN'}</strong><b>{score.home} — {score.away}</b><div className="match-stats"><div><span>SHOTS</span><b>{matchStats.homeShots} — {matchStats.awayShots}</b></div><div><span>PASSES</span><b>{matchStats.homePasses} — {matchStats.awayPasses}</b></div><div><span>TACKLES</span><b>{matchStats.homeTackles} — {matchStats.awayTackles}</b></div><div><span>SAVES</span><b>{matchStats.homeSaves} — {matchStats.awaySaves}</b></div><div><span>FOULS</span><b>{matchStats.homeFouls} — {matchStats.awayFouls}</b></div></div><button onClick={()=>{if(isCareerMatch){try{sessionStorage.setItem('f27-return-career','1');}catch{}}window.location.reload();}}>{isCareerMatch?'CAREER HUB':'PLAY AGAIN'}</button></div></div>}
      <div className="viewport" ref={mountRef}/>
      {titleScreen && <div className="title-screen"><div className="title-panel"><span>AN ORIGINAL FOOTBALL EXPERIENCE</span><strong>DLS <em>27</em></strong><small>PICK YOUR SIDE. TAKE THE PITCH.</small><button onClick={()=>{audioRef.current?.unlock();setTitleScreen(false);setModeScreen(true);}}>PLAY NOW <b>▶</b></button></div></div>}
      {modeScreen && <div className="mode-screen"><div className="mode-panel"><span>CHOOSE YOUR GAME</span><strong>DLS <em>27</em></strong><button onClick={()=>{audioRef.current?.unlock();setModeScreen(false);}}>KICK OFF <b>▶</b></button><button onClick={()=>{audioRef.current?.unlock();setModeScreen(false);setCareerScreen(true);}}>CAREER MODE <b>›</b></button><button className="mode-back" onClick={()=>{setModeScreen(false);setTitleScreen(true);}}>BACK</button></div></div>}
      {careerScreen && <CareerMenu save={careerSave} onSave={updateCareerSave} onStart={startCareer} onPlay={startCareerMatch} onBack={()=>{setCareerScreen(false);setModeScreen(true);}}/>}
      {!matchStarted && !titleScreen && !modeScreen && !careerScreen && <div className="pre-match">
        <div className="pre-match-panel">
          <span className="pre-match-kicker">FOOTBALL27 PRESENTS</span>
          <strong>DLS <em>27</em></strong>
          <span className="pre-match-subtitle">11-A-SIDE · EXHIBITION MATCH</span>
          <div className="club-picker"><label>YOUR CLUB<select value={homeClub} onChange={event=>changeHomeClub(event.target.value as ClubName)}>{CLUBS.map(club=><option key={club.name} value={club.name} disabled={club.name===awayClub}>{club.name}</option>)}</select></label><label>OPPOSITION<select value={awayClub} onChange={event=>changeAwayClub(event.target.value as ClubName)}>{CLUBS.map(club=><option key={club.name} value={club.name} disabled={club.name===homeClub}>{club.name}</option>)}</select></label></div><div className="pre-match-teams"><div className="pre-match-club"><i style={{background:CLUBS.find(club=>club.name===homeClub)?.color}}>{homeClub.split(' ').map(word=>word[0]).join('')}</i><b>{homeClub.toUpperCase()}</b></div><span>VS</span><div className="pre-match-club"><i style={{background:CLUBS.find(club=>club.name===awayClub)?.color}}>{awayClub.split(' ').map(word=>word[0]).join('')}</i><b>{awayClub.toUpperCase()}</b></div></div>
          <div className="difficulty-picker"><span>CPU DIFFICULTY</span><div>{(['EASY','NORMAL','HARD'] as const).map(option=><button key={option} className={difficulty===option?'active':''} onClick={()=>{difficultyRef.current=option;setDifficulty(option);}}>{option}</button>)}</div></div>
          <div className="formation-picker"><span>YOUR FORMATION</span><div>
            {(['4-3-3','4-4-2','4-2-3-1'] as const).map(option=><button className={formation===option?'active':''} key={option} onClick={()=>{formationRef.current=option;setFormation(option);}}>{option}</button>)}
          </div></div>
          <button onClick={()=>{matchStartedRef.current=true;setMatchStarted(true);}}>KICK OFF <span>▶</span></button>
          <small>WASD / ARROWS · SHIFT SPRINT · E PASS · HOLD SPACE TO CHARGE · F TACKLE · Q SWITCH</small>
        </div>
      </div>}
      <div className="touch-controls">
        <div className="move-pad">
          <button onPointerDown={()=>setTouchControl('forward',true)} onPointerUp={()=>setTouchControl('forward',false)} onPointerCancel={()=>setTouchControl('forward',false)} onPointerLeave={()=>setTouchControl('forward',false)}>▲</button>
          <div><button onPointerDown={()=>setTouchControl('left',true)} onPointerUp={()=>setTouchControl('left',false)} onPointerCancel={()=>setTouchControl('left',false)} onPointerLeave={()=>setTouchControl('left',false)}>◀</button><button onPointerDown={()=>setTouchControl('backward',true)} onPointerUp={()=>setTouchControl('backward',false)} onPointerCancel={()=>setTouchControl('backward',false)} onPointerLeave={()=>setTouchControl('backward',false)}>▼</button><button onPointerDown={()=>setTouchControl('right',true)} onPointerUp={()=>setTouchControl('right',false)} onPointerCancel={()=>setTouchControl('right',false)} onPointerLeave={()=>setTouchControl('right',false)}>▶</button></div>
        </div>
        <div className="action-pad">
          <button onPointerDown={()=>setTouchControl('sprint',true)} onPointerUp={()=>setTouchControl('sprint',false)} onPointerCancel={()=>setTouchControl('sprint',false)} onPointerLeave={()=>setTouchControl('sprint',false)}>SPRINT</button>
          <button className="shoot" onPointerDown={()=>setTouchControl('kick',true)} onPointerUp={()=>setTouchControl('kick',false)} onPointerCancel={()=>setTouchControl('kick',false)} onPointerLeave={()=>setTouchControl('kick',false)}>SHOOT</button>
          <button className="pass" onPointerDown={()=>setTouchControl('pass',true)}>PASS</button>
          <button onPointerDown={()=>setTouchControl('tackle',true)} onPointerUp={()=>setTouchControl('tackle',false)} onPointerCancel={()=>setTouchControl('tackle',false)} onPointerLeave={()=>setTouchControl('tackle',false)}>TACKLE</button>
          <button onClick={()=>switchPlayerRef.current()}>SWITCH</button>
        </div>
      </div>
      {matchStarted && !halfTime && <button className="pause-button" onClick={()=>{pausedRef.current=!pausedRef.current;setPaused(pausedRef.current);}}> {paused?'RESUME':'PAUSE'} </button>}
      {paused && <div className="pause-overlay"><div><span>FOOTBALL27</span><strong>PAUSED</strong><button onClick={()=>{pausedRef.current=false;setPaused(false);}}>RESUME MATCH</button><small>Press ESC to continue</small></div></div>}
      {halfTime && <div className="halftime-overlay"><div><span>HALF TIME</span><strong>45'</strong><b>{score.home} — {score.away}</b><div className="match-stats"><div><span>SHOTS</span><b>{matchStats.homeShots} — {matchStats.awayShots}</b></div><div><span>PASSES</span><b>{matchStats.homePasses} — {matchStats.awayPasses}</b></div><div><span>TACKLES</span><b>{matchStats.homeTackles} — {matchStats.awayTackles}</b></div><div><span>SAVES</span><b>{matchStats.homeSaves} — {matchStats.awaySaves}</b></div><div><span>FOULS</span><b>{matchStats.homeFouls} — {matchStats.awayFouls}</b></div></div><small>Second half starts in a moment</small></div></div>}
      <div className="view-controls">
        <button className={view==='broadcast'?'active':''} onClick={()=>changeView('broadcast')}>BROADCAST</button>
        <button className={view==='wide'?'active':''} onClick={()=>changeView('wide')}>WIDE</button>
        <button className={view==='corner'?'active':''} onClick={()=>changeView('corner')}>CORNER</button>
        <button onClick={toggleFullscreen}>{isFullscreen?'EXIT FULL':'FULLSCREEN'}</button>
      </div>
      {showHelp && <div className="hint"><button onClick={()=>setShowHelp(false)}>×</button><b>Play as the footballer</b><span>WASD / arrow keys to move · Touch controls or WASD / arrows · Shift sprint · E pass · F tackle · Q switch · Hold Space to charge shot · Drag to rotate camera</span></div>}
    </section>
    <footer className="footer">
      <div><span className="live-dot"/> LIVE TEAM PLAY</div>
      <span>WASD / ARROWS · SHIFT SPRINT · E PASS · F TACKLE · Q SWITCH · SPACE SHOOT</span>
    </footer>
  </main>;
}