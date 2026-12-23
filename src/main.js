import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { io } from "https://cdn.socket.io/4.8.1/socket.io.esm.min.js";

/* CHRISTMAS WINTER OPEN WORLD - OPTIMIZED MULTIPLAYER */
const SERVER = "https://christmas-winter-open-world.onrender.com";

document.body.style.margin = "0";
document.body.style.overflow = "hidden";
document.body.style.background = "#9bc9e8";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.FogExp2(0xb8d7eb, 0.0025);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 1200);
camera.position.set(0, 10, 40);

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xd8efff, 0x53647d, 2);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xffe8c5, 2.2);
sun.position.set(-100, 150, 80);
scene.add(sun);

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(12, 20, 16),
  new THREE.MeshBasicMaterial({ color: 0xe6f5ff })
);
moon.position.set(100, 100, -180);
scene.add(moon);

/* MATERIALS */
const mat = (color, roughness = 1, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const snowMat = mat(0xf1f7ff);
const snowBlue = mat(0xc9e3f7);
const darkBlue = mat(0x243d63);
const wood = mat(0x70452f);
const gold = mat(0xffc75e, 0.35, 0.4);
const stone = mat(0x8299ad);
const green1 = mat(0x174d4c);
const green2 = mat(0x276b68);

function addBox(parent, x, y, z, sx, sy, sz, material, rot = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
  m.position.set(x, y, z);
  m.rotation.y = rot;
  parent.add(m);
  return m;
}

function addSphere(parent, x, y, z, radius, material) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function addCone(parent, x, y, z, radius, height, material, segments = 8) {
  const m = new THREE.Mesh(
    new THREE.ConeGeometry(radius, height, segments),
    material
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/* TERRAIN */
function ground(x, z) {
  return Math.sin(x * 0.025) * 1.8 +
    Math.cos(z * 0.022) * 1.6 +
    Math.sin((x + z) * 0.018) * 1.2;
}

const terrainGeo = new THREE.PlaneGeometry(420, 420, 100, 100);
terrainGeo.rotateX(-Math.PI / 2);
const positions = terrainGeo.attributes.position;

for (let i = 0; i < positions.count; i++) {
  positions.setY(i, ground(positions.getX(i), positions.getZ(i)));
}
terrainGeo.computeVertexNormals();

const terrain = new THREE.Mesh(
  terrainGeo,
  new THREE.MeshStandardMaterial({ color: 0xdcebf5, roughness: 0.95 })
);
scene.add(terrain);

/* MOUNTAINS */
for (let i = 0; i < 30; i++) {
  const a = i / 30 * Math.PI * 2;
  const r = 190 + Math.random() * 25;
  const h = 35 + Math.random() * 65;
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r;
  addCone(scene, x, h / 2 - 5, z, h * 0.55, h, snowBlue, 7);
  addCone(scene, x, h * 0.78, z, h * 0.23, h * 0.45, snowMat, 7);
}

for (let i = 0; i < 14; i++) {
  const x = -115 + Math.random() * 230;
  const z = -135 + Math.random() * 270;
  const h = 35 + Math.random() * 40;
  const r = 15 + Math.random() * 17;
  const g = new THREE.Group();
  g.position.set(x, ground(x, z), z);
  scene.add(g);
  addCone(g, 0, h / 2, 0, r, h, darkBlue, 9);
  addCone(g, 0, h * 0.78, 0, r * 0.48, h * 0.48, snowMat, 9);
}

/* FOREST - INSTANCED MESH */
{
  const count = 260;
  const trunkGeo = new THREE.CylinderGeometry(0.35, 0.55, 4, 6);
  const crownGeo = new THREE.ConeGeometry(1, 1, 7);
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, wood, count);
  const crownA = new THREE.InstancedMesh(crownGeo, green1, count * 4);
  const crownB = new THREE.InstancedMesh(crownGeo, snowMat, count * 4);
  const dummy = new THREE.Object3D();
  let treeCount = 0;
  let layerCount = 0;

  for (let i = 0; i < count; i++) {
    const x = -150 + Math.random() * 300;
    const z = -150 + Math.random() * 300;
    if (Math.hypot(x, z) < 24) continue;

    const y = ground(x, z);
    const scale = 0.7 + Math.random() * 0.85;

    dummy.position.set(x, y + 2 * scale, z);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(treeCount, dummy.matrix);

    for (let j = 0; j < 4; j++) {
      dummy.position.set(x, y + (7 + j * 2.1) * scale, z);
      dummy.scale.set(
        (4.5 - j * 0.75) * scale,
        6.5 * scale,
        (4.5 - j * 0.75) * scale
      );
      dummy.updateMatrix();
      crownA.setMatrixAt(layerCount, dummy.matrix);

      dummy.position.set(x, y + (7.4 + j * 2.1) * scale, z);
      dummy.scale.set(
        (3.4 - j * 0.55) * scale,
        4.8 * scale,
        (3.4 - j * 0.55) * scale
      );
      dummy.updateMatrix();
      crownB.setMatrixAt(layerCount, dummy.matrix);
      layerCount++;
    }
    treeCount++;
  }

  trunkMesh.count = treeCount;
  crownA.count = layerCount;
  crownB.count = layerCount;
  scene.add(trunkMesh, crownA, crownB);
}

/* FROZEN LAKE */
const ice = new THREE.MeshStandardMaterial({
  color: 0x7ed7f5,
  roughness: 0.15,
  metalness: 0.35,
  transparent: true,
  opacity: 0.85
});

const lake = new THREE.Mesh(new THREE.CircleGeometry(27, 48), ice);
lake.rotation.x = -Math.PI / 2;
lake.scale.set(1.45, 0.9, 1);
lake.position.set(65, ground(65, 45) + 0.25, 45);
scene.add(lake);

const lakeRing = new THREE.Mesh(
  new THREE.TorusGeometry(30, 1.2, 8, 48), snowMat
);
lakeRing.rotation.x = Math.PI / 2;
lakeRing.scale.set(1.4, 0.9, 1);
lakeRing.position.copy(lake.position);
scene.add(lakeRing);

/* CRYSTALS - NO INDIVIDUAL LIGHTS */
{
  const crystalGeo = new THREE.OctahedronGeometry(1);
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x8cecff,
    emissive: 0x126b9b,
    emissiveIntensity: 1.5,
    metalness: 0.5,
    roughness: 0.2
  });
  const crystals = new THREE.InstancedMesh(crystalGeo, crystalMat, 35);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 35; i++) {
    const x = -115 + Math.random() * 45;
    const z = -85 + Math.random() * 170;
    const size = 1.5 + Math.random() * 3;
    dummy.position.set(x, ground(x, z) + size, z);
    dummy.scale.set(size, size * 2, size);
    dummy.rotation.y = Math.random() * Math.PI;
    dummy.updateMatrix();
    crystals.setMatrixAt(i, dummy.matrix);
  }
  scene.add(crystals);
}

