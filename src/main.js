import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { io } from "https://cdn.socket.io/4.8.1/socket.io.esm.min.js";

/* CHRISTMAS WINTER OPEN WORLD 5.0 - MULTIPLAYER */

const MULTIPLAYER_SERVER = "https://christmas-winter-open-world.onrender.com";
const socket = io(MULTIPLAYER_SERVER, {
  transports: ["websocket", "polling"],
  reconnection: true
});
const remotePlayers = new Map();
let roomId = "";
let roomPlayerCount = 1;
let playerName = "探險者";

const scene = new THREE.Scene();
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

// LIGHTING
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
const moon = new THREE.Mesh(new THREE.SphereGeometry(12, 32, 32), new THREE.MeshBasicMaterial({ color: 0xe6f5ff }));
moon.position.set(100, 100, -180);
scene.add(moon);

// MATERIALS AND HELPERS
const mat = (color, roughness = 1, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const snowMat = mat(0xf1f7ff);
const snowBlue = mat(0xc9e3f7);
const darkBlue = mat(0x243d63);
const wood = mat(0x70452f);
const darkWood = mat(0x422b29);
const gold = mat(0xffc75e, 0.35, 0.55);
const stone = mat(0x8299ad);
const ice = new THREE.MeshStandardMaterial({ color: 0x7ed7f5, roughness: 0.15, metalness: 0.35, transparent: true, opacity: 0.85 });

function box(parent, x, y, z, sx, sy, sz, material, rot = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
  m.position.set(x, y, z); m.rotation.y = rot; m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function sphere(parent, x, y, z, radius, material) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material);
  m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
}
function cone(parent, x, y, z, radius, height, material, segments = 8) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(radius, height, segments), material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

// TERRAIN
function terrainHeight(x, z) {
  return Math.sin(x * 0.025) * 1.8 + Math.cos(z * 0.022) * 1.6 + Math.sin((x + z) * 0.018) * 1.2;
}
const terrainGeo = new THREE.PlaneGeometry(420, 420, 180, 180);
terrainGeo.rotateX(-Math.PI / 2);
const positions = terrainGeo.attributes.position;
for (let i = 0; i < positions.count; i++) positions.setY(i, terrainHeight(positions.getX(i), positions.getZ(i)));
terrainGeo.computeVertexNormals();
const terrain = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({ color: 0xdcebf5, roughness: 0.95 }));
terrain.receiveShadow = true; scene.add(terrain);
function ground(x, z) { return terrainHeight(x, z); }

// DISTANT MOUNTAINS
for (let i = 0; i < 42; i++) {
  const a = i / 42 * Math.PI * 2, r = 190 + Math.random() * 25, h = 35 + Math.random() * 65;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  cone(scene, x, h / 2 - 5, z, h * 0.55, h, i % 2 ? snowBlue : snowMat, 7);
  cone(scene, x, h * 0.78, z, h * 0.23, h * 0.45, snowMat, 7);
}
function mountain(x, z, radius, height) {
  const g = new THREE.Group(); g.position.set(x, ground(x, z), z); scene.add(g);
  cone(g, 0, height / 2, 0, radius, height, darkBlue, 9);
  cone(g, 0, height * 0.78, 0, radius * 0.48, height * 0.48, snowMat, 9);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    cone(g, Math.cos(a) * radius * 0.45, height * 0.32, Math.sin(a) * radius * 0.45, radius * 0.28, height * 0.65, snowBlue, 7);
  }
}
for (let i = 0; i < 18; i++) mountain(-115 + Math.random() * 230, -135 + Math.random() * 270, 15 + Math.random() * 17, 35 + Math.random() * 40);

// PINE FOREST
function pine(x, z, scale = 1) {
  const g = new THREE.Group(); g.position.set(x, ground(x, z), z); g.scale.setScalar(scale); scene.add(g);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 4, 7), wood);
  trunk.position.y = 2; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 4; i++) {
    cone(g, 0, 4 + i * 2.1, 0, 4.5 - i * 0.75, 6.5, i % 2 ? mat(0x276b68) : mat(0x174d4c), 9);
    cone(g, 0, 5 + i * 2.1, 0, 3.4 - i * 0.55, 4.8, snowMat, 9);
  }
  sphere(g, 0, 13, 0, 0.65, gold);
}
for (let i = 0; i < 300; i++) {
  let x, z;
  if (i < 100) { x = -95 + Math.random() * 55; z = -90 + Math.random() * 180; }
  else if (i < 200) { x = 40 + Math.random() * 95; z = -110 + Math.random() * 190; }
  else { x = -150 + Math.random() * 300; z = -150 + Math.random() * 300; }
  if (Math.hypot(x, z) < 24 || (Math.abs(x) < 28 && Math.abs(z) < 28)) continue;
  pine(x, z, 0.7 + Math.random() * 0.85);
}

// FROZEN LAKE
const lake = new THREE.Mesh(new THREE.CircleGeometry(27, 80), ice);
lake.rotation.x = -Math.PI / 2; lake.scale.set(1.45, 0.9, 1); lake.position.set(65, ground(65, 45) + 0.25, 45); lake.receiveShadow = true; scene.add(lake);
const lakeRing = new THREE.Mesh(new THREE.TorusGeometry(30, 1.2, 12, 80), snowMat);
lakeRing.rotation.x = Math.PI / 2; lakeRing.scale.set(1.4, 0.9, 1); lakeRing.position.copy(lake.position); scene.add(lakeRing);
