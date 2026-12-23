
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { io } from "https://cdn.socket.io/4.8.1/socket.io.esm.min.js";
/* CHRISTMAS WINTER OPEN WORLD 4.0 */

const scene = new THREE.Scene();
// ===== MULTIPLAYER =====
const MULTIPLAYER_SERVER = "https://christmas-winter-open-world.onrender.com";

const socket = io(MULTIPLAYER_SERVER, {
  transports: ["websocket", "polling"]
});

const remotePlayers = new Map();

socket.on("connect", () => {
  console.log("多人伺服器已連線", socket.id);
});

socket.on("connect_error", (error) => {
  console.error("多人連線失敗", error.message);
});
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.FogExp2(0xb8d7eb, 0.0021);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 1200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.style.margin = "0";
document.body.style.overflow = "hidden";
document.body.appendChild(renderer.domElement);

/* LIGHTING */

scene.add(new THREE.HemisphereLight(0xd8efff, 0x53647d, 2));

const sun = new THREE.DirectionalLight(0xffe8c5, 2.8);
sun.position.set(-100, 150, 80);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -180;
sun.shadow.camera.right = 180;
sun.shadow.camera.top = 180;
sun.shadow.camera.bottom = -180;
scene.add(sun);

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(12, 32, 32),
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
const darkWood = mat(0x422b29);
const gold = mat(0xffc75e, 0.35, 0.55);
const stone = mat(0x8299ad);
const ice = new THREE.MeshStandardMaterial({
  color: 0x7ed7f5,
  roughness: 0.15,
  metalness: 0.35,
  transparent: true,
  opacity: 0.85
});

function box(parent, x, y, z, sx, sy, sz, material, rot = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
  m.position.set(x, y, z);
  m.rotation.y = rot;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function sphere(parent, x, y, z, radius, material) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 16, 12),
    material
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

function cone(parent, x, y, z, radius, height, material, segments = 8) {
  const m = new THREE.Mesh(
    new THREE.ConeGeometry(radius, height, segments),
    material
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/* TERRAIN */

function terrainHeight(x, z) {
  return (
    Math.sin(x * 0.025) * 1.8 +
    Math.cos(z * 0.022) * 1.6 +
    Math.sin((x + z) * 0.018) * 1.2
  );
}

const terrainGeo = new THREE.PlaneGeometry(420, 420, 180, 180);
terrainGeo.rotateX(-Math.PI / 2);

const positions = terrainGeo.attributes.position;
for (let i = 0; i < positions.count; i++) {
  const x = positions.getX(i);
  const z = positions.getZ(i);
  positions.setY(i, terrainHeight(x, z));
}
terrainGeo.computeVertexNormals();

const terrain = new THREE.Mesh(
  terrainGeo,
  new THREE.MeshStandardMaterial({
    color: 0xdcebf5,
    roughness: 0.95,
    vertexColors: false
  })
);
terrain.receiveShadow = true;
scene.add(terrain);

function ground(x, z) {
  return terrainHeight(x, z);
}

/* DISTANT MOUNTAINS */

for (let i = 0; i < 42; i++) {
  const angle = i / 42 * Math.PI * 2;
  const radius = 190 + Math.random() * 25;
  const height = 35 + Math.random() * 65;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  cone(scene, x, height / 2 - 5, z, height * 0.55, height,
    i % 2 ? snowBlue : snowMat, 7);

  cone(scene, x, height * 0.78, z, height * 0.23,
    height * 0.45, snowMat, 7);
}

/* MOUNTAIN RANGE */

function mountain(x, z, radius, height) {
  const group = new THREE.Group();
  group.position.set(x, ground(x, z), z);
  scene.add(group);

  cone(group, 0, height / 2, 0, radius, height, darkBlue, 9);
  cone(group, 0, height * 0.78, 0, radius * 0.48,
    height * 0.48, snowMat, 9);

  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    cone(group,
      Math.cos(a) * radius * 0.45,
      height * 0.32,
      Math.sin(a) * radius * 0.45,
      radius * 0.28,
      height * 0.65,
      snowBlue,
      7
    );
  }
}

for (let i = 0; i < 18; i++) {
  mountain(
    -115 + Math.random() * 230,
    -135 + Math.random() * 270,
    15 + Math.random() * 17,
    35 + Math.random() * 40
  );
}

/* PINE FOREST */

function pine(x, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, ground(x, z), z);
  group.scale.setScalar(scale);
  scene.add(group);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.55, 4, 7),
    wood
  );
  trunk.position.y = 2;
  trunk.castShadow = true;
  group.add(trunk);

  for (let i = 0; i < 4; i++) {
    cone(
      group,
      0,
      4 + i * 2.1,
      0,
      4.5 - i * 0.75,
      6.5,
      i % 2 ? mat(0x276b68) : mat(0x174d4c),
      9
    );

    cone(
      group,
      0,
      5 + i * 2.1,
      0,
      3.4 - i * 0.55,
      4.8,
      snowMat,
      9
    );
  }

  sphere(group, 0, 13, 0, 0.65, gold);
}