/* HOUSES */
function house(x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, ground(x, z), z);
  g.scale.setScalar(scale);
  scene.add(g);

  addBox(g, 0, 4, 0, 12, 8, 10, wood);
  addBox(g, -3, 9, 0, 7, 1.2, 13, mat(0x422b29), -0.45);
  addBox(g, 3, 9, 0, 7, 1.2, 13, mat(0x422b29), 0.45);
  addBox(g, 0, 9.8, 0, 12, 0.7, 11, snowMat);
  addBox(g, 0, 2.2, 5.1, 2.3, 4.4, 0.35, mat(0x422b29));

  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xffd58b,
    emissive: 0xff9c33,
    emissiveIntensity: 1.1
  });
  for (const side of [-1, 1]) {
    addBox(g, side * 3.5, 5, 5.12, 2.2, 2.2, 0.25, windowMat);
  }
  addBox(g, 3.5, 12, -2, 1.6, 4, 1.6, stone);
}

house(-48, -45, 1.2);
house(-65, -55, 0.9);
house(-35, -67, 1);
house(-75, -30, 0.85);
house(-50, -80, 0.95);
house(-28, -50, 0.8);

/* GIANT CHRISTMAS TREE */
function christmasTree(x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, ground(x, z), z);
  g.scale.setScalar(scale);
  scene.add(g);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1.5, 8, 10), wood
  );
  trunk.position.y = 4;
  g.add(trunk);

  for (let i = 0; i < 5; i++) {
    addCone(g, 0, 7 + i * 4, 0, 12 - i * 1.9, 12, mat(0x087b62), 12);
  }

  const ornamentGeo = new THREE.SphereGeometry(0.42, 8, 8);
  const ornamentColors = [0xff4545, 0xffd45c, 0x55cfff, 0xffffff];
  for (let i = 0; i < 50; i++) {
    const y = 6 + Math.random() * 19;
    const radius = 10 * (1 - (y - 6) / 26);
    const a = Math.random() * Math.PI * 2;
    const ornament = new THREE.Mesh(
      ornamentGeo,
      new THREE.MeshBasicMaterial({ color: ornamentColors[i % 4] })
    );
    ornament.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
    g.add(ornament);
  }
  addCone(g, 0, 27, 0, 2.5, 5, gold, 8);
  const light = new THREE.PointLight(0xffc75e, 2, 45);
  light.position.y = 12;
  g.add(light);
}
christmasTree(0, -20, 1.8);

