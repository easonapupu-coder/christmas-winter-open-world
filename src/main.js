
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { io } from "https://cdn.socket.io/4.8.1/socket.io.esm.min.js";

/* CHRISTMAS WINTER WORLD - MOBILE OPTIMIZED */

const SERVER = "https://christmas-winter-open-world.onrender.com";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.Fog(0xb8d7eb, 90, 250);

const camera = new THREE.PerspectiveCamera(
  65, innerWidth / innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: "high-performance"
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = false;

document.body.style.margin = "0";
document.body.style.overflow = "hidden";
document.body.appendChild(renderer.domElement);
renderer.domElement.style.display = "block";

/* LIGHTING */

scene.add(new THREE.HemisphereLight(0xdff3ff, 0x64758a, 2));

const sun = new THREE.DirectionalLight(0xffedcf, 1.7);
sun.position.set(-60, 100, 50);
scene.add(sun);

/* MATERIALS */

const material = color =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.9
  });

const snowMat = material(0xf2f7ff);
const iceMat = material(0x83d9f5);
const woodMat = material(0x75452e);
const roofMat = material(0x344b70);
const greenMat = material(0x17614c);
const greenMat2 = material(0x24765a);
const goldMat = material(0xffc75e);
const stoneMat = material(0x829bb2);
const redMat = material(0xa92e42);

/* HELPERS */

function addBox(parent, x, y, z, sx, sy, sz, mat, rotation = 0) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    mat
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotation;
  parent.add(mesh);
  return mesh;
}

function addCone(parent, x, y, z, radius, height, mat) {
  const mesh = new THREE.Mesh(
    new THREE.ConeGeometry(radius, height, 8),
    mat
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function addSphere(parent, x, y, z, radius, mat) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 10, 8),
    mat
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/* SMALL TERRAIN */

function ground(x, z) {
  return Math.sin(x * 0.025) * 0.8 +
         Math.cos(z * 0.025) * 0.7;
}

const terrainGeo = new THREE.PlaneGeometry(220, 220, 55, 55);
terrainGeo.rotateX(-Math.PI / 2);

const terrainPositions = terrainGeo.attributes.position;

for (let i = 0; i < terrainPositions.count; i++) {
  const x = terrainPositions.getX(i);
  const z = terrainPositions.getZ(i);
  terrainPositions.setY(i, ground(x, z));
}

terrainGeo.computeVertexNormals();

const terrain = new THREE.Mesh(
  terrainGeo,
  new THREE.MeshStandardMaterial({
    color: 0xe2edf7,
    roughness: 1
  })
);
scene.add(terrain);

/* MOUNTAINS */

for (let i = 0; i < 18; i++) {
  const angle = i / 18 * Math.PI * 2;
  const radius = 105 + Math.random() * 12;
  const height = 25 + Math.random() * 25;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  addCone(scene, x, height / 2 - 3, z, height * 0.55, height, stoneMat);
  addCone(scene, x, height * 0.75, z, height * 0.25, height * 0.4, snowMat);
}

/* INSTANCED FOREST */

const treeCount = 75;
const treeTrunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 3, 6);
const treeLeafGeo = new THREE.ConeGeometry(3.5, 6, 7);
const treeTopGeo = new THREE.ConeGeometry(2.2, 5, 7);

const trunks = new THREE.InstancedMesh(
  treeTrunkGeo, woodMat, treeCount
);
const leaves1 = new THREE.InstancedMesh(
  treeLeafGeo, greenMat, treeCount
);
const leaves2 = new THREE.InstancedMesh(
  treeLeafGeo, greenMat2, treeCount
);
const leaves3 = new THREE.InstancedMesh(
  treeTopGeo, snowMat, treeCount
);

const dummy = new THREE.Object3D();
let treeIndex = 0;

for (let i = 0; i < treeCount; i++) {
  const x = -95 + Math.random() * 190;
  const z = -95 + Math.random() * 190;

  if (Math.hypot(x, z) < 32) continue;
  if (x > 38 && z > 15 && z < 75) continue;

  const y = ground(x, z);
  const scale = 0.75 + Math.random() * 0.55;

  dummy.position.set(x, y + 1.5 * scale, z);
  dummy.scale.setScalar(scale);
  dummy.updateMatrix();
  trunks.setMatrixAt(treeIndex, dummy.matrix);

  dummy.position.set(x, y + 4.5 * scale, z);
  dummy.updateMatrix();
  leaves1.setMatrixAt(treeIndex, dummy.matrix);

  dummy.position.set(x, y + 7.5 * scale, z);
  dummy.scale.setScalar(scale * 0.78);
  dummy.updateMatrix();
  leaves2.setMatrixAt(treeIndex, dummy.matrix);

  dummy.position.set(x, y + 10 * scale, z);
  dummy.scale.setScalar(scale * 0.58);
  dummy.updateMatrix();
  leaves3.setMatrixAt(treeIndex, dummy.matrix);

  dummy.scale.setScalar(1);
  treeIndex++;
}