for (let i = 0; i < 300; i++) {
  let x, z;

  if (i < 100) {
    x = -95 + Math.random() * 55;
    z = -90 + Math.random() * 180;
  } else if (i < 200) {
    x = 40 + Math.random() * 95;
    z = -110 + Math.random() * 190;
  } else {
    x = -150 + Math.random() * 300;
    z = -150 + Math.random() * 300;
  }

  if (Math.hypot(x, z) < 24) continue;
  if (Math.abs(x) < 28 && Math.abs(z) < 28) continue;

  pine(x, z, 0.7 + Math.random() * 0.85);
}

/* FROZEN LAKE */

const lake = new THREE.Mesh(
  new THREE.CircleGeometry(27, 80),
  ice
);
lake.rotation.x = -Math.PI / 2;
lake.scale.set(1.45, 0.9, 1);
lake.position.set(65, ground(65, 45) + 0.25, 45);
lake.receiveShadow = true;
scene.add(lake);

const lakeRing = new THREE.Mesh(
  new THREE.TorusGeometry(30, 1.2, 12, 80),
  snowMat
);
lakeRing.rotation.x = Math.PI / 2;
lakeRing.scale.set(1.4, 0.9, 1);
lakeRing.position.copy(lake.position);
scene.add(lakeRing);

/* CRYSTALS */

function crystal(x, z, size) {
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x8cecff,
    emissive: 0x126b9b,
    emissiveIntensity: 1.5,
    metalness: 0.5,
    roughness: 0.2
  });

  const c = new THREE.Mesh(
    new THREE.OctahedronGeometry(size, 0),
    crystalMat
  );
  c.position.set(x, ground(x, z) + size, z);
  c.scale.y = 2;
  c.castShadow = true;
  scene.add(c);

  const light = new THREE.PointLight(0x53cfff, 1.5, 15);
  light.position.copy(c.position);
  scene.add(light);
}

for (let i = 0; i < 35; i++) {
  crystal(
    -115 + Math.random() * 45,
    -85 + Math.random() * 170,
    1.5 + Math.random() * 3
  );
}

/* CHRISTMAS HOUSES */

