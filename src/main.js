
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// =====================================================
// CHRISTMAS WINTER OPEN WORLD 3.0
// Fantasy winter world - redesigned terrain and scenery
// =====================================================

document.body.innerHTML = `
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#071629;font-family:Arial;color:white}
#game{position:fixed;inset:0}
#hud{position:fixed;top:15px;left:15px;z-index:5;background:#071b2ddd;padding:13px 18px;border-radius:14px;border:1px solid #ffffff35;line-height:1.7}
#hint{position:fixed;bottom:25px;left:50%;transform:translateX(-50%);background:#071b2ddd;padding:12px 22px;border-radius:12px;z-index:5;text-align:center;max-width:85%}
#joy{position:fixed;bottom:25px;left:25px;width:125px;height:125px;border-radius:50%;background:#ffffff25;border:2px solid #ffffff70;z-index:8;touch-action:none}
#stick{position:absolute;width:48px;height:48px;border-radius:50%;background:#ffffffaa;left:37px;top:37px}
#run{position:fixed;bottom:45px;right:28px;width:75px;height:75px;border-radius:50%;background:#b52b35dd;color:white;border:2px solid white;font-size:17px;z-index:8;touch-action:none}
#interact{position:fixed;bottom:135px;right:28px;width:75px;height:75px;border-radius:50%;background:#d7a43ddd;color:white;border:2px solid white;font-size:15px;z-index:8;touch-action:none}
#look{position:fixed;right:0;top:0;width:55%;height:75%;z-index:2;touch-action:none}
@media(min-width:800px){#joy,#run,#interact{display:none}#look{display:none}}
</style>
<div id="game"></div>
<div id="hud">
<b>❄️ WINTER WONDERLAND</b><br>
<span id="region">中央聖誕城</span><br>
🎁 寶箱：<span id="count">0</span> / 5<br>
<small>WASD 移動・Shift 奔跑・E 開啟寶箱</small>
</div>
<div id="hint">探索六大區域，尋找五個隱藏寶箱！</div>
<div id="joy"><div id="stick"></div></div>
<button id="run">奔跑</button>
<button id="interact">開啟</button>
<div id="look"></div>
`;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x102b4b);
scene.fog=new THREE.Fog(0x102b4b,125,330);

const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.querySelector("#game").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xbadfff,0x33445a,2.1));

const sun=new THREE.DirectionalLight(0xffe8ca,2.5);
sun.position.set(-70,110,65);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-150;
sun.shadow.camera.right=150;
sun.shadow.camera.top=150;
sun.shadow.camera.bottom=-150;
scene.add(sun);

