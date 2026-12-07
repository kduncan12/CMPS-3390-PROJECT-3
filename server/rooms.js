const { TOPICS, LIMITS } = require("./config");
const { cleanNickname, cleanSetting, cleanRoomName } = require("./validation");

// Every room lives in this Map, keyed by its 4-letter code
const rooms = new Map();

// Room Code Generator
function generateCode() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  let code;
  do {
    code = "";
    for (let i = 0; i < 4; i++) {
      code += letters[Math.floor(Math.random() * letters.length)];
    }
  } while (rooms.has(code));
  return code;
}

// Creates a room
// Validates input, then builds a room with the host as the first player
function createRoom(socketId, nickname, roomName, topic, settings) {
  const name = cleanNickname(nickname);
  if (!name) return { error: "Nickname must be 1-15 characters." };

  const cleanedRoomName = cleanRoomName(roomName);
  if (!cleanedRoomName) return { error: "Room name must be 1-20 characters." };

  if (!TOPICS.includes(topic)) return { error: "Unknown topic." };

  const input = settings && typeof settings === "object" ? settings : {};
  const lives = cleanSetting(input.lives, LIMITS.lives);
  const timer = cleanSetting(input.timer, LIMITS.timer);
  const maxPlayers = cleanSetting(input.maxPlayers, LIMITS.maxPlayers);
  if (lives === null || timer === null || maxPlayers === null) {
    return { error: "Invalid room settings." };
  }

  const room = {
    code: generateCode(),
    name: cleanedRoomName,
    host: socketId,
    topic: topic,
    settings: { lives, timer, maxPlayers },
    status: "waiting",
    players: [{ id: socketId, nickname: name }],
  };
  rooms.set(room.code, room);
  return { room };
}


// Join a room - Checks the room code, status, size, and nickname before adding the player
function joinRoom(code, socketId, nickname) {
  const name = cleanNickname(nickname);
  if (!name) return { error: "Nickname must be 1-15 characters." };

  const roomCode = String(code || "").trim().toUpperCase();
  const room = rooms.get(roomCode);
  if (!room) return { error: "That room doesn't exist." };
  if (room.status !== "waiting") return { error: "That game already started." };
  if (room.players.length >= room.settings.maxPlayers) {
    return { error: "That room is full." };
  }

  const taken = room.players.some(
    (p) => p.nickname.toLowerCase() === name.toLowerCase()
  );
  if (taken) return { error: "That nickname is already taken in this room." };

  room.players.push({ id: socketId, nickname: name });
  return { room };
}

// leave a room - removes the player, deletes the room if empty, and passes the host role if needed
function leaveRoom(socketId) {
  for (const room of rooms.values()) {
    const index = room.players.findIndex((p) => p.id === socketId);
    if (index === -1) continue;

    // was it this player's turn in a running game (checked before they are removed)
    const wasCurrentTurn = room.status === "playing" && index === room.turnIndex;

    room.players.splice(index, 1);

    if (index < room.turnIndex) {
      room.turnIndex -= 1;
    } else if (index === room.turnIndex && room.turnIndex >= room.players.length) {
      room.turnIndex = 0;
    }

    if (room.players.length === 0) {
      rooms.delete(room.code);
      return { code: room.code, room: null };
    }
    if (room.host === socketId) {
      room.host = room.players[0].id;
    }
    return { code: room.code, room, wasCurrentTurn };
  }
  return null;
}


// finds a player's room
// looks through all rooms for the one that has this player in it
function findRoomBySocket(socketId) {
  for (const room of rooms.values()) {
    if (room.players.some((p) => p.id === socketId)) return room;
  }
  return null;
}

// Disband a room - only the host can close it, removes the room and returns it
function disbandRoom(socketId) {
  const room = findRoomBySocket(socketId);
  if (!room) return { error: "You're not in a room." };
  if (room.host !== socketId) return { error: "Only the host can disband the room." };

  rooms.delete(room.code);
  return { room };
}

// List open rooms - every room still waiting for players, with only what the start screen shows
function listOpenRooms() {
  const openRooms = [];
  for (const room of rooms.values()) {
    if (room.status === "waiting") {
      const hostPlayer = room.players.find((p) => p.id === room.host);
      openRooms.push({
        code: room.code,
        name: room.name,
        host: hostPlayer.nickname,
        players: room.players.length,
        maxPlayers: room.settings.maxPlayers,
      });
    }
  }
  return openRooms;
}

// Data that is safe to send to the players
function publicRoomData(room) {
  return {
    code: room.code,
    name: room.name,
    host: room.host,
    topic: room.topic,
    settings: room.settings,
    status: room.status,
    players: room.players,
  };
}

// Exports - everything that index.js is allowed to use
module.exports = {
  createRoom,
  joinRoom,
  leaveRoom,
  findRoomBySocket,
  publicRoomData,
  disbandRoom,
  listOpenRooms,
};