import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const rand=(a,b)=>a+Math.random()*(b-a);
export class World {
  constructor(scene){
    this.scene=scene;this.trees=[];this.waterAreas=[];this.outposts=[];this.relays=[];
    this.makeTerrain();this.makeForest();this.makeOutposts();this.makeWater();this.makeSky();
  }
  height(x,z){return 8+Math.sin(x*.0012)*22+Math.cos(z*.0015)*18+Math.sin((x+z)*.0007)*27+Math.sin(x*.004)*2;}
  makeTerrain(){
    const g=new THREE.PlaneGeometry(16500,16500,180,180);g.rotateX(-Math.PI/2);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,this.height(x,z));}
    g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({color:0xdce8eb,roughness:1,metalness:0});
    const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;this.scene.add(mesh);
    const under=new THREE.Mesh(new THREE.PlaneGeometry(16500,16500),new THREE.MeshBasicMaterial({color:0x9eafb4}));under.rotation.x=-Math.PI/2;under.position.y=-8;this.scene.add(under);
  }
  makeTree(x,z,scale=1){
    const y=this.height(x,z),group=new THREE.Group();group.position.set(x,y,z);group.scale.setScalar(scale);
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.55,5,6),new THREE.MeshStandardMaterial({color:0x554b43,roughness:1}));trunk.position.y=2.5;group.add(trunk);
    const mat=new THREE.MeshStandardMaterial({color:Math.random()>.5?0x29443f:0x344e4a,roughness:1});
    for(let i=0;i<3;i++){const cone=new THREE.Mesh(new THREE.ConeGeometry(3.8-i*.65,6.5,7),mat);cone.position.y=5+i*2.7;group.add(cone);}
    const snow=new THREE.Mesh(new THREE.ConeGeometry(2.5,4.5,7),new THREE.MeshStandardMaterial({color:0xe5eff0,roughness:1}));snow.position.y=10;group.add(snow);
    this.scene.add(group);this.trees.push({x,z,r:2.8*scale,mesh:group});
  }
  makeForest(){
    for(let i=0;i<1150;i++){let x=rand(-7900,7900),z=rand(-7900,7900);if(Math.hypot(x,z)<130)continue;this.makeTree(x,z,rand(.65,1.5));}
    // Clearings and road markers
    const roadMat=new THREE.MeshStandardMaterial({color:0x78858a,roughness:1});
    const road=new THREE.Mesh(new THREE.PlaneGeometry(90,16500),roadMat);road.rotation.x=-Math.PI/2;road.position.set(700,0,0);this.scene.add(road);
    const line=new THREE.Mesh(new THREE.PlaneGeometry(2,16500),new THREE.MeshBasicMaterial({color:0xbac5c5}));line.rotation.x=-Math.PI/2;line.position.set(700,.05,0);this.scene.add(line);
  }
  makeOutposts(){
    const spots=[[-1100,-900],[2300,1600],[-3400,2800],[4100,-3100],[-5200,-3900],[5900,5100]];
    for(let i=0;i<spots.length;i++){
      const [x,z]=spots[i],y=this.height(x,z),group=new THREE.Group();group.position.set(x,y,z);
      const floor=new THREE.Mesh(new THREE.BoxGeometry(105,2,85),new THREE.MeshStandardMaterial({color:0x66757a}));floor.position.y=1;group.add(floor);
      for(const [dx,dz] of [[-42,-32],[42,-32],[-42,32],[42,32]]){
        const wall=new THREE.Mesh(new THREE.BoxGeometry(4,9,4),new THREE.MeshStandardMaterial({color:0x65777a}));wall.position.set(dx,5,dz);group.add(wall);
      }
      const hut=new THREE.Mesh(new THREE.BoxGeometry(24,13,18),new THREE.MeshStandardMaterial({color:0x465a60}));hut.position.set(0,7,0);group.add(hut);
      const roof=new THREE.Mesh(new THREE.ConeGeometry(17,8,4),new THREE.MeshStandardMaterial({color:0x52666a}));roof.position.set(0,17,0);roof.rotation.y=Math.PI/4;group.add(roof);
      const tower=new THREE.Mesh(new THREE.BoxGeometry(5,22,5),new THREE.MeshStandardMaterial({color:0x4b5c61}));tower.position.set(32,11,-24);group.add(tower);
      const lamp=new THREE.PointLight(0x9dd9e7,2,180);lamp.position.set(32,25,-24);group.add(lamp);
      this.scene.add(group);this.outposts.push({x,z,r:95,group});
      if(i===0)this.relays.push({x:x+8,z:z+38,y:y+3,active:true});
    }
  }
  makeWater(){
    const mat=new THREE.MeshStandardMaterial({color:0x648c9b,roughness:.18,metalness:.18,transparent:true,opacity:.88});
    const lake=new THREE.Mesh(new THREE.CircleGeometry(190,64),mat);lake.rotation.x=-Math.PI/2;lake.position.set(-1800,this.height(-1800,2100)+1,2100);this.scene.add(lake);
    this.waterAreas.push({x:-1800,z:2100,r:190});
    const river=new THREE.Mesh(new THREE.PlaneGeometry(95,2100),mat);river.rotation.x=-Math.PI/2;river.rotation.z=.25;river.position.set(2600,this.height(2600,0)+1,0);this.scene.add(river);
    this.waterAreas.push({x:2600,z:0,r:65});
  }
  makeSky(){
    const sky=new THREE.Mesh(new THREE.SphereGeometry(12000,24,16),new THREE.MeshBasicMaterial({color:0x9eb5c0,side:THREE.BackSide}));this.scene.add(sky);
    const hemi=new THREE.HemisphereLight(0xd9efff,0x52616a,2.0);this.scene.add(hemi);
    const sun=new THREE.DirectionalLight(0xfff4dc,2.1);sun.position.set(-600,1400,800);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-1000;sun.shadow.camera.right=1000;sun.shadow.camera.top=1000;sun.shadow.camera.bottom=-1000;this.scene.add(sun);
    this.sun=sun;
  }
  isInWater(x,z){return this.waterAreas.some(w=>Math.hypot(x-w.x,z-w.z)<w.r);}
  isNearCover(x,z){return this.trees.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+3);}
  update(t){if(this.sun)this.sun.position.x=-600+Math.sin(t*.02)*180;}
}