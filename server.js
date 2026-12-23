
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = Number(process.env.MAX_PLAYERS || 30);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
  transports: ["websocket", "polling"]
});

app.get("/", (req, res) => {
  res.send("Christmas Winter Multiplayer Server is running!");
});

app.get("/status", (req, res) => {
  let totalPlayers = 0;

  for (const room of rooms.values()) {
    totalPlayers += room.players.size;
  }

  res.json({
    status: "online",
    rooms: rooms.size,
    players: totalPlayers,
    maxPlayersPerRoom: MAX_PLAYERS
  });
});

// 房間資料
const rooms = new Map();
let nextRoomNumber = 1;

function createRoom() {
  const roomId = "winter-" + nextRoomNumber++;

  const room = {
    id: roomId,
    players: new Map()
  };

  rooms.set(roomId, room);
  console.log("Created room:", roomId);

  return room;
}

function findAvailableRoom() {
  for (const room of rooms.values()) {
    if (room.players.size < MAX_PLAYERS) {
      return room;
    }
  }

  return createRoom();
}

function safeNumber(value, fallback = 0) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.max(-200, Math.min(200, number));
}

io.on("connection", (socket) => {
  console.log("Player connected:", socket.id);

  const room = findAvailableRoom();

  const player = {
    id: socket.id,
    name: "探險者",
    x: 0,
    y: 0,
    z: 25,
    rotation: 0,
    moving: false,
    running: false
  };

  room.players.set(socket.id, player);
  socket.join(room.id);

  // 把目前房間資料傳給新玩家
  socket.emit("roomInfo", {
    roomId: room.id,
    players: room.players.size,
    maxPlayers: MAX_PLAYERS
  });

  socket.emit(
    "currentPlayers",
    Array.from(room.players.values()).filter(
      p => p.id !== socket.id
    )
  );

  // 通知房間其他玩家
  socket.to(room.id).emit("playerJoined", player);

  console.log(
    `Player ${socket.id} joined ${room.id} (${room.players.size}/${MAX_PLAYERS})`
  );

  // 玩家名稱
  socket.on("setName", (name) => {
    if (typeof name !== "string") return;

    const cleanName = name.trim().slice(0, 16);
    if (!cleanName) return;

    player.name = cleanName;

    io.to(room.id).emit("playerNameChanged", {
      id: socket.id,
      name: cleanName
    });
  });

  // 玩家位置同步
  let lastMoveTime = 0;

  socket.on("playerMove", (data) => {
    const now = Date.now();

    // 限制更新頻率，避免過量傳輸
    if (now - lastMoveTime < 30) return;
    lastMoveTime = now;

    if (!data || typeof data !== "object") return;

    player.x = safeNumber(data.x, player.x);
    player.y = safeNumber(data.y, player.y);
    player.z = safeNumber(data.z, player.z);
    player.rotation = safeNumber(data.rotation, player.rotation);
    player.moving = Boolean(data.moving);
    player.running = Boolean(data.running);

    socket.to(room.id).emit("playerMoved", player);
  });

  // 玩家離開
  socket.on("disconnect", () => {
    room.players.delete(socket.id);

    socket.to(room.id).emit("playerLeft", {
      id: socket.id
    });

    console.log("Player disconnected:", socket.id);

    if (room.players.size === 0) {
      rooms.delete(room.id);
      console.log("Deleted empty room:", room.id);
    }
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("Multiplayer server listening on port", PORT);
});