/* CASTLE */
function tower(x, z, height, radius = 5) {
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.2, height, 10),
    mat(0x8aa6c0)
  );
  base.position.set(x, ground(x, z) + height / 2, z);
  scene.add(base);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 1.5, height * 0.38, 10),
    mat(0x244b78)
  );
  roof.position.set(x, ground(x, z) + height + height * 0.19, z);
  scene.add(roof);
}

addBox(scene, 0, ground(0, -110) + 10, -110, 48, 20, 38, mat(0x718ca8));
addBox(scene, 0, ground(0, -110) + 21, -110, 52, 3, 42, snowMat);

for (const dx of [-25, 25]) {
  for (const dz of [-20, 20]) tower(dx, -110 + dz, 35, 6);
}
addBox(scene, 0, ground(0, -110) + 12, -90, 12, 24, 3, darkBlue);
addBox(scene, 0, ground(0, -110) + 22, -89, 14, 3, 5, gold);

/* PATHS */
function path(x1, z1, x2, z2, width) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const steps = Math.ceil(length / 5);

  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const x = x1 + dx * t;
    const z = z1 + dz * t;
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.25, 5.2),
      mat(0xc5d6e2)
    );
    p.position.set(x, ground(x, z) + 0.2, z);
    p.rotation.y = angle;
    scene.add(p);
  }
}
path(0, 20, 0, -110, 10);
path(-50, -55, 0, 20, 7);
path(0, 20, 65, 45, 7);

/* LANTERNS */
for (let i = 0; i < 20; i++) {
  const x = -45 + Math.random() * 90;
  const z = -100 + Math.random() * 130;
  if (Math.abs(x) < 15 && z > -15) continue;

  const y = ground(x, z);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.25, 5, 6), mat(0x422b29)
  );
  pole.position.set(x, y + 2.5, z);
  scene.add(pole);
  addBox(scene, x, y + 5.2, z, 1.5, 1.5, 1.5, gold);
}

/* AURORA */
const auroraGroup = new THREE.Group();
scene.add(auroraGroup);

for (let j = 0; j < 4; j++) {
  const points = [];
  for (let i = 0; i <= 70; i++) {
    const x = -200 + i * 5.7;
    const z = -160 + j * 22;
    const y = 100 + Math.sin(i * 0.09 + j) * 12 +
      Math.cos(i * 0.035 + j) * 7;
    points.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 100, 2.5 + j * 0.3, 6, false),
    new THREE.MeshBasicMaterial({
      color: 0x51f4cb,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending
    })
  );
  auroraGroup.add(mesh);
}

/* TREASURE CHESTS */
const chestPositions = [[-90, 20], [-85, -80], [85, -75], [100, 85], [0, -145]];
const chests = [];

