// Every room lives in this Map, keyed by its 4-letter code
const rooms = new Map();

// Allowed values
const TOPICS = ["pokemon"];
const LIMITS = {
  lives: { min: 1, max: 5, default: 3 },
  timer: { min: 5, max: 30, default: 10 },
  maxPlayers: { min: 2, max: 8, default: 4 },
};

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

// Validation Helpers
// nickname must be a string with 1-15 characters
function cleanNickname(nickname) {
  if (typeof nickname !== "string") return null;
  const name = nickname.trim();
  if (name.length < 1 || name.length > 15) return null;
  return name;
}

// Settings must be a whole number inside its limits
function cleanSetting(value, limits) {
  if (value === undefined) return limits.default;
  if (!Number.isInteger(value)) return null;
  if (value < limits.min || value > limits.max) return null;
  return value;
}

// Creates a room
// Validates input, then builds a room with the host as the first player
function createRoom(socketId, nickname, topic, settings) {
  const name = cleanNickname(nickname);
  if (!name) return { error: "Nickname must be 1-15 characters." };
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
    return { code: room.code, room };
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

// Start the game
// Only the host can start the game, and only with 2+ players, set lives and the first turn
function startGame(socketId) {
  const room = findRoomBySocket(socketId);
  if (!room) return { error: "You're not in a room." };
  if (room.host !== socketId) return { error: "Only the host can start the game." };
  if (room.status != "waiting") return { error: "The game already started." }
  if (room.players.length < 2) return { error: "At least 2 players are needed." };

  room.status = "playing";
  room.turnIndex = 0;
  room.players.forEach((p) => {
    p.lives = room.settings.lives;
  });
  return { room };
}

// ------ Player turn helpers ------

// whose turn is it right now
function getCurrentPlayer(room) {
  return room.players[room.turnIndex];
}

// Moves to the next player who still has lives left
function nextTurn(room) {
  for (let i = 1; i <= room.players.length; i++) {
    const index = (room.turnIndex + i) % room.players.length;
    if (room.players[index].lives > 0) {
      room.turnIndex = index;
      return room.players[index];
    }
  }
  return null;
}

// ----------- PLACEHOLDER ANSWER CHECK --------------
// for now "1" is a correct and anything else is considered a wrong answer
function isCorrectAnswer(answer) {
  return answer === "1";
}

// ---------- Submit an answer ----------
// Check it's the player's turn, judges the answer, then moves the turn forward
function submitAnswer(socketId, answer) {
  const room = findRoomBySocket(socketId);
  if (!room) return { error: "You're not in a room." };
  if (room.status !== "playing") return { error: "The game hasn't started." };

  const player = getCurrentPlayer(room);
  // check: there should always be a current player
  if (!player) return { error: "There is no active turn." };
  if (player.id !== socketId) return { error: "It's not your turn." };

  if (typeof answer !== "string") return { error: "Answer must be a text." };
  const cleaned = answer.trim();
  if (cleaned.length < 1 || cleaned.length > 30) {
    return { error: "Answer must be 1-30 characters." };
  }

  const correct = isCorrectAnswer(cleaned);

  // Only a correct answers moved the turn forward
  if (correct) {
    nextTurn(room);
  }
  return { room, player, answer: cleaned, correct };
}

// takes one life from the player (never below 0) and returns how many are left
function loseLife(player) {
  if (player.lives > 0) player.lives -= 1;
  return player.lives;
}

// Players still alive - returns the players who still have at least 1 life
function getAlivePlayers(room) {
  return room.players.filter((p) => p.lives > 0);
}

// Gives everyone full lives again and starts from the first player
// If fewer than 2 players are left, the room goes back to waiting instead
function restartGame(room) {
  if (room.players.length < 2) {
    room.status = "waiting";
    return false;
  }

  room.status = "playing";
  room.turnIndex = 0;
  room.players.forEach((p) => {
    p.lives = room.settings.lives;
  });
  return true;
}

// Data that is safe to send to the players
function publicRoomData(room) {
  return {
    code: room.code,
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
  startGame,
  getCurrentPlayer,
  nextTurn,
  loseLife,
  getAlivePlayers,
  restartGame,
  submitAnswer,
  publicRoomData
};