function house(x, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, ground(x, z), z);
  group.scale.setScalar(scale);
  scene.add(group);

  box(group, 0, 4, 0, 12, 8, 10, wood);

  // Snow-covered roof
  const roof1 = box(group, -3, 9, 0, 7, 1.2, 13, darkWood, -0.45);
  roof1.position.y = 9;
  const roof2 = box(group, 3, 9, 0, 7, 1.2, 13, darkWood, 0.45);
  roof2.position.y = 9;

  box(group, 0, 9.8, 0, 12, 0.7, 11, snowMat);

  // Door
  box(group, 0, 2.2, 5.1, 2.3, 4.4, 0.35, darkWood);

  // Windows
  for (const side of [-1, 1]) {
    const windowMat = new THREE.MeshStandardMaterial({
      color: 0xffd58b,
      emissive: 0xff9c33,
      emissiveIntensity: 1.1
    });
    box(group, side * 3.5, 5, 5.12, 2.2, 2.2, 0.25, windowMat);
  }

  // Chimney
  box(group, 3.5, 12, -2, 1.6, 4, 1.6, stone);

  // Lights
  for (let i = 0; i < 5; i++) {
    const colors = [0xff4f55, 0x44eaff, 0xffd45e, 0x8cff9a];
    sphere(group, -5 + i * 2.5, 10.7, 5.2, 0.32,
      new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }));
  }
}

house(-48, -45, 1.2);
house(-65, -55, 0.9);
house(-35, -67, 1);
house(-75, -30, 0.85);
house(-50, -80, 0.95);
house(-28, -50, 0.8);

/* LARGE CHRISTMAS TREE */

function christmasTree(x, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, ground(x, z), z);
  group.scale.setScalar(scale);
  scene.add(group);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1.5, 8, 10),
    wood
  );
  trunk.position.y = 4;
  group.add(trunk);

  for (let i = 0; i < 5; i++) {
    cone(group, 0, 7 + i * 4, 0,
      12 - i * 1.9, 12, mat(0x087b62), 12);
  }

  cone(group, 0, 27, 0, 2.5, 5, gold, 8);

  for (let i = 0; i < 50; i++) {
    const y = 6 + Math.random() * 19;
    const radius = 10 * (1 - (y - 6) / 26);
    const a = Math.random() * Math.PI * 2;
    sphere(
      group,
      Math.cos(a) * radius,
      y,
      Math.sin(a) * radius,
      0.42,
      new THREE.MeshBasicMaterial({
        color: [0xff4545, 0xffd45c, 0x55cfff, 0xffffff][i % 4]
      })
    );
  }

  const light = new THREE.PointLight(0xffc75e, 3, 55);
  light.position.y = 12;
  group.add(light);
}

christmasTree(0, -20, 1.8);

/* GRAND CASTLE */

function tower(x, z, height, radius = 5) {
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.2, height, 12),
    mat(0x8aa6c0)
  );
  base.position.set(x, ground(x, z) + height / 2, z);
  base.castShadow = true;
  scene.add(base);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 1.5, height * 0.38, 12),
    mat(0x244b78)
  );
  roof.position.set(x, ground(x, z) + height + height * 0.19, z);
  roof.castShadow = true;
  scene.add(roof);

  const glow = new THREE.PointLight(0x8bdcff, 1.2, 25);
  glow.position.set(x, ground(x, z) + height * 0.65, z);
  scene.add(glow);
}

function castle() {
  const x = 0, z = -110;
  const y = ground(x, z);

  box(scene, x, y + 10, z, 48, 20, 38, mat(0x718ca8));
  box(scene, x, y + 21, z, 52, 3, 42, snowMat);

  for (const dx of [-25, 25]) {
    for (const dz of [-20, 20]) {
      tower(x + dx, z + dz, 35, 6);
    }
  }

  // Main entrance
  box(scene, x, y + 12, z + 20, 12, 24, 3, darkBlue);
  box(scene, x, y + 22, z + 21, 14, 3, 5, gold);

  // Grand windows
  for (const dx of [-15, -7, 7, 15]) {
    box(
      scene, x + dx, y + 13, z + 19.3,
      3, 8, 0.6,
      new THREE.MeshStandardMaterial({
        color: 0xffd58b,
        emissive: 0xffa43d,
        emissiveIntensity: 1.3
      })
    );
  }

  // Snowy entrance stairs
  for (let i = 0; i < 8; i++) {
    box(scene, x, y + i * 0.65, z + 25 + i * 2,
      24 - i * 1.2, 0.7, 3, snowMat);
  }
}