const mat=(c,r=.9,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const snow=mat(0xeaf5ff);
const snowBlue=mat(0xbdd9ed);
const darkGreen=mat(0x103c36);
const green=mat(0x17634f);
const red=mat(0xa52c3b);
const wood=mat(0x68442f);
const gold=mat(0xe8bd62,.35,.25);
const stone=mat(0x657b91);
const ice=mat(0x82d9f1,.2,.35);
const purple=mat(0x8056bc,.25,.2);
const glowBlue=new THREE.MeshStandardMaterial({color:0x52dfff,emissive:0x1389d0,emissiveIntensity:1.5});
const warm=new THREE.MeshStandardMaterial({color:0xffc45d,emissive:0xff8a20,emissiveIntensity:1.2});

// -----------------------------------------------------
// PROCEDURAL TERRAIN
// -----------------------------------------------------

function gaussian(x,z,cx,cz,rx,rz,height){
  return height*Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
}

function terrainHeight(x,z){
  let h=0;
  h+=gaussian(x,z,-65,82,35,35,17);
  h+=gaussian(x,z,-105,70,22,30,12);
  h+=gaussian(x,z,-35,105,25,30,9);
  h+=gaussian(x,z,70,-85,35,35,5);
  h+=gaussian(x,z,-50,-65,35,25,3);
  h+=Math.sin(x*.055)*Math.cos(z*.05)*1.1;
  h+=Math.sin(z*.12+x*.08)*.35;

  h-=gaussian(x,z,-65,25,33,27,3);
  h-=gaussian(x,z,0,0,30,30,1.5);

  return h;
}

const terrainGeo=new THREE.PlaneGeometry(260,260,150,150);
terrainGeo.rotateX(-Math.PI/2);
const tp=terrainGeo.attributes.position;
for(let i=0;i<tp.count;i++){
  const x=tp.getX(i),z=tp.getZ(i);
  tp.setY(i,terrainHeight(x,z));
}
terrainGeo.computeVertexNormals();

const terrain=new THREE.Mesh(
  terrainGeo,
  new THREE.MeshStandardMaterial({
    color:0xdceafa,
    roughness:1,
    vertexColors:false
  })
);
terrain.receiveShadow=true;
terrain.castShadow=true;
scene.add(terrain);

function groundY(x,z){return terrainHeight(x,z);}

function addMesh(geometry,material,x,y,z,scale=1){
  const o=new THREE.Mesh(geometry,material);
  o.position.set(x,y,z);
  if(typeof scale==="number")o.scale.setScalar(scale);
  else o.scale.set(...scale);
  o.castShadow=true;
  o.receiveShadow=true;
  scene.add(o);
  return o;
}

function box(x,y,z,sx,sy,sz,material,rotation=0){
  const o=addMesh(new THREE.BoxGeometry(sx,sy,sz),material,x,y,z);
  o.rotation.y=rotation;
  return o;
}

// -----------------------------------------------------
// ENVIRONMENT DECORATION
// -----------------------------------------------------

function pine(x,z,size=1,decorated=false){
  const y=groundY(x,z);
  addMesh(new THREE.CylinderGeometry(.22*size,.38*size,2*size,8),wood,x,y+size,z);

  for(let i=0;i<4;i++){
    const layer=addMesh(
      new THREE.ConeGeometry((2.25-i*.32)*size,2.6*size,9),
      i%2?green:darkGreen,
      x,y+(2+i*1.05)*size,z
    );
    layer.rotation.y=.25;
  }

  addMesh(new THREE.SphereGeometry(.18*size,10,10),gold,x,y+6.05*size,z);

  if(decorated){
    for(let i=0;i<9;i++){
      const a=i/9*Math.PI*2;
      const r=1.35*size;
      addMesh(new THREE.SphereGeometry(.12*size,8,8),
        i%2?red:gold,x+Math.cos(a)*r,y+(2.1+(i%4)*.75)*size,z+Math.sin(a)*r);
    }
  }
}

function rock(x,z,size=1){
  const y=groundY(x,z);
  const r=addMesh(new THREE.DodecahedronGeometry(size,1),stone,x,y+size*.45,z);
  r.rotation.set(Math.random(),Math.random(),Math.random());
}

function lantern(x,z){
  const y=groundY(x,z);
  addMesh(new THREE.CylinderGeometry(.12,.16,3,8),wood,x,y+1.5,z);
  addMesh(new THREE.BoxGeometry(.8,.8,.8),warm,x,y+3.1,z);
  const light=new THREE.PointLight(0xffb94e,1.1,12);
  light.position.set(x,y+3.2,z);
  scene.add(light);
}

function cabin(x,z,color=0x8c4a52,size=1){
  const y=groundY(x,z);
  box(x,y+1.7*size,z,7*size,3.4*size,7*size,mat(color));
  box(x,y+3.5*size,z,7.6*size,.35*size,7.6*size,wood);

  const roof1=box(x-1.8*size,y+4.6*size,z,4.2*size,.45*size,8.5*size,red,-.65);
  const roof2=box(x+1.8*size,y+4.6*size,z,4.2*size,.45*size,8.5*size,red,.65);
  roof1.material=red;roof2.material=red;

  box(x,y+2.2*size,z+3.57*size,1.1*size,2.2*size,.2*size,wood);

  for(const dx of [-2,2]){
    box(x+dx*size,y+2.6*size,z+3.62*size,1.15*size,1.1*size,.15*size,warm);
  }

  box(x+2.3*size,y+6.1*size,z-2*size,.65*size,2.2*size,.65*size,wood);

  const smoke=new THREE.Group();
  scene.add(smoke);
  smoke.position.set(x+2.3*size,y+7.2*size,z-2*size);
  for(let i=0;i<4;i++){
    addMesh(new THREE.SphereGeometry(.3+i*.08,8,8),snow,
      smoke.position.x+i*.15,smoke.position.y+i*.6,smoke.position.z);
  }
}

function arch(x,z){
  const y=groundY(x,z);
  for(const dx of [-3,3]){
    addMesh(new THREE.CylinderGeometry(.45,.6,7,8),stone,x+dx,y+3.5,z);
  }
  box(x,y+7,z,7,.9,1,stone);
  addMesh(new THREE.TorusGeometry(2.2,.16,10,32),glowBlue,x,y+3.6,z);
}

// -----------------------------------------------------
// CENTRAL CHRISTMAS CITY
// -----------------------------------------------------

const plaza=new THREE.Mesh(
  new THREE.CircleGeometry(19,64),
  mat(0xc8dfed,.8)
);
plaza.rotation.x=-Math.PI/2;
plaza.position.set(0,groundY(0,0)+.12,0);
scene.add(plaza);

pine(0,0,3.1,true);

for(let i=0;i<24;i++){
  const a=i/24*Math.PI*2;
  const x=Math.cos(a)*14,z=Math.sin(a)*14;
  pine(x,z,.65,true);
}

for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2;
  lantern(Math.cos(a)*21,Math.sin(a)*21);
}

