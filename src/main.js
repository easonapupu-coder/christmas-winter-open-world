
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { io } from "https://cdn.socket.io/4.8.1/socket.io.esm.min.js";

/* CHRISTMAS WINTER OPEN WORLD - MOBILE OPTIMIZED */

const SERVER = "https://christmas-winter-open-world.onrender.com";

document.body.style.cssText =
  "margin:0;overflow:hidden;background:#9bc9e8;font-family:Arial,sans-serif;";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.Fog(0xb8d7eb, 100, 380);

const camera = new THREE.PerspectiveCamera(
  65, innerWidth / innerHeight, 0.1, 700
);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: "high-performance"
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8efff, 0x53647d, 2));

const sun = new THREE.DirectionalLight(0xffe8c5, 2.2);
sun.position.set(-80, 120, 60);
scene.add(sun);

const mat = (color, roughness = 1, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const snowMat = mat(0xf1f7ff);
const iceMat = mat(0x7ed7f5, 0.2, 0.25);
const woodMat = mat(0x70452f);
const darkMat = mat(0x243d63);
const greenMat = mat(0x176052);
const greenMat2 = mat(0x247b68);
const goldMat = mat(0xffc75e, 0.4, 0.3);
const stoneMat = mat(0x8299ad);

function addBox(parent, x, y, z, sx, sy, sz, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function addCone(parent, x, y, z, radius, height, material) {
  const mesh = new THREE.Mesh(
    new THREE.ConeGeometry(radius, height, 7),
    material
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function ground(x, z) {
  return Math.sin(x * 0.025) * 1.8 +
    Math.cos(z * 0.022) * 1.6 +
    Math.sin((x + z) * 0.018) * 1.2;
}

/* SNOW TERRAIN */
const terrain = new THREE.Mesh(
  new THREE.PlaneGeometry(420, 420),
  mat(0xdcebf5)
);
terrain.rotation.x = -Math.PI / 2;
terrain.position.y = -0.5;
scene.add(terrain);

/* DISTANT MOUNTAINS */
for (let i = 0; i < 28; i++) {
  const a = i / 28 * Math.PI * 2;
  const r = 185;
  const h = 35 + Math.random() * 45;
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r;
  addCone(scene, x, h / 2 - 3, z, h * 0.5, h, stoneMat);
  addCone(scene, x, h * 0.72, z, h * 0.22, h * 0.4, snowMat);
}

/* FOREST - INSTANCED MODELS */
const treeCount = 110;
const trunkGeo = new THREE.CylinderGeometry(0.35, 0.5, 4, 6);
const leafGeo1 = new THREE.ConeGeometry(4.5, 6.5, 7);
const leafGeo2 = new THREE.ConeGeometry(3.5, 5.5, 7);
const leafGeo3 = new THREE.ConeGeometry(2.4, 4.5, 7);

const trunks = new THREE.InstancedMesh(
  trunkGeo, woodMat, treeCount
);
const leaves1 = new THREE.InstancedMesh(
  leafGeo1, greenMat, treeCount
);
const leaves2 = new THREE.InstancedMesh(
  leafGeo2, greenMat2, treeCount
);
const leaves3 = new THREE.InstancedMesh(
  leafGeo3, greenMat, treeCount
);

const dummy = new THREE.Object3D();
let treeIndex = 0;

for (let i = 0; i < treeCount; i++) {
  const x = -155 + Math.random() * 310;
  const z = -155 + Math.random() * 310;

  if (Math.hypot(x, z) < 25) continue;

  const y = ground(x, z);
  const scale = 0.7 + Math.random() * 0.8;

  dummy.position.set(x, y + 2 * scale, z);
  dummy.scale.setScalar(scale);
  dummy.updateMatrix();
  trunks.setMatrixAt(treeIndex, dummy.matrix);

  dummy.position.set(x, y + 6 * scale, z);
  dummy.scale.setScalar(scale);
  dummy.updateMatrix();
  leaves1.setMatrixAt(treeIndex, dummy.matrix);

  dummy.position.set(x, y + 10 * scale, z);
  dummy.scale.setScalar(scale * 0.8);
  dummy.updateMatrix();
  leaves2.setMatrixAt(treeIndex, dummy.matrix);

  dummy.position.set(x, y + 13 * scale, z);
  dummy.scale.setScalar(scale * 0.65);
  dummy.updateMatrix();
  leaves3.setMatrixAt(treeIndex, dummy.matrix);

  treeIndex++;
}

for (const mesh of [trunks, leaves1, leaves2, leaves3]) {
  mesh.count = treeIndex;
  scene.add(mesh);
}

/* FROZEN LAKE */
const lake = new THREE.Mesh(
  new THREE.CircleGeometry(27, 40),
  iceMat
);
lake.rotation.x = -Math.PI / 2;
lake.scale.set(1.45, 0.9, 1);
lake.position.set(65, 0.1, 45);
scene.add(lake);

const lakeRing = new THREE.Mesh(
  new THREE.TorusGeometry(30, 1.2, 6, 48),
  snowMat
);
lakeRing.rotation.x = Math.PI / 2;
lakeRing.scale.set(1.4, 0.9, 1);
lakeRing.position.copy(lake.position);
scene.add(lakeRing);

/* CRYSTAL FIELD */
const crystalMat = new THREE.MeshStandardMaterial({
  color: 0x8cecff,
  emissive: 0x126b9b,
  emissiveIntensity: 0.8,
  metalness: 0.4,
  roughness: 0.25
});

for (let i = 0; i < 20; i++) {
  const x = -115 + Math.random() * 45;
  const z = -85 + Math.random() * 170;
  const size = 1.5 + Math.random() * 2.5;

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(size),
    crystalMat
  );
  crystal.position.set(x, ground(x, z) + size, z);
  crystal.scale.y = 2;
  scene.add(crystal);
}

/* CHRISTMAS HOUSES */
function house(x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, ground(x, z), z);
  g.scale.setScalar(scale);
  scene.add(g);

  addBox(g, 0, 4, 0, 12, 8, 10, woodMat);
  addBox(g, -3, 9, 0, 7, 1.2, 13, darkMat);
  addBox(g, 3, 9, 0, 7, 1.2, 13, darkMat);
  addBox(g, 0, 9.8, 0, 12, 0.7, 11, snowMat);
  addBox(g, 0, 2.2, 5.1, 2.3, 4.4, 0.35, darkMat);

  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xffd58b,
    emissive: 0xff9c33,
    emissiveIntensity: 0.7
  });

  for (const side of [-1, 1]) {
    addBox(g, side * 3.5, 5, 5.12, 2.2, 2.2, 0.25, windowMat);
  }

  addBox(g, 3.5, 12, -2, 1.6, 4, 1.6, stoneMat);
}

