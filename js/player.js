import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export class Player {
  constructor(camera,dom){
    this.camera=camera;this.dom=dom;this.position=new THREE.Vector3(0,0,0);this.velocity=new THREE.Vector3();this.keys={};this.yaw=0;this.pitch=0;this.stamina=100;this.health=100;this.warmth=100;this.mode='walk';this.noise=0;this.lastStep=0;this.footprints=[];this.locked=false;
    this.camera.position.set(0,13,0);
    window.addEventListener('keydown',e=>{this.keys[e.code]=true;if(e.code==='KeyC')this.mode=this.mode==='prone'?'walk':'prone';if(e.code==='ControlLeft')this.mode=this.mode==='crouch'?'walk':'crouch';});
    window.addEventListener('keyup',e=>{this.keys[e.code]=false;});
    document.addEventListener('pointerlockchange',()=>{this.locked=document.pointerLockElement===this.dom;});
    document.addEventListener('mousemove',e=>{if(!this.locked)return;this.yaw-=e.movementX*.002;this.pitch-=e.movementY*.002;this.pitch=Math.max(-1.35,Math.min(1.35,this.pitch));});
  }
  update(dt,world,audio,time){
    const forward=new THREE.Vector3(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),right=new THREE.Vector3(Math.cos(this.yaw),0,-Math.sin(this.yaw));
    let move=new THREE.Vector3();if(this.keys.KeyW)move.add(forward);if(this.keys.KeyS)move.sub(forward);if(this.keys.KeyD)move.add(right);if(this.keys.KeyA)move.sub(right);if(move.lengthSq())move.normalize();
    const sprint=this.keys.ShiftLeft&&this.stamina>1&&this.mode==='walk'&&move.lengthSq()>0;
    const speed=this.mode==='prone'?2.1:this.mode==='crouch'?3.2:sprint?10:5.4;
    this.position.addScaledVector(move,speed*dt);this.position.x=THREE.MathUtils.clamp(this.position.x,-8100,8100);this.position.z=THREE.MathUtils.clamp(this.position.z,-8100,8100);
    this.position.y=world.height(this.position.x,this.position.z);
    if(sprint)this.stamina=Math.max(0,this.stamina-22*dt);else this.stamina=Math.min(100,this.stamina+(this.warmth<25?5:13)*dt);
    const water=world.isInWater(this.position.x,this.position.z);
    const sheltered=world.isNearShelter(this.position.x,this.position.z);
    this.warmth=sheltered?Math.min(100,this.warmth+13*dt):Math.max(0,this.warmth-(water?1.25:.42)*dt);
    const moving=move.lengthSq()>0.01;
    this.noise=moving?(this.mode==='prone'?4:this.mode==='crouch'?12:sprint?68:water?58:30):0;
    const stepInterval=sprint ? 0.28 : (this.mode==='prone' ? 0.95 : 0.55);
    if(moving&&time-this.lastStep>stepInterval){this.lastStep=time;if(this.mode!=='prone')audio.step(water,sprint);this.footprints.push({x:this.position.x,z:this.position.z,life:1});if(this.footprints.length>50)this.footprints.shift();}
    this.camera.position.set(this.position.x,this.position.y+(this.mode==='prone'?1.05:this.mode==='crouch'?2.2:5),this.position.z);
    this.camera.rotation.order='YXZ';this.camera.rotation.y=this.yaw;this.camera.rotation.x=this.pitch;
    return {moving,sprint,water,sheltered};
  }
  get camouflaged(){return this.mode==='prone'&&this.noise<5;}
}