for(let i=0;i<18;i++){
  const a=Math.random()*Math.PI*2;
  const r=5+Math.random()*10;
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  box(x,groundY(x,z)+.55,z,1,1,1,i%2?red:gold,a);
}

// City buildings
cabin(25,-8,0x7c4651,.9);
cabin(-25,-8,0x4c627d,.9);
cabin(22,22,0x786044,.85);
cabin(-22,22,0x526a79,.85);

// Decorative fountain
const fountainY=groundY(0,-24);
addMesh(new THREE.CylinderGeometry(4,4.5,1,32),stone,0,fountainY+.5,-24);
addMesh(new THREE.CylinderGeometry(.8,1.2,3,16),ice,0,fountainY+2,-24);
addMesh(new THREE.SphereGeometry(1.1,16,16),glowBlue,0,fountainY+3.8,-24);

// -----------------------------------------------------
// ROADS - segmented curved paths
// -----------------------------------------------------

function path(points,width=5,material=mat(0x9eb6c9)){
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1];
    const dx=b[0]-a[0],dz=b[1]-a[1];
    const len=Math.hypot(dx,dz);
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
    const y=groundY(x,z)+.12;
    const o=box(x,y,z,width,.18,len,material);
    o.rotation.y=Math.atan2(dx,dz);
  }
}

path([[0,0],[0,-20],[-12,-38],[-35,-55],[-48,-65]],5);
path([[0,0],[22,-12],[42,-22],[62,-30],[80,-42]],5);
path([[0,0],[-20,15],[-40,25],[-60,25]],5);
path([[0,0],[-10,25],[-25,50],[-50,75]],5);
path([[0,0],[12,20],[35,42],[55,65]],4);

// -----------------------------------------------------
// REGION 2: SNOW VILLAGE
// -----------------------------------------------------

for(let i=0;i<15;i++){
  const x=-65+(i%5)*12;
  const z=-65+Math.floor(i/5)*13;
  cabin(x,z,[0x85434d,0x48647d,0x8b7049][i%3],.75+Math.random()*.2);
  pine(x-5,z-5,.75);
  lantern(x+5,z+4);
}

// Village bridge
for(let i=0;i<12;i++){
  const x=-52+i*1.5,z=-32+Math.sin(i*.3)*2;
  box(x,groundY(x,z)+.4,z,1.5,.35,5,wood);
}
for(const x of [-53,-36]){
  box(x,groundY(x,-32)+1.1,-32,.3,1.2,6,wood);
}

// -----------------------------------------------------
// REGION 3: MAGIC FOREST
// -----------------------------------------------------