house(-48, -45, 1.2);
house(-65, -55, 0.9);
house(-35, -67, 1);
house(-75, -30, 0.85);
house(-50, -80, 0.95);
house(-28, -50, 0.8);

/* GIANT CHRISTMAS TREE */
const bigTree = new THREE.Group();
bigTree.position.set(0, ground(0, -20), -20);
bigTree.scale.setScalar(1.8);
scene.add(bigTree);

const treeTrunk = new THREE.Mesh(
  new THREE.CylinderGeometry(1, 1.5, 8, 8),
  woodMat
);
treeTrunk.position.y = 4;
bigTree.add(treeTrunk);

for (let i = 0; i < 5; i++) {
  addCone(
    bigTree, 0, 7 + i * 4, 0,
    12 - i * 1.9, 12, greenMat
  );
}

addCone(bigTree, 0, 27, 0, 2.5, 5, goldMat);

const ornamentMaterials = [
  new THREE.MeshBasicMaterial({ color: 0xff4545 }),
  new THREE.MeshBasicMaterial({ color: 0xffd45c }),
  new THREE.MeshBasicMaterial({ color: 0x55cfff }),
  new THREE.MeshBasicMaterial({ color: 0xffffff })
];

for (let i = 0; i < 30; i++) {
  const y = 6 + Math.random() * 19;
  const radius = 10 * (1 - (y - 6) / 26);
  const a = Math.random() * Math.PI * 2;

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 8, 6),
    ornamentMaterials[i % 4]
  );

  ball.position.set(
    Math.cos(a) * radius,
    y,
    Math.sin(a) * radius
  );
  bigTree.add(ball);
}

/* CASTLE */
function tower(x, z, height, radius = 5) {
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.2, height, 8),
    stoneMat
  );
  base.position.set(x, ground(x, z) + height / 2, z);
  scene.add(base);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 1.5, height * 0.38, 8),
    darkMat
  );
  roof.position.set(x, ground(x, z) + height + height * 0.19, z);
  scene.add(roof);
}

addBox(scene, 0, ground(0, -110) + 10, -110, 48, 20, 38, stoneMat);
addBox(scene, 0, ground(0, -110) + 21, -110, 52, 3, 42, snowMat);

for (const dx of [-25, 25]) {
  for (const dz of [-20, 20]) {
    tower(dx, -110 + dz, 35, 6);
  }
}

