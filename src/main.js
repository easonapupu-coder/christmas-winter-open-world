
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// ========================================
// CHRISTMAS WINTER OPEN WORLD
// Version 1.0
// ========================================

document.body.innerHTML = `
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#061323;font-family:Arial,sans-serif;color:white}
#game{position:fixed;inset:0}
#hud{position:fixed;top:15px;left:15px;z-index:5;
background:#071b2dcc;padding:13px 18px;border-radius:14px;
border:1px solid #ffffff30;line-height:1.7}
#hint{position:fixed;bottom:25px;left:50%;transform:translateX(-50%);
background:#071b2ddd;padding:12px 22px;border-radius:12px;z-index:5}
#joy{position:fixed;bottom:25px;left:25px;width:125px;height:125px;
border-radius:50%;background:#ffffff25;border:2px solid #ffffff70;
z-index:8;touch-action:none}
#stick{position:absolute;width:48px;height:48px;border-radius:50%;
background:#ffffffaa;left:37px;top:37px}
#run{position:fixed;bottom:45px;right:28px;width:75px;height:75px;
border-radius:50%;background:#b52b35dd;color:white;border:2px solid white;
font-size:17px;z-index:8;touch-action:none}
#interact{position:fixed;bottom:135px;right:28px;width:75px;height:75px;
border-radius:50%;background:#d7a43ddd;color:white;border:2px solid white;
font-size:15px;z-index:8;touch-action:none}
#look{position:fixed;right:0;top:0;width:55%;height:75%;z-index:2;
touch-action:none}
@media(min-width:800px){
#joy,#run,#interact{display:none}
#look{display:none}
}
</style>
<div id="game"></div>
<div id="hud">
  <b>🎄 WINTER WONDERLAND</b><br>
  <span id="region">中央聖誕廣場</span><br>
  🎁 寶箱：<span id="count">0</span> / 5<br>
  <small>WASD 移動・Shift 奔跑・E 開啟寶箱</small>
</div>
<div id="hint">探索世界，尋找五個隱藏寶箱！</div>
<div id="joy"><div id="stick"></div></div>
<button id="run">奔跑</button>
<button id="interact">開啟</button>
<div id="look"></div>
`;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07182c);
scene.fog = new THREE.Fog(0x07182c, 90, 230);

const camera = new THREE.PerspectiveCamera(
  65, innerWidth / innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.querySelector("#game").appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0xb9d9ff, 0x263b40, 2));

const moonLight = new THREE.DirectionalLight(0xffe8c4, 2.2);
moonLight.position.set(-50, 80, 40);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(1024, 1024);
scene.add(moonLight);

// GROUND
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 240),
  new THREE.MeshStandardMaterial({color:0xdceaf2, roughness:0.95})
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// MATERIALS
const mat = color => new THREE.MeshStandardMaterial({color});
const snow = mat(0xeaf5ff);
const darkGreen = mat(0x123f35);
const green = mat(0x176047);
const red = mat(0xa52632);
const wood = mat(0x795037);
const gold = mat(0xe5b84c);
const ice = new THREE.MeshStandardMaterial({
  color:0x83d8ed, roughness:0.18, metalness:0.25
});

// HELPERS
function box(x,y,z,sx,sy,sz,material){
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx,sy,sz), material
  );
  mesh.position.set(x,y,z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function tree(x,z,size=1){
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(.25*size,.4*size,2*size,7),wood
  );
  trunk.position.set(x,size,z);
  scene.add(trunk);

  for(let i=0;i<3;i++){
    const layer = new THREE.Mesh(
      new THREE.ConeGeometry((2.1-i*.35)*size,2.5*size,8),
      i===0?darkGreen:green
    );
    layer.position.set(x,(2+i*1.15)*size,z);
    layer.castShadow=true;
    scene.add(layer);
  }

  const star = new THREE.Mesh(
    new THREE.SphereGeometry(.2*size,8,8),gold
  );
  star.position.set(x,5.4*size,z);
  scene.add(star);
}

function house(x,z,color=0x8b4144){
  const body = box(x,2,z,7,4,7,mat(color));
  box(x,4.8,z,8,1,8,red);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(5.6,3.5,4),
    snow
  );
  roof.position.set(x,6.8,z);
  roof.rotation.y=Math.PI/4;
  scene.add(roof);

  box(x,1.5,z+3.56,1.3,3,0.2,wood);

  for(const dx of [-2,2]){
    const window = box(x+dx,2.7,z+3.57,1.1,1.2,.15,gold);
    window.material.emissive=new THREE.Color(0xffa52a);
    window.material.emissiveIntensity=.5;
  }

  box(x,8.2,z-2,.9,2,.9,wood);
}

// CENTRAL PLAZA
const plaza = new THREE.Mesh(
  new THREE.CircleGeometry(17,48),
  mat(0xc6dbe7)
);
plaza.rotation.x=-Math.PI/2;
plaza.position.y=.04;
scene.add(plaza);