for(let i=0;i<115;i++){
  const x=35+Math.random()*65;
  const z=-75+Math.random()*115;
  if(Math.hypot(x-55,z-5)<13)continue;
  pine(x,z,.8+Math.random()*.9);
}

for(let i=0;i<24;i++){
  const x=38+Math.random()*55,z=-60+Math.random()*100;
  const y=groundY(x,z);
  addMesh(new THREE.ConeGeometry(.5,1.7,6),glowBlue,x,y+.8,z);
  const l=new THREE.PointLight(0x45caff,.8,7);
  l.position.set(x,y+1.5,z);
  scene.add(l);
}

// Giant magic tree
pine(70,5,3,true);
pine(88,20,2.2,true);
pine(45,-35,2.3,true);

// -----------------------------------------------------
// REGION 4: FROZEN LAKE
// -----------------------------------------------------

const lakeY=groundY(-65,25)+.45;
const lake=new THREE.Mesh(
  new THREE.CircleGeometry(27,64),
  ice
);
lake.rotation.x=-Math.PI/2;
lake.position.set(-65,lakeY,-0+25);
lake.scale.set(1.35,.85,1);
scene.add(lake);

// Lake edge rocks and icicles
for(let i=0;i<30;i++){
  const a=i/30*Math.PI*2;
  const x=-65+Math.cos(a)*34;
  const z=25+Math.sin(a)*24;
  rock(x,z,.8+Math.random()*1.5);
}

for(let i=0;i<12;i++){
  const x=-76+i*2,z=2;
  addMesh(new THREE.ConeGeometry(.65,3+Math.random()*2,6),ice,
    x,groundY(x,z)+2,z);
}

// Ice bridge
for(let i=0;i<14;i++){
  const x=-78+i*2,z=25;
  box(x,lakeY+.45,z,1.9,.35,5,wood);
}
for(const z of [22,28]){
  box(-65,lakeY+1,z,27,.25,.25,wood);
}

// Ice cave
const cave=new THREE.Group();
scene.add(cave);
cave.position.set(-92,groundY(-92,24),24);
addMesh(new THREE.TorusGeometry(5,1.2,12,32),ice,-92,groundY(-92,24)+4,24);
addMesh(new THREE.SphereGeometry(2,16,16),glowBlue,-92,groundY(-92,24)+4,24);

// -----------------------------------------------------
// REGION 5: SKY MOUNTAINS
// -----------------------------------------------------

function mountain(x,z,radius,height){
  const y=groundY(x,z);
  const m=addMesh(new THREE.ConeGeometry(radius,height,9,5),snow,x,y+height*.45,z);
  m.rotation.y=Math.random()*1.5;

  addMesh(
    new THREE.ConeGeometry(radius*.38,height*.55,9),
    snowBlue,
    x+radius*.1,y+height*.73,z+radius*.08
  );
}

for(let i=0;i<15;i++){
  const x=-115+Math.random()*90;
  const z=65+Math.random()*55;
  mountain(x,z,13+Math.random()*13,27+Math.random()*35);
}

for(let i=0;i<45;i++){
  const x=-115+Math.random()*90;
  const z=60+Math.random()*65;
  if(Math.random()>.4)pine(x,z,.6+Math.random()*.5);
}

// Mountain lookout
const lookoutY=groundY(-65,95);
addMesh(new THREE.CylinderGeometry(6,7,1,8),stone,-65,lookoutY+.5,95);
addMesh(new THREE.CylinderGeometry(.35,.35,5,8),wood,-65,lookoutY+3,95);
addMesh(new THREE.SphereGeometry(1.5,16,16),gold,-65,lookoutY+5.8,95);

// Mountain stairs
for(let i=0;i<18;i++){
  const x=-10-i*2.5,z=15+i*4;
  box(x,groundY(x,z)+.2,z,4,.4,3,stone);
}

// -----------------------------------------------------
// REGION 6: FORGOTTEN REALM
// -----------------------------------------------------

for(let i=0;i<35;i++){
  const x=-110+Math.random()*35;
  const z=-110+Math.random()*40;
  rock(x,z,1+Math.random()*2);
}

