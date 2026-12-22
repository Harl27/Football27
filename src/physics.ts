type RapierApi=(typeof import('@dimforge/rapier3d-compat'))['default'];
export type PhysicsVector={x:number;y:number;z:number};
let rapierApiPromise:Promise<RapierApi>|null=null;
let rapierInitialization:Promise<void>|null=null;
async function initialiseRapier():Promise<RapierApi>{
 if(!rapierApiPromise)rapierApiPromise=import('@dimforge/rapier3d-compat').then(module=>module.default);
 const rapier=await rapierApiPromise;
 if(!rapierInitialization)rapierInitialization=rapier.init();
 await rapierInitialization;
 return rapier;
}
export interface RapierBallPhysics {
 addPlayer(id:number,position:PhysicsVector):void;
 movePlayer(id:number,position:PhysicsVector):void;
 getPlayerPosition(id:number):PhysicsVector|undefined;
 launch(position:PhysicsVector,velocity:PhysicsVector):void;
 sync(position:PhysicsVector):void;
 step(dt:number,gravity?:number):{position:PhysicsVector;velocity:PhysicsVector};
 dispose():void;
}

export async function createRapierBallPhysics():Promise<RapierBallPhysics>{
 const RAPIER=await initialiseRapier();
 const world=new RAPIER.World({x:0,y:-10.5,z:0});
 const ground=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0,-.1,0));
 world.createCollider(RAPIER.ColliderDesc.cuboid(55,.1,35).setFriction(.82).setRestitution(.22),ground);
 const addBox=(x:number,y:number,z:number,hx:number,hy:number,hz:number)=>{
  const body=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x,y,z));
  world.createCollider(RAPIER.ColliderDesc.cuboid(hx,hy,hz).setFriction(.72).setRestitution(.58),body);
 };
 for(const sign of [-1,1]){
  const gx=sign*54.8;
  addBox(gx,1.22,-3.66,.09,1.22,.09);
  addBox(gx,1.22,3.66,.09,1.22,.09);
  addBox(gx,2.44,0,.09,.09,3.66);
 }
 const playerBodies=new Map<number,any>();
 const ballBody=world.createRigidBody(
  RAPIER.RigidBodyDesc.dynamic()
   .setTranslation(0,.34,0)
   .setLinearDamping(.035)
   .setAngularDamping(.16)
   .setCcdEnabled(true)
 );
 world.createCollider(
  RAPIER.ColliderDesc.ball(.34)
   .setRestitution(.48)
   .setFriction(.62)
   .setDensity(2.6),
  ballBody
 );
 return {
  addPlayer(id,position){
   if(playerBodies.has(id))return;
   const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(position.x,.92,position.z).setGravityScale(0).setLinearDamping(4).setAngularDamping(8).lockRotations());
   world.createCollider(RAPIER.ColliderDesc.capsule(.52,.31).setDensity(170).setFriction(.82).setRestitution(.025),body);
   playerBodies.set(id,body);
  },
  movePlayer(id,position){
   const body=playerBodies.get(id);
   if(body){body.setTranslation({x:position.x,y:.92,z:position.z},true);body.setLinvel({x:0,y:0,z:0},true);}
  },
  getPlayerPosition(id){
   const body=playerBodies.get(id);if(!body)return undefined;
   const position=body.translation();return {x:position.x,y:position.y,z:position.z};
  },
  launch(position,velocity){
   ballBody.setTranslation(position,true);
   ballBody.setLinvel(velocity,true);
   ballBody.setAngvel({x:0,y:0,z:0},true);
   ballBody.wakeUp();
  },
  sync(position){
   ballBody.setTranslation(position,true);
   ballBody.setLinvel({x:0,y:0,z:0},true);
   ballBody.setAngvel({x:0,y:0,z:0},true);
  },
  step(dt,gravity=10.5){
   world.gravity.y=-Math.max(0,gravity);
   world.timestep=Math.max(1/240,Math.min(dt,1/30));
   world.step();
   const p=ballBody.translation(),v=ballBody.linvel();
   return {position:{x:p.x,y:p.y,z:p.z},velocity:{x:v.x,y:v.y,z:v.z}};
  },
  dispose(){world.free();}
 };
}