castle();

/* BRIDGES AND PATHS */

function path(x1, z1, x2, z2, width) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const count = Math.ceil(length / 5);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const x = x1 + dx * t;
    const z = z1 + dz * t;

    const p = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.25, 5.2),
      mat(0xc5d6e2)
    );
    p.position.set(x, ground(x, z) + 0.2, z);
    p.rotation.y = angle;
    p.receiveShadow = true;
    scene.add(p);
  }
}

path(0, 20, 0, -110, 10);
path(-50, -55, 0, 20, 7);
path(0, 20, 65, 45, 7);

/* LANTERNS */

function lantern(x, z) {
  const y = ground(x, z);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.25, 5, 8),
    darkWood
  );
  pole.position.set(x, y + 2.5, z);
  scene.add(pole);

  box(scene, x, y + 5.2, z, 1.5, 1.5, 1.5, gold);

  const bulb = sphere(
    scene, x, y + 5.2, z, 0.48,
    new THREE.MeshBasicMaterial({ color: 0xffd27a })
  );

  const light = new THREE.PointLight(0xffc46b, 2, 18);
  light.position.copy(bulb.position);
  scene.add(light);
}

for (let i = 0; i < 35; i++) {
  const x = -45 + Math.random() * 90;
  const z = -100 + Math.random() * 130;
  if (Math.abs(x) < 15 && z > -15) continue;
  lantern(x, z);
}

/* AURORA */

const auroraMaterial = new THREE.MeshBasicMaterial({
  color: 0x51f4cb,
  transparent: true,
  opacity: 0.24,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const auroraGroup = new THREE.Group();
scene.add(auroraGroup);

for (let j = 0; j < 5; j++) {
  const points = [];
  for (let i = 0; i <= 100; i++) {
    const x = -200 + i * 4;
    const z = -160 + j * 22;
    const y = 100 + Math.sin(i * 0.09 + j) * 12 +
      Math.cos(i * 0.035 + j) * 7;
    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points);
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 150, 2.5 + j * 0.3, 8, false),
    auroraMaterial.clone()
  );
  auroraGroup.add(mesh);
}

/* TREASURE CHESTS */

const chestPositions = [
  [-90, 20],
  [-85, -80],
  [85, -75],
  [100, 85],
  [0, -145]
];

const chests = [];

function createChest(x, z, index) {
  const group = new THREE.Group();
  group.position.set(x, ground(x, z), z);
  scene.add(group);

  box(group, 0, 1, 0, 3.5, 2, 2.5, wood);
  box(group, 0, 2.1, 0, 3.7, 0.5, 2.7, gold);
  box(group, 0, 1.2, 1.3, 0.5, 1, 0.2, gold);

  const glow = new THREE.PointLight(0xffcf6e, 1.5, 12);
  glow.position.y = 3;
  group.add(glow);

  chests.push({ group, x, z, opened: false });
}

chestPositions.forEach((p, i) => createChest(p[0], p[1], i));

/* PLAYER */

const player = new THREE.Group();
scene.add(player);

const skin = mat(0xffd1ad);
const coat = mat(0x9c2438);
const pants = mat(0x243d63);
const boots = mat(0x292c39);

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.85, 1.4, 5, 10),
  coat
);
body.position.y = 2.1;
body.castShadow = true;
player.add(body);

const head = sphere(player, 0, 3.8, 0, 0.72, skin);

const hat = cone(player, 0, 4.8, 0, 0.8, 1.5, mat(0xc82b38), 12);
sphere(player, 0, 5.55, 0, 0.25, snowMat);

const leg1 = box(player, -0.4, 0.7, 0, 0.5, 1.2, 0.55, pants);
const leg2 = box(player, 0.4, 0.7, 0, 0.5, 1.2, 0.55, pants);