for(let i=0;i<12;i++){
  const x=-100+(i%4)*7,z=-88+Math.floor(i/4)*8;
  const y=groundY(x,z);
  addMesh(new THREE.BoxGeometry(2,7,2),stone,x,y+3.5,z);
  addMesh(new THREE.BoxGeometry(2.5,.8,2.5),snow,x,y+7,z);
}

arch(-90,-80);

const portalLight=new THREE.PointLight(0x9c58ff,3,30);
portalLight.position.set(-90,groundY(-90,-80)+5,-80);
scene.add(portalLight);

for(let i=0;i<18;i++){
  pine(-110+Math.random()*35,-105+Math.random()*35,.7);
}

// -----------------------------------------------------
// DISTANT SCENERY
// -----------------------------------------------------

for(let i=0;i<32;i++){
  const a=i/32*Math.PI*2;
  const x=Math.cos(a)*125,z=Math.sin(a)*125;
  mountain(x,z,15+Math.random()*10,25+Math.random()*20);
}

// Aurora ribbons
const auroraGroup=new THREE.Group();
scene.add(auroraGroup);

for(let j=0;j<5;j++){
  const points=[];
  for(let i=0;i<=50;i++){
    const x=-130+i*5.2;
    const y=65+j*4+Math.sin(i*.22+j)*5;
    const z=-115+j*12+Math.cos(i*.16+j)*9;
    points.push(new THREE.Vector3(x,y,z));
  }
  const curve=new THREE.CatmullRomCurve3(points);
  const mesh=new THREE.Mesh(
    new THREE.TubeGeometry(curve,100,.55,6,false),
    new THREE.MeshBasicMaterial({
      color:[0x36e8c2,0x47a9ff,0x9c6cff,0x5de7d1,0x7c9fff][j],
      transparent:true,opacity:.28
    })
  );
  auroraGroup.add(mesh);
}

// -----------------------------------------------------
// SNOW PARTICLES
// -----------------------------------------------------

const snowCount=1600;
const snowPositions=new Float32Array(snowCount*3);
for(let i=0;i<snowCount;i++){
  snowPositions[i*3]=(Math.random()-.5)*260;
  snowPositions[i*3+1]=Math.random()*85;
  snowPositions[i*3+2]=(Math.random()-.5)*260;
}
const snowGeo=new THREE.BufferGeometry();
snowGeo.setAttribute("position",new THREE.BufferAttribute(snowPositions,3));
const snowParticles=new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({color:0xffffff,size:.32,transparent:true,opacity:.85})
);
scene.add(snowParticles);

// -----------------------------------------------------
// PLAYER - CARTOON WINTER ADVENTURER
// -----------------------------------------------------

const player=new THREE.Group();
scene.add(player);
const character=new THREE.Group();
player.add(character);

const skin=mat(0xffd2ad);
const coat=mat(0xb92735);
const white=mat(0xffffff);
const scarfMat=mat(0xf0d16b);
const pantsMat=mat(0x26364d);
const bootMat=mat(0x302b32);
const black=mat(0x20212b);
const eyeMat=mat(0x211b20);
const noseMat=mat(0xe99a78);
const backpackMat=mat(0x6b4936);

function part(parent,geometry,material,x,y,z){
  const o=new THREE.Mesh(geometry,material);
  o.position.set(x,y,z);
  o.castShadow=true;
  o.receiveShadow=true;
  parent.add(o);
  return o;
}

part(character,new THREE.SphereGeometry(.58,20,16),coat,0,1.35,0);
part(character,new THREE.CylinderGeometry(.48,.58,.75,16),coat,0,1.22,0);
part(character,new THREE.TorusGeometry(.38,.12,8,20),white,0,1.78,0);

for(const y of [1.35,1.58])
  part(character,new THREE.SphereGeometry(.055,8,8),gold,0,y,.57);

const headGroup=new THREE.Group();
headGroup.position.set(0,2.15,0);
character.add(headGroup);