// CENTRAL CHRISTMAS TREE
tree(0,0,2.5);

for(let i=0;i<18;i++){
  const a=i/18*Math.PI*2;
  tree(Math.cos(a)*12,Math.sin(a)*12,.8);
}

// GIFTS
for(let i=0;i<16;i++){
  const a=Math.random()*Math.PI*2;
  const r=4+Math.random()*9;
  box(Math.cos(a)*r,.55,Math.sin(a)*r,1,1,1,
    i%2?red:gold);
}

// ROADS
function road(x1,z1,x2,z2,width=5){
  const dx=x2-x1,dz=z2-z1;
  const length=Math.hypot(dx,dz);
  const r=box((x1+x2)/2,.06,(z1+z2)/2,width,.12,length,
    mat(0x9baab5));
  r.rotation.y=Math.atan2(dx,dz);
}
road(0,0,0,-95,6);
road(0,0,85,30,5);
road(0,0,-85,30,5);
road(0,0,0,90,5);

// REGION 2: SNOW VILLAGE
for(let i=0;i<12;i++){
  const x=-45+(i%4)*13;
  const z=-65+Math.floor(i/4)*15;
  house(x,z,[0x85434a,0x48647d,0x8b7049][i%3]);
  tree(x-5,z-3,.8);
}

// REGION 3: FOREST
for(let i=0;i<85;i++){
  const x=35+Math.random()*55;
  const z=-65+Math.random()*110;
  tree(x,z,.65+Math.random()*.7);
}

// REGION 4: FROZEN LAKE
const lake = new THREE.Mesh(
  new THREE.CircleGeometry(23,48),ice
);
lake.rotation.x=-Math.PI/2;
lake.position.set(-65,.12,25);
lake.scale.set(1.35,.85,1);
scene.add(lake);

// BRIDGE
for(let i=0;i<9;i++){
  box(-65+i*2,.6,25,1.8,.35,5,wood);
}
for(const z of [22,28]){
  box(-65,.9,z,20,.3,.3,wood);
  box(-49,.9,z,20,.3,.3,wood);
}

// REGION 5: MOUNTAINS
for(let i=0;i<8;i++){
  const x=-90+i*12;
  const z=75+Math.random()*12;
  const mountain=new THREE.Mesh(
    new THREE.ConeGeometry(12+Math.random()*9,
      25+Math.random()*25,7),
    snow
  );
  mountain.position.set(x,12,z);
  scene.add(mountain);
}

// REGION 6: SECRET AREA
for(let i=0;i<20;i++){
  tree(-95+Math.random()*35,-95+Math.random()*30,1);
}
house(-90,-80,0x443c65);

// SNOW PARTICLES
const snowCount=1000;
const snowPositions=new Float32Array(snowCount*3);

for(let i=0;i<snowCount;i++){
  snowPositions[i*3]=(Math.random()-.5)*220;
  snowPositions[i*3+1]=Math.random()*65;
  snowPositions[i*3+2]=(Math.random()-.5)*220;
}

const snowGeo=new THREE.BufferGeometry();
snowGeo.setAttribute("position",
  new THREE.BufferAttribute(snowPositions,3));

const snowParticles=new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    color:0xffffff,size:.35,transparent:true,opacity:.8
  })
);
scene.add(snowParticles);

// PLAYER
const player=new THREE.Group();
scene.add(player);

const body=new THREE.Mesh(
  new THREE.CapsuleGeometry(.65,1.1,5,10),
  red
);
body.position.y=1.25;
body.castShadow=true;
player.add(body);

const head=new THREE.Mesh(
  new THREE.SphereGeometry(.48,16,16),
  mat(0xffd2b0)
);
head.position.y=2.35;
player.add(head);

const hat=new THREE.Mesh(
  new THREE.ConeGeometry(.48,.8,12),
  red
);
hat.position.y=2.95;
player.add(hat);

const backpack=box(0,1.4,-.65,1,.9,.35,wood);
player.add(backpack);
backpack.position.set(0,1.4,-.65);

const playerPosition=new THREE.Vector3(0,0,22);
player.position.copy(playerPosition);

// TREASURE CHESTS
const chestPositions=[
  new THREE.Vector3(35,0,-40),
  new THREE.Vector3(70,0,25),
  new THREE.Vector3(-65,0,25),
  new THREE.Vector3(-75,0,85),
  new THREE.Vector3(-90,0,-80)
];

const chests=[];
const opened=new Set();

function createChest(pos,index){
  const group=new THREE.Group();
  group.position.copy(pos);

  const base=new THREE.Mesh(
    new THREE.BoxGeometry(2,1.2,1.5),wood
  );
  base.position.y=.65;
  group.add(base);

  const lid=new THREE.Mesh(
    new THREE.BoxGeometry(2.05,.45,1.55),gold
  );
  lid.position.y=1.45;
  group.add(lid);

  const lock=new THREE.Mesh(
    new THREE.BoxGeometry(.3,.5,.12),gold
  );
  lock.position.set(0,1.05,.8);
  group.add(lock);

  const glow=new THREE.PointLight(0xffc34e,1.5,8);
  glow.position.y=2;
  group.add(glow);

  group.userData={lid,index,glow};
  scene.add(group);
  chests.push(group);
}