for (const mesh of [trunks, leaves1, leaves2, leaves3]) {
  mesh.count = treeIndex;
  scene.add(mesh);
}

/* FROZEN LAKE */

const lake = new THREE.Mesh(
  new THREE.CircleGeometry(17, 32),
  iceMat
);
lake.rotation.x = -Math.PI / 2;
lake.scale.set(1.5, 1, 0.9);
lake.position.set(58, ground(58, 35) + 0.2, 35);
scene.add(lake);

/* HOUSES */

function house(x, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, ground(x, z), z);
  group.scale.setScalar(scale);
  scene.add(group);

  addBox(group, 0, 3.5, 0, 9, 7, 8, woodMat);
  addBox(group, -2.3, 7.5, 0, 5, 1, 10, roofMat, -0.45);
  addBox(group, 2.3, 7.5, 0, 5, 1, 10, roofMat, 0.45);
  addBox(group, 0, 8, 0, 9, 0.5, 8, snowMat);
  addBox(group, 0, 2, 4.1, 1.8, 4, 0.3, roofMat);

  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xffd28a,
    emissive: 0xffa23c,
    emissiveIntensity: 0.7
  });

  addBox(group, -2.7, 4.5, 4.1, 1.5, 1.5, 0.2, windowMat);
  addBox(group, 2.7, 4.5, 4.1, 1.5, 1.5, 0.2, windowMat);
}

house(-38, -40, 1.1);
house(-55, -48, 0.85);
house(-28, -57, 0.9);
house(-48, -68, 0.9);
house(45, 60, 0.9);

/* CHRISTMAS TREE */

const bigTree = new THREE.Group();
bigTree.position.set(0, ground(0, -17), -17);
scene.add(bigTree);

addBox(bigTree, 0, 3, 0, 2, 6, 2, woodMat);

for (let i = 0; i < 4; i++) {
  addCone(
    bigTree,
    0,
    5 + i * 3.5,
    0,
    9 - i * 1.8,
    9,
    greenMat
  );
}

addCone(bigTree, 0, 20, 0, 1.5, 3, goldMat);

for (let i = 0; i < 22; i++) {
  const angle = Math.random() * Math.PI * 2;
  const y = 5 + Math.random() * 13;
  const radius = 7 * (1 - (y - 5) / 20);

  addSphere(
    bigTree,
    Math.cos(angle) * radius,
    y,
    Math.sin(angle) * radius,
    0.35,
    i % 2 ? goldMat : redMat
  );
}

/* SMALL CASTLE */

function castleTower(x, z) {
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(3.5, 4.5, 20, 8),
    stoneMat
  );
  base.position.set(x, ground(x, z) + 10, z);
  scene.add(base);

  addCone(
    scene, x, ground(x, z) + 23, z, 5, 8, roofMat
  );
}

addBox(scene, 0, ground(0, -88) + 8, -88, 35, 16, 28, stoneMat);
addBox(scene, 0, ground(0, -88) + 16.5, -88, 38, 1, 30, snowMat);

for (const x of [-19, 19]) {
  for (const z of [-103, -73]) {
    castleTower(x, z);
  }
}

addBox(scene, 0, ground(0, -68) + 6, -68, 10, 12, 3, roofMat);

/* PATHS */

function path(x1, z1, x2, z2, width) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const steps = Math.ceil(length / 7);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x1 + dx * t;
    const z = z1 + dz * t;

    const p = addBox(
      scene, x, ground(x, z) + 0.15, z,
      width, 0.2, 7, snowMat, angle
    );
  }
}

path(0, 20, 0, -88, 8);
path(-38, -40, 0, 20, 6);
path(0, 20, 58, 35, 6);

/* LANTERNS */

for (let i = 0; i < 12; i++) {
  const x = -35 + Math.random() * 70;
  const z = -75 + Math.random() * 95;
  const y = ground(x, z);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.2, 3.5, 6),
    woodMat
  );
  pole.position.set(x, y + 1.75, z);
  scene.add(pole);

  addBox(scene, x, y + 3.7, z, 0.9, 0.9, 0.9, goldMat);
}

/* TREASURE CHESTS */

const chests = [];
const chestPositions = [
  [-78, 20],
  [-72, -78],
  [75, -55],
  [88, 72],
  [0, -100]
];