part(headGroup,new THREE.SphereGeometry(.49,24,20),skin,0,0,0);
part(headGroup,new THREE.SphereGeometry(.12,12,12),skin,-.47,-.02,0);
part(headGroup,new THREE.SphereGeometry(.12,12,12),skin,.47,-.02,0);
part(headGroup,new THREE.SphereGeometry(.055,12,12),eyeMat,-.17,.08,.435);
part(headGroup,new THREE.SphereGeometry(.055,12,12),eyeMat,.17,.08,.435);
part(headGroup,new THREE.SphereGeometry(.018,8,8),white,-.185,.1,.48);
part(headGroup,new THREE.SphereGeometry(.018,8,8),white,.155,.1,.48);
part(headGroup,new THREE.SphereGeometry(.07,12,12),noseMat,0,-.04,.47);

const smile=part(headGroup,new THREE.TorusGeometry(.09,.018,6,16,Math.PI),black,0,-.17,.45);
smile.rotation.z=Math.PI;

part(headGroup,new THREE.SphereGeometry(.51,20,12,0,Math.PI*2,0,Math.PI/2),coat,0,.35,0);
part(headGroup,new THREE.CylinderGeometry(.51,.51,.16,20),white,0,.31,0);
part(headGroup,new THREE.SphereGeometry(.14,12,12),white,0,.78,0);

part(character,new THREE.TorusGeometry(.48,.13,8,20),scarfMat,0,1.83,0);
const scarfTail=part(character,new THREE.BoxGeometry(.2,.58,.12),scarfMat,.32,1.52,.38);
scarfTail.rotation.z=-.15;

const backpack=new THREE.Group();
backpack.position.set(0,1.35,-.53);
character.add(backpack);
part(backpack,new THREE.BoxGeometry(.78,.9,.35),backpackMat,0,0,0);
part(backpack,new THREE.BoxGeometry(.55,.28,.12),wood,0,-.1,-.22);
part(backpack,new THREE.SphereGeometry(.1,10,10),gold,0,-.1,-.3);

for(const x of [-.34,.34]){
  const strap=part(character,new THREE.BoxGeometry(.12,.75,.1),scarfMat,x,1.45,.32);
  strap.rotation.z=x<0?-.12:.12;
}

function createArm(x){
  const pivot=new THREE.Group();
  pivot.position.set(x,1.65,0);
  character.add(pivot);
  part(pivot,new THREE.CapsuleGeometry(.16,.48,4,8),coat,0,-.27,0);
  part(pivot,new THREE.SphereGeometry(.17,12,12),white,0,-.58,0);
  part(pivot,new THREE.SphereGeometry(.16,12,12),skin,0,-.73,.02);
  return pivot;
}
const leftArm=createArm(-.62);
const rightArm=createArm(.62);

function createLeg(x){
  const pivot=new THREE.Group();
  pivot.position.set(x,.92,0);
  character.add(pivot);
  part(pivot,new THREE.CapsuleGeometry(.19,.48,4,8),pantsMat,0,-.25,0);
  part(pivot,new THREE.BoxGeometry(.32,.22,.48),bootMat,0,-.62,.1);
  part(pivot,new THREE.BoxGeometry(.34,.08,.5),black,0,-.73,.1);
  return pivot;
}
const leftLeg=createLeg(-.25);
const rightLeg=createLeg(.25);

let walkTime=0;

function animateCharacter(dt,moving,isRunning){
  if(moving){
    walkTime+=dt*(isRunning?13:8);
    const swing=Math.sin(walkTime)*(isRunning?.75:.48);
    leftLeg.rotation.x=swing;
    rightLeg.rotation.x=-swing;
    leftArm.rotation.x=-swing*.8;
    rightArm.rotation.x=swing*.8;
    character.position.y=Math.abs(Math.sin(walkTime*2))*(isRunning?.08:.035);
  }else{
    const t=clock.elapsedTime;
    leftLeg.rotation.x=THREE.MathUtils.lerp(leftLeg.rotation.x,0,dt*8);
    rightLeg.rotation.x=THREE.MathUtils.lerp(rightLeg.rotation.x,0,dt*8);
    leftArm.rotation.x=THREE.MathUtils.lerp(leftArm.rotation.x,0,dt*8);
    rightArm.rotation.x=THREE.MathUtils.lerp(rightArm.rotation.x,0,dt*8);
    character.position.y=Math.sin(t*2)*.025;
    headGroup.rotation.z=Math.sin(t*1.5)*.025;
  }
}

