import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {World} from './world.js';
import {Player} from './player.js';
import {Enemies} from './enemies.js';
import {AudioWorld} from './audio.js';

const $=id=>document.getElementById(id);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9eb5c0);scene.fog=new THREE.FogExp2(0xc2d1d5,.000105);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.1,18000);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;$('game').appendChild(renderer.domElement);
const world=new World(scene),player=new Player(camera,renderer.domElement),enemies=new Enemies(scene,world),audio=new AudioWorld();
const clock=new THREE.Clock();let started=false,paused=true,elapsed=0,objectiveDone=false,lastAlert=0,toastTimer=0;
const snowCount=1800,snowPositions=new Float32Array(snowCount*3),snowSpeeds=new Float32Array(snowCount);
for(let i=0;i<snowCount;i++){snowPositions[i*3]=(Math.random()-.5)*7000;snowPositions[i*3+1]=Math.random()*250+20;snowPositions[i*3+2]=(Math.random()-.5)*7000;snowSpeeds[i]=.8+Math.random()*1.8;}
const snowGeometry=new THREE.BufferGeometry();snowGeometry.setAttribute('position',new THREE.BufferAttribute(snowPositions,3));
const snowPoints=new THREE.Points(snowGeometry,new THREE.PointsMaterial({color:0xf4fbff,size:1.65,transparent:true,opacity:.82,sizeAttenuation:true}));scene.add(snowPoints);
const relay=world.relays[0];
const relayMesh=new THREE.Group();relayMesh.position.set(relay.x,world.height(relay.x,relay.z),relay.z);scene.add(relayMesh);
const box=new THREE.Mesh(new THREE.BoxGeometry(3,4,2),new THREE.MeshStandardMaterial({color:0x344c55,metalness:.5,roughness:.5}));box.position.y=2;relayMesh.add(box);
const glow=new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),new THREE.MeshBasicMaterial({color:0x70e8ff}));glow.position.set(0,4.6,0);relayMesh.add(glow);
const ring=new THREE.Mesh(new THREE.TorusGeometry(5,.18,6,28),new THREE.MeshBasicMaterial({color:0x7ce5f5}));ring.rotation.x=Math.PI/2;ring.position.y=.3;relayMesh.add(ring);
const helicopter=new THREE.Group();scene.add(helicopter);
const hull=new THREE.Mesh(new THREE.BoxGeometry(13,5,5),new THREE.MeshStandardMaterial({color:0x354b50,roughness:.8}));helicopter.add(hull);
const nose=new THREE.Mesh(new THREE.SphereGeometry(2.6,8,8),new THREE.MeshStandardMaterial({color:0x536b70}));nose.position.x=7;helicopter.add(nose);
const beam=new THREE.SpotLight(0xd9f5ff,2.5,480,Math.PI/7,.55,1);beam.position.set(0,-3,0);beam.target.position.set(0,-100,0);helicopter.add(beam,beam.target);
const rotor=new THREE.Mesh(new THREE.BoxGeometry(34,.25,.6),new THREE.MeshStandardMaterial({color:0x17272b}));rotor.position.y=3.2;helicopter.add(rotor);
let helicopterTime=0;
function showToast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600);}
function start(){audio.init();audio.wind();started=true;paused=false;$('startScreen').classList.add('hidden');renderer.domElement.requestPointerLock?.();showToast('OPERAÇÃO INICIADA — LOCALIZE O REPETIDOR');}
function pause(){if(!started)return;paused=true;$('pauseScreen').classList.remove('hidden');if(document.pointerLockElement)document.exitPointerLock();}
function resume(){paused=false;$('pauseScreen').classList.add('hidden');renderer.domElement.requestPointerLock?.();}
$('startBtn').onclick=start;$('pauseBtn').onclick=pause;$('resumeBtn').onclick=resume;$('restartBtn').onclick=()=>location.reload();$('againBtn').onclick=()=>location.reload();
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&started){if(paused)resume();else pause();}});
function updateHUD(dt,noise,exposure){
  $('healthBar').style.width=player.health+'%';$('staminaBar').style.width=player.stamina+'%';$('staminaText').textContent=Math.round(player.stamina)+'%';
  $('warmthBar').style.width=player.warmth+'%';$('warmthText').textContent=player.warmth>65?'CONFORTÁVEL':player.warmth>30?'FRIO':'MUITO FRIO';$('warmthBar').style.background=player.warmth>30?'#9bd9e7':'#8caeff';
  $('healthText').textContent=player.health>65?'ESTÁVEL':player.health>30?'ATENÇÃO':'CRÍTICO';
  $('noiseText').textContent=noise>55?'ALTO':noise>20?'MODERADO':'SILÊNCIO';
  $('exposureText').textContent=exposure>.65?'ELEVADA':exposure>.3?'MÉDIA':'BAIXA';
  $('stealth').classList.toggle('active',player.camouflaged);
  const deg=(THREE.MathUtils.euclideanModulo(player.yaw*180/Math.PI,360));$('heading').textContent=String(Math.round(deg)).padStart(3,'0')+'°';
  $('objectiveBar').style.width=objectiveDone?'100%':'0%';$('objectiveStatus').textContent=objectiveDone?'REPETIDOR: DESATIVADO':'REPETIDOR: ATIVO';
}
function makeFootprints(){
  for(const f of player.footprints){if(f.mesh)continue;const m=new THREE.Mesh(new THREE.CircleGeometry(.45,6),new THREE.MeshBasicMaterial({color:0xa9bdc5,transparent:true,opacity:.35,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(f.x,world.height(f.x,f.z)+.12,f.z);scene.add(m);f.mesh=m;}
  player.footprints.forEach(f=>{f.life-=.001;if(f.mesh)f.mesh.material.opacity=Math.max(0,f.life*.28);});
}
function update(dt){
  elapsed+=dt;world.update(elapsed);
  const state=player.update(dt,world,audio,elapsed);
  const exposure=state.moving?(player.mode==='prone'?.08:world.isNearCover(player.position.x,player.position.z)?.25:.55):player.mode==='prone'?.04:.22;
  const alert=enemies.update(dt,player,world,elapsed);
  if(alert>.35&&elapsed-lastAlert>8){audio.alert();lastAlert=elapsed;$('alert').classList.remove('hidden');setTimeout(()=>$('alert').classList.add('hidden'),2200);}
  helicopterTime+=dt;const hx=Math.sin(helicopterTime*.055)*2600+1600,hz=Math.cos(helicopterTime*.055)*1900-700;
  helicopter.position.set(hx,world.height(hx,hz)+155+Math.sin(elapsed)*9,hz);helicopter.rotation.y=Math.atan2(-Math.cos(helicopterTime*.055),Math.sin(helicopterTime*.055));rotor.rotation.y+=dt*13;
  for(let i=0;i<snowCount;i++){const k=i*3;snowPositions[k+1]-=snowSpeeds[i]*dt*4;snowPositions[k]+=Math.sin(elapsed*.35+i*.17)*dt*1.6+dt*.8;snowPositions[k+2]+=Math.cos(elapsed*.22+i*.11)*dt*.65;if(snowPositions[k+1]<0){snowPositions[k+1]=240+Math.random()*35;snowPositions[k]=(Math.random()-.5)*7000;snowPositions[k+2]=(Math.random()-.5)*7000;}}snowGeometry.attributes.position.needsUpdate=true;
  ring.rotation.z+=dt*.5;glow.material.opacity=.7+Math.sin(elapsed*3)*.2;
  const d=Math.hypot(player.position.x-relay.x,player.position.z-relay.z);
  const canInteract=d<16&&!objectiveDone;$('prompt').classList.toggle('hidden',!canInteract);
  if(canInteract&&player.keys.KeyE){objectiveDone=true;player.keys.KeyE=false;audio.complete();showToast('REPETIDOR DESATIVADO — MISSÃO CONCLUÍDA');$('endScreen').classList.remove('hidden');paused=true;if(document.pointerLockElement)document.exitPointerLock();}
  updateHUD(dt,player.noise,exposure);makeFootprints();
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(started&&!paused)update(dt);renderer.render(scene,camera);}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));});
renderer.domElement.addEventListener('click',()=>{if(started&&!paused&&!player.locked)renderer.domElement.requestPointerLock?.();});