for (const [x, z] of chestPositions) {
  const group = new THREE.Group();
  group.position.set(x, ground(x, z), z);
  scene.add(group);

  addBox(group, 0, 0.9, 0, 2.8, 1.8, 2, woodMat);
  addBox(group, 0, 1.9, 0, 3, 0.4, 2.2, goldMat);
  addBox(group, 0, 1, 1.05, 0.45, 0.8, 0.2, goldMat);

  chests.push({
    group, x, z, opened: false
  });
}

/* PLAYER */

function createPlayer(color = 0xa92e42) {
  const group = new THREE.Group();
  const coat = material(color);
  const pants = material(0x293c60);
  const skin = material(0xffd0ac);

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.7, 1.2, 4, 8),
    coat
  );
  body.position.y = 2;
  group.add(body);

  addSphere(group, 0, 3.6, 0, 0.65, skin);
  addCone(group, 0, 4.5, 0, 0.7, 1.2, redMat);

  const leg1 = addBox(group, -0.35, 0.65, 0, 0.4, 1.1, 0.45, pants);
  const leg2 = addBox(group, 0.35, 0.65, 0, 0.4, 1.1, 0.45, pants);
  const arm1 = addBox(group, -0.9, 2, 0, 0.35, 1.2, 0.35, coat);
  const arm2 = addBox(group, 0.9, 2, 0, 0.35, 1.2, 0.35, coat);

  return { group, leg1, leg2, arm1, arm2 };
}

const local = createPlayer();
const player = local.group;
scene.add(player);
player.position.set(0, ground(0, 25), 25);

/* MULTIPLAYER */

const socket = io(SERVER, {
  transports: ["websocket", "polling"]
});

const remotePlayers = new Map();

function makeNameTag(name) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgba(10,25,45,0.8)";
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = "white";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText(String(name || "玩家").slice(0, 14), 128, 42);

  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true
    })
  );

  sprite.scale.set(4.5, 1.1, 1);
  sprite.position.y = 5.7;
  return sprite;
}

function addRemote(id, data = {}) {
  if (!id || id === socket.id || remotePlayers.has(id)) return;

  const model = createPlayer(0x2879c9);
  model.group.add(makeNameTag(data.name));
  scene.add(model.group);

  const target = new THREE.Vector3(
    data.x || 0,
    data.y || 0,
    data.z || 0
  );

  model.group.position.copy(target);

  remotePlayers.set(id, {
    model,
    target,
    rotation: data.rotation || 0
  });
}

function removeRemote(id) {
  const remote = remotePlayers.get(id);
  if (!remote) return;

  scene.remove(remote.model.group);
  remotePlayers.delete(id);
}

socket.on("connect", () => {
  const name = prompt("請輸入你的玩家名稱") || "冬日玩家";
  socket.emit("setName", name.slice(0, 16));
  showMessage("🌐 已連接多人世界！");
});

socket.on("connect_error", error => {
  console.log("多人連線錯誤：", error.message);
});

socket.on("currentPlayers", players => {
  if (Array.isArray(players)) {
    players.forEach(data => addRemote(data.id, data));
  } else if (players) {
    Object.entries(players).forEach(([id, data]) => addRemote(id, data));
  }
});

socket.on("playerJoined", data => {
  if (!data) return;
  addRemote(data.id || data.playerId, data);
  showMessage("🎄 有新玩家加入！");
});

socket.on("playerLeft", data => {
  removeRemote(typeof data === "string" ? data : data.id || data.playerId);
});

socket.on("playerMoved", data => {
  if (!data) return;

  const remote = remotePlayers.get(data.id || data.playerId);
  if (!remote) return;

  remote.target.set(data.x || 0, data.y || 0, data.z || 0);
  remote.rotation = data.rotation || 0;
});

socket.on("playerNameChanged", data => {
  if (!data) return;

  const remote = remotePlayers.get(data.id || data.playerId);
  if (!remote) return;

  const oldTag = remote.model.group.children.find(o => o.isSprite);
  if (oldTag) {
    oldTag.material.map?.dispose();
    oldTag.material.dispose();
    remote.model.group.remove(oldTag);
  }

  remote.model.group.add(makeNameTag(data.name));
});

/* CAMERA AND MOUSE */

let cameraYaw = 0;
let cameraPitch = 0.22;
const cameraDistance = 13;
let dragging = false;
let lastMouseX = 0;
let lastMouseY = 0;

renderer.domElement.addEventListener("click", () => {
  if (document.pointerLockElement !== renderer.domElement) {
    renderer.domElement.requestPointerLock?.();
  }
});