// -----------------------------------------------------
// TREASURE CHESTS
// -----------------------------------------------------

const chestPositions=[
  new THREE.Vector3(48,0,-42),
  new THREE.Vector3(72,0,25),
  new THREE.Vector3(-65,0,25),
  new THREE.Vector3(-65,0,95),
  new THREE.Vector3(-90,0,-80)
];

const chests=[];
const opened=new Set();

function createChest(pos,index){
  const group=new THREE.Group();
  group.position.set(pos.x,groundY(pos.x,pos.z),pos.z);

  const base=new THREE.Mesh(new THREE.BoxGeometry(2,1.2,1.5),wood);
  base.position.y=.65;
  group.add(base);

  const lid=new THREE.Mesh(new THREE.BoxGeometry(2.05,.45,1.55),gold);
  lid.position.y=1.45;
  group.add(lid);

  const lock=new THREE.Mesh(new THREE.BoxGeometry(.3,.5,.12),gold);
  lock.position.set(0,1.05,.8);
  group.add(lock);

  const glow=new THREE.PointLight(0xffc34e,1.5,9);
  glow.position.y=2;
  group.add(glow);

  group.userData={lid,index,glow};
  scene.add(group);
  chests.push(group);
}
chestPositions.forEach(createChest);

// -----------------------------------------------------
// CONTROLS
// -----------------------------------------------------

const keys={};
let yaw=0,pitch=.25,running=false;
let joyX=0,joyY=0,openedCount=0;

player.position.set(0,groundY(0,22),22);

addEventListener("keydown",e=>{keys[e.code]=true;});
addEventListener("keyup",e=>{keys[e.code]=false;});

document.querySelector("#run").addEventListener("pointerdown",()=>running=true);
addEventListener("pointerup",()=>running=false);
addEventListener("pointercancel",()=>running=false);

let drag=false,lastX=0,lastY=0;

renderer.domElement.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"){
    drag=true;lastX=e.clientX;lastY=e.clientY;
  }
});
addEventListener("pointerup",()=>drag=false);

addEventListener("pointermove",e=>{
  if(!drag)return;
  yaw-=(e.clientX-lastX)*.006;
  pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.004,-.15,.8);
  lastX=e.clientX;lastY=e.clientY;
});

// Mobile camera
const look=document.querySelector("#look");
let lookDrag=false,lx=0,ly=0;

look.addEventListener("pointerdown",e=>{
  lookDrag=true;lx=e.clientX;ly=e.clientY;
});
look.addEventListener("pointerup",()=>lookDrag=false);
look.addEventListener("pointercancel",()=>lookDrag=false);

look.addEventListener("pointermove",e=>{
  if(!lookDrag)return;
  yaw-=(e.clientX-lx)*.008;
  pitch=THREE.MathUtils.clamp(pitch+(e.clientY-ly)*.006,-.15,.8);
  lx=e.clientX;ly=e.clientY;
});

// Mobile joystick
const joy=document.querySelector("#joy");
const stick=document.querySelector("#stick");
let joyPointer=null;

joy.addEventListener("pointerdown",e=>{
  joyPointer=e.pointerId;
  joy.setPointerCapture(e.pointerId);
  moveJoy(e);
});
joy.addEventListener("pointermove",e=>{
  if(e.pointerId===joyPointer)moveJoy(e);
});

function moveJoy(e){
  const r=joy.getBoundingClientRect();
  let dx=e.clientX-(r.left+r.width/2);
  let dy=e.clientY-(r.top+r.height/2);
  const len=Math.hypot(dx,dy);
  if(len>40){dx=dx/len*40;dy=dy/len*40;}
  stick.style.transform=`translate(${dx}px,${dy}px)`;
  joyX=dx/40;joyY=dy/40;
}

function resetJoy(){
  joyPointer=null;joyX=0;joyY=0;
  stick.style.transform="translate(0,0)";
}
joy.addEventListener("pointerup",resetJoy);
joy.addEventListener("pointercancel",resetJoy);