for (const [x, z] of chestPositions) {
  const g = new THREE.Group();
  g.position.set(x, ground(x, z), z);
  scene.add(g);
  addBox(g, 0, 1, 0, 3.5, 2, 2.5, wood);
  addBox(g, 0, 2.1, 0, 3.7, 0.5, 2.7, gold);
  addBox(g, 0, 1.2, 1.3, 0.5, 1, 0.2, gold);
  chests.push({ group: g, x, z, opened: false });
}

/* PLAYER MODEL */
function createPlayer(color = 0x9c2438) {
  const g = new THREE.Group();
  const coat = mat(color);
  const pants = mat(0x243d63);
  const skin = mat(0xffd1ad);

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.85, 1.4, 5, 8), coat
  );
  body.position.y = 2.1;
  g.add(body);

  addSphere(g, 0, 3.8, 0, 0.72, skin);
  addCone(g, 0, 4.8, 0, 0.8, 1.5, mat(0xc82b38), 10);
  addSphere(g, 0, 5.55, 0, 0.25, snowMat);

  const leg1 = addBox(g, -0.4, 0.7, 0, 0.5, 1.2, 0.55, pants);
  const leg2 = addBox(g, 0.4, 0.7, 0, 0.5, 1.2, 0.55, pants);
  addBox(g, -0.4, 0.12, 0.25, 0.65, 0.3, 0.9, mat(0x292c39));
  addBox(g, 0.4, 0.12, 0.25, 0.65, 0.3, 0.9, mat(0x292c39));

  const arm1 = addBox(g, -1.05, 2.2, 0, 0.38, 1.4, 0.4, coat);
  const arm2 = addBox(g, 1.05, 2.2, 0, 0.38, 1.4, 0.4, coat);
  return { group: g, leg1, leg2, arm1, arm2 };
}

const local = createPlayer();
const player = local.group;
scene.add(player);
player.position.set(0, ground(0, 25), 25);

/* MULTIPLAYER */
const socket = io(SERVER, {
  transports: ["websocket", "polling"],
  reconnection: true
});
const remotePlayers = new Map();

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
  if (!id || id === socket.id || remotePlayers.has(id)) return;

  const model = createPlayer(0x2879c9);
  scene.add(model.group);
  model.group.add(makeNameTag(data.name || "玩家"));
  model.group.position.set(data.x || 0, data.y || 0, data.z || 0);

  remotePlayers.set(id, {
    model,
    target: new THREE.Vector3(data.x || 0, data.y || 0, data.z || 0),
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
  console.log("多人伺服器已連線", socket.id);
  const name = prompt("請輸入你的玩家名稱") || "冬日玩家";
  socket.emit("setName", name.slice(0, 16));
  showMessage("🌐 已連接多人世界！");
});

socket.on("connect_error", err => {
  console.log("多人連線錯誤：", err.message);
  showMessage("多人伺服器連線中，遊戲仍可遊玩");
});

/* FIX: SERVER SENDS ARRAY, NOT OBJECT */
socket.on("currentPlayers", players => {
  if (!players) return;
  if (Array.isArray(players)) {
    players.forEach(data => addRemote(data.id || data.playerId, data));
  } else {
    Object.entries(players).forEach(([id, data]) => {
      addRemote(data.id || data.playerId || id, data);
    });
  }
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
  remote.target.set(data.x || 0, data.y || 0, data.z || 0);
  remote.rotation = data.rotation || 0;
});

socket.on("playerNameChanged", data => {
  if (!data) return;
  const remote = remotePlayers.get(data.id || data.playerId);
  if (!remote) return;
  const oldTag = remote.model.group.children.find(o => o.isSprite);
  if (oldTag) {
    remote.model.group.remove(oldTag);
    if (oldTag.material.map) oldTag.material.map.dispose();
    oldTag.material.dispose();
  }
  remote.model.group.add(makeNameTag(data.name));
});

/* CONTROLS */
const keys = {};
addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