document.addEventListener("mousemove", event => {
  if (document.pointerLockElement === renderer.domElement) {
    cameraYaw -= event.movementX * 0.0025;
    cameraPitch -= event.movementY * 0.002;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch, -0.15, 0.85);
  } else if (dragging) {
    cameraYaw -= (event.clientX - lastMouseX) * 0.006;
    cameraPitch -= (event.clientY - lastMouseY) * 0.004;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch, -0.15, 0.85);
    lastMouseX = event.clientX;
    lastMouseY = event.clientY;
  }
});

renderer.domElement.addEventListener("contextmenu", e => e.preventDefault());

renderer.domElement.addEventListener("mousedown", event => {
  if (event.button === 2) {
    dragging = true;
    lastMouseX = event.clientX;
    lastMouseY = event.clientY;
  }
});

addEventListener("mouseup", () => dragging = false);

/* KEYBOARD */

const keys = {};

addEventListener("keydown", event => {
  keys[event.key.toLowerCase()] = true;
  if (event.key.toLowerCase() === "e") keys.e = true;
});

addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

/* MOBILE CONTROLS */

const controls = document.createElement("div");
controls.style.cssText = `
position:fixed;
left:16px;
bottom:20px;
z-index:20;
display:grid;
grid-template-columns:52px 52px 52px;
gap:5px;
touch-action:none;
`;
document.body.appendChild(controls);

function makeButton(label, key, col, row) {
  const button = document.createElement("button");
  button.textContent = label;
  button.style.cssText = `
width:52px;
height:52px;
border:1px solid #ffffff99;
border-radius:13px;
background:#172e50cc;
color:white;
font-size:22px;
touch-action:none;
`;
  button.style.gridColumn = col;
  button.style.gridRow = row;
  controls.appendChild(button);

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys[key] = true;
    button.setPointerCapture(event.pointerId);
  });

  const release = () => keys[key] = false;
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
}

makeButton("↑", "w", 2, 1);
makeButton("←", "a", 1, 2);
makeButton("↓", "s", 2, 2);
makeButton("→", "d", 3, 2);

const runButton = document.createElement("button");
runButton.textContent = "奔跑";
runButton.style.cssText = `
position:fixed;
right:22px;
bottom:32px;
width:70px;
height:70px;
border-radius:50%;
border:2px solid white;
background:#a52d45dd;
color:white;
font-size:17px;
z-index:20;
touch-action:none;
`;
document.body.appendChild(runButton);

runButton.addEventListener("pointerdown", event => {
  event.preventDefault();
  keys.shift = true;
});

runButton.addEventListener("pointerup", () => keys.shift = false);
runButton.addEventListener("pointercancel", () => keys.shift = false);
runButton.addEventListener("lostpointercapture", () => keys.shift = false);

/* STATUS UI */

const info = document.createElement("div");
info.style.cssText = `
position:fixed;
top:14px;
left:50%;
transform:translateX(-50%);
z-index:20;
color:white;
font: bold 14px Arial;
text-align:center;
text-shadow:0 2px 5px #14243b;
background:#102b4bcc;
padding:9px 14px;
border-radius:12px;
white-space:nowrap;
`;
info.textContent = "❄ CHRISTMAS WINTER WORLD ❄";
document.body.appendChild(info);

const message = document.createElement("div");
message.style.cssText = `
position:fixed;
top:62px;
left:50%;
transform:translateX(-50%);
z-index:20;
color:white;
font:15px Arial;
text-shadow:0 2px 5px black;
text-align:center;
`;
document.body.appendChild(message);

let messageTimer = 0;

function showMessage(text) {
  message.textContent = text;
  messageTimer = 3;
}

/* SNOW - REDUCED */

const snowCount = 450;
const snowGeo = new THREE.BufferGeometry();
const snowPositions = new Float32Array(snowCount * 3);
const snowSpeeds = [];

for (let i = 0; i < snowCount; i++) {
  snowPositions[i * 3] = (Math.random() - 0.5) * 220;
  snowPositions[i * 3 + 1] = Math.random() * 90;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 220;
  snowSpeeds.push(0.3 + Math.random() * 0.5);
}

snowGeo.setAttribute(
  "position",
  new THREE.BufferAttribute(snowPositions, 3)
);

const snow = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.1
  })
);
scene.add(snow);

/* GAME LOOP */

const clock = new THREE.Clock();
let walkTime = 0;
let chestCount = 0;
let networkTimer = 0;
let playerTargetRotation = Math.PI;