// -----------------------------------------------------
// INTERACTION
// -----------------------------------------------------

function interact(){
  let nearest=null,distance=5;

  chests.forEach((chest,index)=>{
    if(opened.has(index))return;
    const d=player.position.distanceTo(chest.position);
    if(d<distance){distance=d;nearest=index;}
  });

  if(nearest!==null){
    opened.add(nearest);
    const chest=chests[nearest];
    chest.userData.lid.rotation.x=-1.2;
    chest.userData.glow.intensity=4;
    openedCount++;
    document.querySelector("#count").textContent=openedCount;
    document.querySelector("#hint").textContent="🎉 找到寶箱！恭喜你！";
  }else{
    document.querySelector("#hint").textContent="附近沒有寶箱，繼續探索吧！";
  }
}

addEventListener("keydown",e=>{
  if(e.code==="KeyE"&&!e.repeat)interact();
});
document.querySelector("#interact").addEventListener("click",interact);

// -----------------------------------------------------
// REGION LABELS
// -----------------------------------------------------

function getRegion(x,z){
  if(x<-75&&z<-60)return "遺忘之境";
  if(z>65&&x<-30)return "天空雪山";
  if(x<-35&&z>-5&&z<55)return "冰封湖";
  if(x>30&&z<60)return "魔法森林";
  if(x<-25&&z<-35)return "雪村";
  return "中央聖誕城";
}

// -----------------------------------------------------
// GAME LOOP
// -----------------------------------------------------

const clock=new THREE.Clock();

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);

  let forward=0,side=0;
  if(keys.KeyW||keys.ArrowUp)forward++;
  if(keys.KeyS||keys.ArrowDown)forward--;
  if(keys.KeyA||keys.ArrowLeft)side--;
  if(keys.KeyD||keys.ArrowRight)side++;

  forward+=-joyY;
  side+=joyX;

  const moving=Math.hypot(forward,side)>.08;
  const isRunning=running||keys.ShiftLeft||keys.ShiftRight;
  const speed=isRunning?15:8;

  if(moving){
    const len=Math.hypot(forward,side);
    forward/=len;side/=len;
    const dx=(side*Math.cos(yaw)-forward*Math.sin(yaw))*speed*dt;
    const dz=(-side*Math.sin(yaw)-forward*Math.cos(yaw))*speed*dt;
    player.position.x+=dx;
    player.position.z+=dz;
    player.rotation.y=Math.atan2(dx,dz);
  }

  player.position.x=THREE.MathUtils.clamp(player.position.x,-125,125);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-125,125);

  // Follow the actual terrain height
  const targetY=groundY(player.position.x,player.position.z);
  player.position.y=THREE.MathUtils.lerp(player.position.y,targetY,.2);

  animateCharacter(dt,moving,isRunning);

  // Third person camera
  const distance=9;
  const target=new THREE.Vector3(
    player.position.x+Math.sin(yaw)*distance,
    player.position.y+4+pitch*3,
    player.position.z+Math.cos(yaw)*distance
  );
  camera.position.lerp(target,1-Math.pow(.001,dt));
  camera.lookAt(player.position.x,player.position.y+1.5,player.position.z);

  // Snowfall
  const positions=snowGeo.attributes.position.array;
  for(let i=0;i<snowCount;i++){
    positions[i*3+1]-=dt*3;
    positions[i*3]+=Math.sin(clock.elapsedTime+i)*dt*.3;
    if(positions[i*3+1]<0)positions[i*3+1]=85;
  }
  snowGeo.attributes.position.needsUpdate=true;

  // Aurora animation
  auroraGroup.rotation.y=Math.sin(clock.elapsedTime*.08)*.025;

  // Chest glow
  chests.forEach((c,i)=>{
    if(!opened.has(i)){
      c.userData.glow.intensity=1.3+Math.sin(clock.elapsedTime*3+i)*.5;
    }
  });

  document.querySelector("#region").textContent=
    getRegion(player.position.x,player.position.z);

  renderer.render(scene,camera);
}

addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});

animate();
