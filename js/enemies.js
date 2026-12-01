import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export class Enemies {
  constructor(scene,world){
    this.scene=scene;this.world=world;this.units=[];this.alert=0;
    const positions=[[-1030,-900],[-1190,-850],[-950,-980],[2260,1600],[2380,1510],[-3360,2800],[4050,-3100],[-5150,-3900],[5840,5100]];
    positions.forEach((p,i)=>this.add(p[0],p[1],i));
  }
  add(x,z,i){
    const group=new THREE.Group();group.position.set(x,this.world.height(x,z),z);
    const coat=new THREE.MeshStandardMaterial({color:i%3===0?0x465c65:0x59686a,roughness:1});
    const body=new THREE.Mesh(new THREE.CapsuleGeometry(1.05,2.1,4,7),coat);body.position.y=2.1;group.add(body);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.72,8,7),new THREE.MeshStandardMaterial({color:0xc0b4a3}));head.position.y=4.15;group.add(head);
    const pack=new THREE.Mesh(new THREE.BoxGeometry(1.25,1.6,.65),new THREE.MeshStandardMaterial({color:0x303e40}));pack.position.set(0,2.5,.85);group.add(pack);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.15,6,6),new THREE.MeshBasicMaterial({color:0xffc77a}));eye.position.set(0,4.2,-.65);group.add(eye);
    this.scene.add(group);this.units.push({group,x,z,homeX:x,homeZ:z,phase:i,heading:0,state:'patrol',timer:0,search:0});
  }
  update(dt,player,world,time){
    let highest=0;
    for(const u of this.units){
      const d=dist(u,player.position);u.timer+=dt;
      const dx=player.position.x-u.x,dz=player.position.z-u.z;
      const angle=Math.atan2(dx,dz),diff=Math.atan2(Math.sin(angle-u.heading),Math.cos(angle-u.heading));
      const inCone=Math.abs(diff)<.78&&d<155;
      const hasSight=inCone&&!world.isNearCover(player.position.x,player.position.z)&&!player.camouflaged;
      const hears=d<Math.max(20,player.noise*2.3);
      if(hasSight||hears){u.state='investigate';u.search=10;u.targetX=player.position.x;u.targetZ=player.position.z;}
      if(u.state==='investigate'){
        highest=Math.max(highest,Math.max(0,1-d/210));
        const tx=u.targetX-u.x,tz=u.targetZ-u.z;u.heading=Math.atan2(tx,tz);
        if(d>12){u.x+=Math.sin(u.heading)*dt*2.8;u.z+=Math.cos(u.heading)*dt*2.8;}
        u.search-=dt;
        if(u.search<0){u.state='search';u.timer=0;}
      }else if(u.state==='search'){
        highest=Math.max(highest,.22);
        u.heading+=Math.sin(time+u.phase)*dt*.5;
        if(u.timer>8){u.state='patrol';u.timer=0;}
      }else{
        u.heading+=Math.sin(time*.4+u.phase)*dt*.18;
        const px=u.homeX+Math.sin(time*.17+u.phase)*24,pz=u.homeZ+Math.cos(time*.14+u.phase)*24;
        u.x+=(px-u.x)*dt*.12;u.z+=(pz-u.z)*dt*.12;
      }
      u.group.position.set(u.x,world.height(u.x,u.z),u.z);u.group.rotation.y=u.heading;
    }
    this.alert=highest;
    return highest;
  }
}