camera.position.set(0, 10, 40);

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);
  const time = clock.elapsedTime;

  let forward = 0;
  let sideways = 0;

  if (keys.w || keys.arrowup) forward += 1;
  if (keys.s || keys.arrowdown) forward -= 1;
  if (keys.a || keys.arrowleft) sideways -= 1;
  if (keys.d || keys.arrowright) sideways += 1;

  const moving = forward !== 0 || sideways !== 0;
  const running = !!keys.shift;
  const speed = running ? 15 : 8;

  if (moving) {
    const length = Math.hypot(forward, sideways);
    forward /= length;
    sideways /= length;

    /* CAMERA-RELATIVE MOVEMENT */

    const moveX =
      -Math.sin(cameraYaw) * forward +
       Math.cos(cameraYaw) * sideways;

    const moveZ =
      -Math.cos(cameraYaw) * forward -
       Math.sin(cameraYaw) * sideways;

    player.position.x += moveX * speed * delta;
    player.position.z += moveZ * speed * delta;

    playerTargetRotation = Math.atan2(moveX, moveZ);

    walkTime += delta * (running ? 15 : 10);
    local.leg1.rotation.x = Math.sin(walkTime) * 0.65;
    local.leg2.rotation.x = -Math.sin(walkTime) * 0.65;
    local.arm1.rotation.x = -Math.sin(walkTime) * 0.45;
    local.arm2.rotation.x = Math.sin(walkTime) * 0.45;
  } else {
    local.leg1.rotation.x *= 0.8;
    local.leg2.rotation.x *= 0.8;
    local.arm1.rotation.x *= 0.8;
    local.arm2.rotation.x *= 0.8;
  }

  player.rotation.y = THREE.MathUtils.lerp(
    player.rotation.y,
    playerTargetRotation,
    Math.min(1, delta * 9)
  );

  player.position.x = THREE.MathUtils.clamp(player.position.x, -100, 100);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -100, 100);
  player.position.y = ground(player.position.x, player.position.z);

  /* SEND POSITION */

  networkTimer += delta;

  if (socket.connected && networkTimer >= 0.05) {
    networkTimer = 0;

    socket.emit("playerMove", {
      x: player.position.x,
      y: player.position.y,
      z: player.position.z,
      rotation: player.rotation.y,
      moving,
      running
    });
  }

  /* REMOTE PLAYERS */

  for (const remote of remotePlayers.values()) {
    remote.model.group.position.lerp(remote.target, 0.2);
    remote.model.group.rotation.y = remote.rotation;
  }

  /* THIRD PERSON CAMERA */

  const horizontalDistance =
    cameraDistance * Math.cos(cameraPitch);

  const cameraTarget = new THREE.Vector3(
    player.position.x + Math.sin(cameraYaw) * horizontalDistance,
    player.position.y + 4 + Math.sin(cameraPitch) * cameraDistance,
    player.position.z + Math.cos(cameraYaw) * horizontalDistance
  );

  camera.position.lerp(cameraTarget, Math.min(1, delta * 7));

  const lookTarget = player.position.clone();
  lookTarget.y += 2.8;
  camera.lookAt(lookTarget);

  /* SNOW */

  const snowAttribute = snow.geometry.attributes.position;

  for (let i = 0; i < snowCount; i++) {
    let y = snowAttribute.getY(i) - snowSpeeds[i] * 20 * delta;
    let x = snowAttribute.getX(i);
    let z = snowAttribute.getZ(i);

    if (y < 0) {
      y = 90;
      x = player.position.x + (Math.random() - 0.5) * 180;
      z = player.position.z + (Math.random() - 0.5) * 180;
    }

    snowAttribute.setXYZ(i, x, y, z);
  }

  snowAttribute.needsUpdate = true;

  /* CHESTS */

  for (const chest of chests) {
    if (!chest.opened) {
      chest.group.rotation.y += delta * 0.2;
    }
  }

  if (keys.e) {
    keys.e = false;

    for (const chest of chests) {
      if (chest.opened) continue;

      const distance = Math.hypot(
        player.position.x - chest.x,
        player.position.z - chest.z
      );

      if (distance < 8) {
        chest.opened = true;
        chest.group.visible = false;
        chestCount++;
        showMessage(
          "🎁 找到寶箱！目前找到 " +
          chestCount + " / " + chests.length
        );
        break;
      }
    }
  }

  if (messageTimer > 0) {
    messageTimer -= delta;
    if (messageTimer <= 0) message.textContent = "";
  }

  renderer.render(scene, camera);
}

/* RESIZE */

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
});

/* START */

animate();
showMessage("歡迎來到冬日聖誕世界！點擊畫面後用滑鼠控制鏡頭。");
