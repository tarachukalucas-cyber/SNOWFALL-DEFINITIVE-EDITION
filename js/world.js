import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const rand=(a,b)=>a+Math.random()*(b-a);
export class World{
  constructor(scene){this.scene=scene;this.trees=[];this.waterAreas=[];this.outposts=[];this.relays=[];this.makeTerrain();this.makeMountains();this.makeForest();this.makeOutposts();this.makeWater();this.makeSky();}
  height(x,z){return 8+Math.sin(x*.0012)*22+Math.cos(z*.0015)*18+Math.sin((x+z)*.0007)*27+Math.sin(x*.004)*2;}
  makeTerrain(){
    const g=new THREE.PlaneGeometry(16500,16500,220,220);g.rotateX(-Math.PI/2);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,this.height(x,z));}g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xe5edf0,roughness:1}));mesh.receiveShadow=true;this.scene.add(mesh);
    const under=new THREE.Mesh(new THREE.PlaneGeometry(16500,16500),new THREE.MeshBasicMaterial({color:0x9eafb4}));under.rotation.x=-Math.PI/2;under.position.y=-8;this.scene.add(under);
  }
  makeMountains(){
    const count=30,rockGeo=new THREE.ConeGeometry(1,1,7),snowGeo=new THREE.ConeGeometry(1,1,7);
    const rockMat=new THREE.MeshStandardMaterial({color:0x53636a,roughness:1,flatShading:true});
    const snowMat=new THREE.MeshStandardMaterial({color:0xeaf4f6,roughness:1,flatShading:true});
    const rocks=new THREE.InstancedMesh(rockGeo,rockMat,count),caps=new THREE.InstancedMesh(snowGeo,snowMat,count),o=new THREE.Object3D();
    for(let i=0;i<count;i++){
      const a=(i/count)*Math.PI*2+rand(-.09,.09),distance=rand(5700,7900),x=Math.cos(a)*distance,z=Math.sin(a)*distance;
      const h=rand(280,760),r=rand(260,620),base=this.height(x,z)-12;
      o.position.set(x,base+h*.48,z);o.rotation.set(rand(-.04,.04),rand(0,Math.PI),rand(-.04,.04));o.scale.set(r,h,r);o.updateMatrix();rocks.setMatrixAt(i,o.matrix);
      o.position.set(x,base+h*.77,z);o.scale.set(r*.48,h*.42,r*.48);o.updateMatrix();caps.setMatrixAt(i,o.matrix);
    }
    rocks.instanceMatrix.needsUpdate=true;caps.instanceMatrix.needsUpdate=true;this.scene.add(rocks,caps);
  }
  makeForest(){
    const count=1450,treeMat=new THREE.MeshStandardMaterial({color:0x263f3b,roughness:1}),trunkMat=new THREE.MeshStandardMaterial({color:0x554b43,roughness:1}),snowMat=new THREE.MeshStandardMaterial({color:0xe5eff0,roughness:1});
    const trunkGeo=new THREE.CylinderGeometry(.35,.55,5,6),coneGeos=[0,1,2].map(i=>new THREE.ConeGeometry(3.8-i*.65,6.5,7)),snowGeo=new THREE.ConeGeometry(2.5,4.5,7);
    const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,count),canopies=coneGeos.map(g=>new THREE.InstancedMesh(g,treeMat,count)),snowCaps=new THREE.InstancedMesh(snowGeo,snowMat,count);
    const dummy=new THREE.Object3D();
    for(let i=0;i<count;i++){
      let x=rand(-7900,7900),z=rand(-7900,7900);if(Math.hypot(x,z)<130){x+=250;z+=250;}
      const scale=rand(.65,1.65),y=this.height(x,z),rot=rand(0,Math.PI*2);this.trees.push({x,z,r:2.8*scale});
      dummy.position.set(x,y+2.5*scale,z);dummy.rotation.set(0,rot,0);dummy.scale.setScalar(scale);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);
      for(let j=0;j<3;j++){dummy.position.set(x,y+(5+j*2.7)*scale,z);dummy.updateMatrix();canopies[j].setMatrixAt(i,dummy.matrix);}
      dummy.position.set(x,y+10*scale,z);dummy.updateMatrix();snowCaps.setMatrixAt(i,dummy.matrix);
    }
    trunks.instanceMatrix.needsUpdate=true;this.scene.add(trunks,...canopies,snowCaps);
    const roadMat=new THREE.MeshStandardMaterial({color:0x78858a,roughness:1});
    const road=new THREE.Mesh(new THREE.PlaneGeometry(90,16500),roadMat);road.rotation.x=-Math.PI/2;road.position.set(700,1,0);this.scene.add(road);
    const line=new THREE.Mesh(new THREE.PlaneGeometry(2,16500),new THREE.MeshBasicMaterial({color:0xd9e2e3}));line.rotation.x=-Math.PI/2;line.position.set(700,1.08,0);this.scene.add(line);
  }
  makeOutposts(){
    const spots=[[-1100,-900],[2300,1600],[-3400,2800],[4100,-3100],[-5200,-3900],[5900,5100]];
    for(let i=0;i<spots.length;i++){
      const [x,z]=spots[i],y=this.height(x,z),group=new THREE.Group();group.position.set(x,y,z);
      const floor=new THREE.Mesh(new THREE.BoxGeometry(105,2,85),new THREE.MeshStandardMaterial({color:0x66757a}));floor.position.y=1;group.add(floor);
      for(const [dx,dz] of [[-42,-32],[42,-32],[-42,32],[42,32]]){const wall=new THREE.Mesh(new THREE.BoxGeometry(4,9,4),new THREE.MeshStandardMaterial({color:0x65777a}));wall.position.set(dx,5,dz);group.add(wall);}
      const hut=new THREE.Mesh(new THREE.BoxGeometry(24,13,18),new THREE.MeshStandardMaterial({color:0x465a60}));hut.position.y=7;group.add(hut);
      const roof=new THREE.Mesh(new THREE.ConeGeometry(17,8,4),new THREE.MeshStandardMaterial({color:0x52666a}));roof.position.y=17;roof.rotation.y=Math.PI/4;group.add(roof);
      const tower=new THREE.Mesh(new THREE.BoxGeometry(5,22,5),new THREE.MeshStandardMaterial({color:0x4b5c61}));tower.position.set(32,11,-24);group.add(tower);
      const lamp=new THREE.PointLight(0x9dd9e7,2,180);lamp.position.set(32,25,-24);group.add(lamp);
      this.scene.add(group);this.outposts.push({x,z,r:95,group});if(i===0)this.relays.push({x:x+8,z:z+38,y:y+3,active:true});
    }
  }
  makeWater(){
    const mat=new THREE.MeshStandardMaterial({color:0x648c9b,roughness:.12,metalness:.25,transparent:true,opacity:.9});
    const lake=new THREE.Mesh(new THREE.CircleGeometry(190,64),mat);lake.rotation.x=-Math.PI/2;lake.position.set(-1800,this.height(-1800,2100)+1,2100);this.scene.add(lake);this.waterAreas.push({x:-1800,z:2100,r:190});
    const river=new THREE.Mesh(new THREE.PlaneGeometry(95,2100),mat);river.rotation.x=-Math.PI/2;river.rotation.z=.25;river.position.set(2600,this.height(2600,0)+1,0);this.scene.add(river);this.waterAreas.push({x:2600,z:0,r:65});
  }
  makeSky(){
    const sky=new THREE.Mesh(new THREE.SphereGeometry(12000,32,20),new THREE.MeshBasicMaterial({color:0x9aafbd,side:THREE.BackSide}));this.scene.add(sky);
    this.scene.add(new THREE.HemisphereLight(0xe4f4ff,0x52616a,2.15));
    const sun=new THREE.DirectionalLight(0xfff5e6,2.35);sun.position.set(-600,1400,800);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-1000;sun.shadow.camera.right=1000;sun.shadow.camera.top=1000;sun.shadow.camera.bottom=-1000;this.scene.add(sun);this.sun=sun;
    const fill=new THREE.DirectionalLight(0xb7d8ee,.65);fill.position.set(900,500,-1200);this.scene.add(fill);
  }
  isInWater(x,z){return this.waterAreas.some(w=>Math.hypot(x-w.x,z-w.z)<w.r);}
  isNearCover(x,z){return this.trees.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+3);}
  update(t){if(this.sun)this.sun.position.x=-600+Math.sin(t*.02)*180;}
}