addBox(scene, 0, ground(0, -110) + 12, -90, 12, 24, 3, darkMat);
addBox(scene, 0, ground(0, -110) + 22, -89, 14, 3, 5, goldMat);

/* PATHS */
function path(x1, z1, x2, z2, width) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const count = Math.ceil(length / 7);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const x = x1 + dx * t;
    const z = z1 + dz * t;

    const p = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.25, 7),
      mat(0xc5d6e2)
    );
    p.position.set(x, ground(x, z) + 0.15, z);
    p.rotation.y = angle;
    scene.add(p);
  }
}

path(0, 20, 0, -110, 10);
path(-50, -55, 0, 20, 7);
path(0, 20, 65, 45, 7);

/* LANTERNS - NO INDIVIDUAL LIGHTS */
for (let i = 0; i < 20; i++) {
  const x = -45 + Math.random() * 90;
  const z = -100 + Math.random() * 130;

  if (Math.abs(x) < 15 && z > -15) continue;

  const y = ground(x, z);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.25, 5, 6),
    woodMat
  );
  pole.position.set(x, y + 2.5, z);
  scene.add(pole);

  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.5, 1.5),
    goldMat
  );
  lamp.position.set(x, y + 5.2, z);
  scene.add(lamp);
}

/* AURORA */
const auroraGroup = new THREE.Group();
scene.add(auroraGroup);

for (let j = 0; j < 3; j++) {
  const points = [];

  for (let i = 0; i <= 60; i++) {
    const x = -180 + i * 6;
    const z = -160 + j * 25;
    const y = 100 + Math.sin(i * 0.1 + j) * 10;

    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points);

  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 90, 2.2, 5, false),
    new THREE.MeshBasicMaterial({
      color: 0x51f4cb,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending
    })
  );

  auroraGroup.add(mesh);
}

/* TREASURE CHESTS */
const chestPositions = [
  [-90, 20], [-85, -80], [85, -75], [100, 85], [0, -145]
];

const chests = [];

for (const [x, z] of chestPositions) {
  const g = new THREE.Group();
  g.position.set(x, ground(x, z), z);
  scene.add(g);

  addBox(g, 0, 1, 0, 3.5, 2, 2.5, woodMat);
  addBox(g, 0, 2.1, 0, 3.7, 0.5, 2.7, goldMat);
  addBox(g, 0, 1.2, 1.3, 0.5, 1, 0.2, goldMat);

  chests.push({ group: g, x, z, opened: false });
}

/* PLAYER */
function createPlayer(color = 0x9c2438) {
  const g = new THREE.Group();
  const coat = mat(color);
  const pants = mat(0x243d63);
  const skin = mat(0xffd1ad);

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.85, 1.4, 3, 6),
    coat
  );
  body.position.y = 2.1;
  g.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 10, 8),
    skin
  );
  head.position.y = 3.8;
  g.add(head);

  addCone(g, 0, 4.8, 0, 0.8, 1.5, mat(0xc82b38));

  const leg1 = addBox(g, -0.4, 0.7, 0, 0.5, 1.2, 0.55, pants);
  const leg2 = addBox(g, 0.4, 0.7, 0, 0.5, 1.2, 0.55, pants);
  const arm1 = addBox(g, -1.05, 2.2, 0, 0.38, 1.4, 0.4, coat);
  const arm2 = addBox(g, 1.05, 2.2, 0, 0.38, 1.4, 0.4, coat);

  return { group: g, leg1, leg2, arm1, arm2 };
}

const local = createPlayer();
const player = local.group;
scene.add(player);
player.position.set(0, ground(0, 25), 25);

/* MULTIPLAYER */
const remotePlayers = new Map();
let socket = null;

function makeNameTag(name) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgba(10,30,60,0.8)";
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = "white";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText(String(name || "玩家").slice(0, 14), 128, 42);

  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true })
  );

  sprite.scale.set(5, 1.25, 1);
  sprite.position.y = 6.5;
  return sprite;
}

function addRemote(id, data = {}) {
  if (!id || id === socket?.id || remotePlayers.has(id)) return;

  const model = createPlayer(0x2879c9);
  scene.add(model.group);
  model.group.add(makeNameTag(data.name || "玩家"));

  model.group.position.set(
    Number(data.x) || 0,
    Number(data.y) || 0,
    Number(data.z) || 0
  );

  remotePlayers.set(id, {
    model,
    target: new THREE.Vector3(
      Number(data.x) || 0,
      Number(data.y) || 0,
      Number(data.z) || 0
    ),
    rotation: Number(data.rotation) || 0
  });
}