box(player, -0.4, 0.12, 0.25, 0.65, 0.3, 0.9, boots);
box(player, 0.4, 0.12, 0.25, 0.65, 0.3, 0.9, boots);

const arm1 = box(player, -1.05, 2.2, 0, 0.38, 1.4, 0.4, coat);
const arm2 = box(player, 1.05, 2.2, 0, 0.38, 1.4, 0.4, coat);

player.position.set(0, ground(0, 25), 25);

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

const buttons = {};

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
  b.addEventListener("pointerup", () => keys[key] = false);
  b.addEventListener("pointercancel", () => keys[key] = false);
  b.addEventListener("lostpointercapture", () => keys[key] = false);
  buttons[key] = b;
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

/* GAME UI */

const info = document.createElement("div");
info.style.cssText = `
position:fixed;top:18px;left:50%;transform:translateX(-50%);
z-index:10;color:white;font-family:Arial,sans-serif;
font-size:16px;text-align:center;
text-shadow:0 2px 5px #14243b;
background:#102b4b88;padding:10px 18px;border-radius:14px;
white-space:nowrap;
`;
info.textContent = "❄ CHRISTMAS WINTER WORLD 4.0 ❄";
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

/* SNOW PARTICLES */

const snowCount = 2600;
const snowGeo = new THREE.BufferGeometry();
const snowPositions = new Float32Array(snowCount * 3);
const snowSpeeds = [];

for (let i = 0; i < snowCount; i++) {
  snowPositions[i * 3] = (Math.random() - 0.5) * 400;
  snowPositions[i * 3 + 1] = Math.random() * 150;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 400;
  snowSpeeds.push(0.15 + Math.random() * 0.45);
}

snowGeo.setAttribute(
  "position",
  new THREE.BufferAttribute(snowPositions, 3)
);

const snow = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.8,
    transparent: true,
    opacity: 0.85
  })
);
scene.add(snow);

/* CAMERA AND GAME LOOP */

const clock = new THREE.Clock();
let walkTime = 0;
let chestCount = 0;

camera.position.set(0, 10, 40);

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
    const angle = Math.atan2(direction.x, direction.z);

    player.rotation.y = angle;
    player.position.x += direction.x * speed * delta;
    player.position.z += direction.z * speed * delta;

    walkTime += delta * (keys.shift ? 14 : 9);
    leg1.rotation.x = Math.sin(walkTime) * 0.65;
    leg2.rotation.x = -Math.sin(walkTime) * 0.65;
    arm1.rotation.x = -Math.sin(walkTime) * 0.5;
    arm2.rotation.x = Math.sin(walkTime) * 0.5;
  } else {
    leg1.rotation.x *= 0.8;
    leg2.rotation.x *= 0.8;
    arm1.rotation.x *= 0.8;
    arm2.rotation.x *= 0.8;
  }

  player.position.x = THREE.MathUtils.clamp(player.position.x, -185, 185);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -185, 185);
  player.position.y = ground(player.position.x, player.position.z);

  // Camera follows behind player
  const cameraOffset = new THREE.Vector3(0, 9, 17);
  cameraOffset.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    player.rotation.y
  );

  const targetCamera = player.position.clone().add(cameraOffset);
  camera.position.lerp(targetCamera, 0.08);

  const lookTarget = player.position.clone();
  lookTarget.y += 3;
  camera.lookAt(lookTarget);

  // Snowfall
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

  // Aurora movement
  auroraGroup.position.y = Math.sin(time * 0.2) * 2;

  // Christmas tree lights
  for (const chest of chests) {
    if (chest.opened) continue;
    chest.group.rotation.y += delta * 0.15;
  }

  // Treasure interaction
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

animate();

/* RESIZE */

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
});

showMessage("歡迎來到冬日聖誕世界！使用 WASD 或手機方向鍵移動。");