const controls = document.createElement("div");
controls.style.cssText = `
position:fixed;bottom:25px;left:20px;z-index:10;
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
  b.style.gridColumn = String(col);
  b.style.gridRow = String(row);
  controls.appendChild(b);

  b.addEventListener("pointerdown", e => {
    e.preventDefault();
    keys[key] = true;
    b.setPointerCapture(e.pointerId);
  });
  b.addEventListener("pointerup", () => keys[key] = false);
  b.addEventListener("pointercancel", () => keys[key] = false);
  b.addEventListener("lostpointercapture", () => keys[key] = false);
}

makeButton("↑", "w", 2, 1);
makeButton("←", "a", 1, 2);
makeButton("↓", "s", 2, 2);
makeButton("→", "d", 3, 2);

const runButton = document.createElement("button");
runButton.textContent = "奔跑";
runButton.style.cssText = `
position:fixed;bottom:40px;right:25px;z-index:10;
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
runButton.addEventListener("lostpointercapture", () => keys.shift = false);

/* UI */
const info = document.createElement("div");
info.style.cssText = `
position:fixed;top:18px;left:50%;transform:translateX(-50%);
z-index:10;color:white;font-family:Arial,sans-serif;
font-size:16px;text-align:center;text-shadow:0 2px 5px #14243b;
background:#102b4bcc;padding:10px 18px;border-radius:14px;
white-space:nowrap;
`;
info.textContent = "❄ CHRISTMAS WINTER WORLD - MULTIPLAYER ❄";
document.body.appendChild(info);

const message = document.createElement("div");
message.style.cssText = `
position:fixed;top:75px;left:50%;transform:translateX(-50%);
color:white;font-size:15px;font-family:Arial;
text-shadow:0 2px 5px black;z-index:10;
`;
document.body.appendChild(message);

let messageTimer = 0;
function showMessage(text) {
  message.textContent = text;
  messageTimer = 3;
}

/* SNOW - REDUCED PARTICLES */
const snowCount = 450;
const snowGeo = new THREE.BufferGeometry();
const snowPositions = new Float32Array(snowCount * 3);
const snowSpeeds = new Float32Array(snowCount);

for (let i = 0; i < snowCount; i++) {
  snowPositions[i * 3] = (Math.random() - 0.5) * 400;
  snowPositions[i * 3 + 1] = Math.random() * 150;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 400;
  snowSpeeds[i] = 0.15 + Math.random() * 0.45;
}

snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
const snow = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.1,
    transparent: true,
    opacity: 0.85
  })
);
scene.add(snow);

/* GAME LOOP */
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
    const direction = new THREE.Vector3(sideways, 0, -forward).normalize();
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
      running: !!keys.shift
    });
  }

  /* REMOTE PLAYERS */
  for (const remote of remotePlayers.values()) {
    remote.model.group.position.lerp(remote.target, 0.25);
    remote.model.group.rotation.y = remote.rotation;
  }

  /* CAMERA */
  const cameraOffset = new THREE.Vector3(0, 9, 17);
  cameraOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), player.rotation.y);
  camera.position.lerp(player.position.clone().add(cameraOffset), 0.08);
  const lookTarget = player.position.clone();
  lookTarget.y += 3;
  camera.lookAt(lookTarget);

  /* SNOWFALL */
  const sp = snow.geometry.attributes.position;
  for (let i = 0; i < snowCount; i++) {
    let y = sp.getY(i) - snowSpeeds[i] * 35 * delta;
    let x = sp.getX(i);
    let z = sp.getZ(i);

    if (y < 0) {
      y = 140;
      x = player.position.x + (Math.random() - 0.5) * 300;
      z = player.position.z + (Math.random() - 0.5) * 300;
    }
    sp.setXYZ(i, x, y, z);
  }
  sp.needsUpdate = true;

  auroraGroup.position.y = Math.sin(time * 0.2) * 2;

  for (const chest of chests) {
    if (!chest.opened) chest.group.rotation.y += delta * 0.15;
  }

  /* CHEST INTERACTION */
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
        showMessage("🎁 找到寶箱！目前找到 " + chestCount + " / " + chests.length);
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

addEventListener("keydown", e => {
  if (e.key.toLowerCase() === "e") keys.e = true;
});

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
});

animate();
showMessage("歡迎來到冬日聖誕世界！使用 WASD 或手機方向鍵移動。");