function removeRemote(id) {
  const remote = remotePlayers.get(id);
  if (!remote) return;

  scene.remove(remote.model.group);
  remotePlayers.delete(id);
}

try {
  socket = io(SERVER, {
    transports: ["websocket", "polling"],
    timeout: 10000
  });

  socket.on("connect", () => {
    console.log("多人伺服器已連線", socket.id);

    let name = "冬日玩家";
    try {
      name = prompt("請輸入你的玩家名稱") || name;
    } catch (e) {}

    socket.emit("setName", name.slice(0, 16));
    showMessage("🌐 已連接多人世界！");
  });

  socket.on("connect_error", err => {
    console.warn("多人連線錯誤：", err.message);
    showMessage("多人伺服器連線中，單人世界仍可遊玩");
  });

  socket.on("currentPlayers", players => {
    if (!players) return;

    const list = Array.isArray(players)
      ? players
      : Object.entries(players).map(([id, p]) => ({ ...p, id }));

    list.forEach(data => {
      if (data && data.id) addRemote(data.id, data);
    });
  });

  socket.on("playerJoined", data => {
    if (!data) return;
    addRemote(data.id || data.playerId, data);
    showMessage("🎄 有新玩家加入世界！");
  });

  socket.on("playerLeft", data => {
    removeRemote(typeof data === "string" ? data : data.id || data.playerId);
  });

  socket.on("playerMoved", data => {
    if (!data) return;

    const id = data.id || data.playerId;
    const remote = remotePlayers.get(id);
    if (!remote) return;

    remote.target.set(
      Number(data.x) || 0,
      Number(data.y) || 0,
      Number(data.z) || 0
    );
    remote.rotation = Number(data.rotation) || 0;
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
} catch (error) {
  console.warn("多人連線初始化失敗：", error);
}

/* CONTROLS */
const keys = {};

addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
});

addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

const controls = document.createElement("div");
controls.style.cssText = `
position:fixed;bottom:22px;left:18px;z-index:20;
display:grid;grid-template-columns:55px 55px 55px;
gap:6px;touch-action:none;
`;
document.body.appendChild(controls);

function makeButton(label, key, col, row) {
  const b = document.createElement("button");
  b.textContent = label;
  b.style.cssText = `
width:55px;height:55px;border:1px solid #ffffff88;
border-radius:14px;background:#152b4dcc;color:white;
font-size:23px;touch-action:none;
`;
  b.style.gridColumn = col;
  b.style.gridRow = row;
  controls.appendChild(b);

  b.addEventListener("pointerdown", e => {
    e.preventDefault();
    keys[key] = true;
    b.setPointerCapture(e.pointerId);
  });

  const release = () => keys[key] = false;
  b.addEventListener("pointerup", release);
  b.addEventListener("pointercancel", release);
  b.addEventListener("lostpointercapture", release);
}

makeButton("↑", "w", 2, 1);
makeButton("←", "a", 1, 2);
makeButton("↓", "s", 2, 2);
makeButton("→", "d", 3, 2);

const runButton = document.createElement("button");
runButton.textContent = "奔跑";
runButton.style.cssText = `
position:fixed;bottom:38px;right:25px;z-index:20;
width:75px;height:75px;border-radius:50%;
border:2px solid white;background:#a52d45dd;
color:white;font-size:17px;touch-action:none;
`;
document.body.appendChild(runButton);

runButton.addEventListener("pointerdown", e => {
  e.preventDefault();
  keys.shift = true;
});

runButton.addEventListener("pointerup", () => keys.shift = false);
runButton.addEventListener("pointercancel", () => keys.shift = false);

/* GAME UI */
const info = document.createElement("div");
info.style.cssText = `
position:fixed;top:15px;left:50%;transform:translateX(-50%);
z-index:20;color:white;font-size:15px;text-align:center;
text-shadow:0 2px 5px #14243b;background:#102b4ccc;
padding:10px 14px;border-radius:14px;white-space:nowrap;
`;
info.textContent = "❄ CHRISTMAS WINTER WORLD ❄";
document.body.appendChild(info);

const message = document.createElement("div");
message.style.cssText = `
position:fixed;top:68px;left:50%;transform:translateX(-50%);
color:white;font-size:14px;text-shadow:0 2px 5px black;
z-index:20;text-align:center;pointer-events:none;
`;
document.body.appendChild(message);

let messageTimer = 0;

function showMessage(text) {
  message.textContent = text;
  messageTimer = 3;
}