chestPositions.forEach(createChest);

// CONTROLS
const keys={};
let yaw=0;
let pitch=.25;
let running=false;
let joyX=0,joyY=0;
let openedCount=0;

addEventListener("keydown",e=>{
  keys[e.code]=true;
});
addEventListener("keyup",e=>{
  keys[e.code]=false;
});

document.querySelector("#run").addEventListener("pointerdown",()=>{
  running=true;
});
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
  pitch=Math.max(-.15,Math.min(.8,
    pitch+(e.clientY-lastY)*.004));
  lastX=e.clientX;lastY=e.clientY;
});

// MOBILE LOOK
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
  pitch=Math.max(-.15,Math.min(.8,
    pitch+(e.clientY-ly)*.006));
  lx=e.clientX;ly=e.clientY;
});

// MOBILE JOYSTICK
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
  const rect=joy.getBoundingClientRect();
  let dx=e.clientX-(rect.left+rect.width/2);
  let dy=e.clientY-(rect.top+rect.height/2);
  const length=Math.hypot(dx,dy);
  if(length>40){dx=dx/length*40;dy=dy/length*40;}
  stick.style.transform=`translate(${dx}px,${dy}px)`;
  joyX=dx/40;
  joyY=dy/40;
}
function resetJoy(){
  joyPointer=null;joyX=0;joyY=0;
  stick.style.transform="translate(0,0)";
}
joy.addEventListener("pointerup",resetJoy);
joy.addEventListener("pointercancel",resetJoy);

// INTERACTION
function interact(){
  let nearest=null;
  let distance=5;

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
    document.querySelector("#hint").textContent=
      "🎉 找到寶箱！恭喜你！";
  }else{
    document.querySelector("#hint").textContent=
      "附近沒有可以開啟的寶箱，繼續探索吧！";
  }
}

addEventListener("keydown",e=>{
  if(e.code==="KeyE"&&!e.repeat)interact();
});
document.querySelector("#interact").addEventListener("click",interact);

// REGION NAMES
function getRegion(x,z){
  if(x < -75 && z < -60)return "秘密探險區";
  if(z > 65 && x < -30)return "雪山";
  if(x < -35 && z > -5 && z < 55)return "冰湖";
  if(x > 25 && z < 60)return "聖誕森林";
  if(x < -25 && z < -35)return "雪村";
  return "中央聖誕廣場";
}

// CAMERA
camera.position.set(0,5,30);
const clock=new THREE.Clock();

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);

  let forward=0,side=0;

  if(keys.KeyW||keys.ArrowUp)forward+=1;
  if(keys.KeyS||keys.ArrowDown)forward-=1;
  if(keys.KeyA||keys.ArrowLeft)side-=1;
  if(keys.KeyD||keys.ArrowRight)side+=1;

  forward+=-joyY;
  side+=joyX;

  const moving=Math.hypot(forward,side)>0.08;
  const speed=(running||keys.ShiftLeft||keys.ShiftRight)?15:8;

  if(moving){
    const length=Math.hypot(forward,side);
    forward/=length;
    side/=length;

    const dx=(side*Math.cos(yaw)-forward*Math.sin(yaw))*speed*dt;
    const dz=(-side*Math.sin(yaw)-forward*Math.cos(yaw))*speed*dt;

    player.position.x+=dx;
    player.position.z+=dz;

    player.rotation.y=Math.atan2(dx,dz);
  }

  player.position.x=THREE.MathUtils.clamp(player.position.x,-112,112);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-112,112);

  // SIMPLE THIRD PERSON CAMERA
  const distance=9;
  const target=new THREE.Vector3(
    player.position.x+Math.sin(yaw)*distance,
    player.position.y+4+pitch*3,
    player.position.z+Math.cos(yaw)*distance
  );

  camera.position.lerp(target,1-Math.pow(.001,dt));
  camera.lookAt(
    player.position.x,
    player.position.y+1.5,
    player.position.z
  );

  // SNOW MOVEMENT
  const positions=snowGeo.attributes.position.array;
  for(let i=0;i<snowCount;i++){
    positions[i*3+1]-=dt*3;
    positions[i*3]+=Math.sin(clock.elapsedTime+i)*dt*.3;
    if(positions[i*3+1]<0){
      positions[i*3+1]=65;
    }
  }
  snowGeo.attributes.position.needsUpdate=true;

  // REGION
  document.querySelector("#region").textContent=
    getRegion(player.position.x,player.position.z);

  // CHEST GLOW
  chests.forEach((c,i)=>{
    if(!opened.has(i)){
      c.userData.glow.intensity=
        1.3+Math.sin(clock.elapsedTime*3+i)*.5;
    }
  });

  renderer.render(scene,camera);
}

// RESIZE
addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});

animate();