/* MOBILE CHEST BUTTON */
const chestButton = document.createElement("button");
chestButton.textContent = "開啟寶箱";
chestButton.style.cssText = `
position:fixed;right:25px;bottom:125px;z-index:20;
padding:13px 16px;border:1px solid white;border-radius:12px;
background:#d99c35;color:#182b40;font-size:15px;
`;
document.body.appendChild(chestButton);

chestButton.addEventListener("click", () => {
  keys.e = true;
});

/* SNOW - REDUCED PARTICLES */
const snowCount = 450;
const snowGeo = new THREE.BufferGeometry();
const snowPositions = new Float32Array(snowCount * 3);
const snowSpeeds = new Float32Array(snowCount);

for (let i = 0; i < snowCount; i++) {
  snowPositions[i * 3] = (Math.random() - 0.5) * 300;
  snowPositions[i * 3 + 1] = Math.random() * 120;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 300;
  snowSpeeds[i] = 0.15 + Math.random() * 0.4;
}

snowGeo.setAttribute(
  "position",
  new THREE.BufferAttribute(snowPositions, 3)
);

const snow = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.1,
    transparent: true,
    opacity: 0.8
  })
);
scene.add(snow);

/* CAMERA AND GAME LOOP */
camera.position.set(0, 10, 42);

const clock = new THREE.Clock();
let walkTime = 0;
let chestCount = 0;
let networkTimer = 0;

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  let forward = 0;
  let sideways = 0;

  if (keys.w || keys.arrowup) forward += 1;
  if (keys.s || keys.arrowdown) forward -= 1;
  if (keys.a || keys.arrowleft) sideways -= 1;
  if (keys.d || keys.arrowright) sideways += 1;

  const moving = forward !== 0 || sideways !== 0;
  const speed = keys.shift ? 19 : 10;

  if (moving) {
    const direction = new THREE.Vector3(
      sideways, 0, -forward
    ).normalize();

    player.rotation.y = Math.atan2(direction.x, direction.z);
    player.position.x += direction.x * speed * delta;
    player.position.z += direction.z * speed * delta;

    walkTime += delta * (keys.shift ? 14 : 9);

    local.leg1.rotation.x = Math.sin(walkTime) * 0.65;
    local.leg2.rotation.x = -Math.sin(walkTime) * 0.65;
    local.arm1.rotation.x = -Math.sin(walkTime) * 0.5;
    local.arm2.rotation.x = Math.sin(walkTime) * 0.5;
  } else {
    local.leg1.rotation.x *= 0.8;
    local.leg2.rotation.x *= 0.8;
    local.arm1.rotation.x *= 0.8;
    local.arm2.rotation.x *= 0.8;
  }

  player.position.x = THREE.MathUtils.clamp(player.position.x, -185, 185);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -185, 185);
  player.position.y = ground(player.position.x, player.position.z);

  /* SEND PLAYER POSITION */
  networkTimer += delta;

  if (socket && socket.connected && networkTimer >= 0.08) {
    networkTimer = 0;

    socket.emit("playerMove", {
      x: player.position.x,
      y: player.position.y,
      z: player.position.z,
      rotation: player.rotation.y,
      moving,
      running: !!keys.shift
    });
  }

  /* REMOTE PLAYERS */
  for (const remote of remotePlayers.values()) {
    remote.model.group.position.lerp(remote.target, 0.2);
    remote.model.group.rotation.y = remote.rotation;
  }

  /* THIRD PERSON CAMERA */
  const cameraOffset = new THREE.Vector3(0, 9, 17);
  cameraOffset.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    player.rotation.y
  );

  camera.position.lerp(
    player.position.clone().add(cameraOffset),
    0.09
  );

  const lookTarget = player.position.clone();
  lookTarget.y += 3;
  camera.lookAt(lookTarget);

  /* SNOW ANIMATION */
  const sp = snow.geometry.attributes.position;

  for (let i = 0; i < snowCount; i++) {
    let y = sp.getY(i) - snowSpeeds[i] * 30 * delta;
    let x = sp.getX(i);
    let z = sp.getZ(i);

    if (y < 0) {
      y = 120;
      x = player.position.x + (Math.random() - 0.5) * 250;
      z = player.position.z + (Math.random() - 0.5) * 250;
    }

    sp.setXYZ(i, x, y, z);
  }

  sp.needsUpdate = true;

  auroraGroup.position.y = Math.sin(time * 0.2) * 2;

  for (const chest of chests) {
    if (!chest.opened) chest.group.rotation.y += delta * 0.15;
  }

  /* OPEN TREASURE */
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
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
});

animate();
showMessage("歡迎來到冬日聖誕世界！使用方向鍵或 WASD 移動。");
