// Imports
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const rooms = require("./rooms");

// Express setup
const app = express();
app.use(cors());
app.use(express.static("public"));

// Simple route to check that the server is running
app.get("/", (req, res) => {
  res.send("Server is running");
});

// socket.io setup
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

//------- BOMB TIMER RULES ---------
// The bomb starts with a random time in seconds
// When passed with less than MIN_PASS seconds left, the next player gets min_pass_seconds
// default: min 10 and max 30
const BOMB_MIN_SECONDS = 10;
const BOMB_MAX_SECONDS = 30;
const MIN_PASS_SECONDS = 5;
const NEXT_GAME_SECONDS = 5;

// removes the player from their room and tells everyone left in it
function leaveCurrentRoom(socket) {
  const result = rooms.leaveRoom(socket.id);
  if (!result) return;

  socket.leave(result.code);
  if (result.room) {
    io.to(result.code).emit("room-update", rooms.publicRoomData(result.room));
  }
}

// Sends the current player, a placeholder prompt, and the time limit to the room
function sendTurnUpdate(room) {
  const current = rooms.getCurrentPlayer(room);
  //check: do nothing if there is no current player
  if (!current) return;
  io.to(room.code).emit("turn-update", {
    currentPlayer: { id: current.id, nickname: current.nickname },
    prompt: "Type 1 (correct) or 2 (wrong) - placeholder",
  });
}

// Cancels the running timer, if there is one
function clearTurnTimer(room) {
  if (room.turnTimer) {
    clearTimeout(room.turnTimer);
    room.turnTimer = null;
  }
}

// Random Bomb Length
function randomBombMs() {
  const seconds =
    BOMB_MIN_SECONDS + Math.random() * (BOMB_MAX_SECONDS - BOMB_MIN_SECONDS);
  return Math.round(seconds * 1000);
}

// Starts bomb
function startBomb(room, ms) {
  clearTurnTimer(room);
  room.bombEndsAt = Date.now() + ms;
  room.turnTimer = setTimeout(() => {
    handleBombExploded(room);
  }, ms);
}

// Stops the bomb, marks the room as finished, announces the winner,
// and schedules the next game to start automatically
function endGame(room, winner) {
  clearTurnTimer(room);
  room.status = "finished";
  io.to(room.code).emit("game-over", {
    winner: winner ? { id: winner.id, nickname: winner.nickname } : null,
    nextGameIn: NEXT_GAME_SECONDS,
  });
  io.to(room.code).emit("room-update", rooms.publicRoomData(room));

  setTimeout(() => {
    startNextGame(room);
  }, NEXT_GAME_SECONDS * 1000);
}

// Resets lives and starts the first turn and a new bomb 
// if too many players left, the room goes back to waiting
function startNextGame(room) {
  // Do nothing if everyone left while we were waiting
  if (room.players.length === 0) return;

  const started = rooms.restartGame(room);
  io.to(room.code).emit("room-update", rooms.publicRoomData(room));
  if (!started) return;

  io.to(room.code).emit("game-started", {
    players: room.players,
    lives: room.settings.lives,
  });
  sendTurnUpdate(room);
  startBomb(room, randomBombMs());
}

// Announces the explosion, takes a life from the current player,
// passes the turn, and starts a new random bomb
function handleBombExploded(room) {
  // Do nothing if th eroom is empty or the game isn't running anymore
  if (room.players.length === 0 || room.status !== "playing") return;

  // Do nothing id the current player is gone
  const player = rooms.getCurrentPlayer(room);
  if (!player) return;

  // The player whose turn it was loses a life
  const livesLeft = rooms.loseLife(player);
  const who = { id: player.id, nickname: player.nickname };

  io.to(room.code).emit("bomb-exploded", {
    player: { id: player.id, nickname: player.nickname },
  });

  // Tell everyone who lost a life, and refresh the player list so the lives update
  io.to(room.code).emit("life-lost", { player: who, livesLeft });
  io.to(room.code).emit("room-update", rooms.publicRoomData(room));

  // Check for a winner: if one or no players have lives left, the game is over
  const alive = rooms.getAlivePlayers(room);
  if (alive.length <= 1) {
    endGame(room, alive[0]);
    return;
  }

  rooms.nextTurn(room);
  sendTurnUpdate(room);
  startBomb(room, randomBombMs());
}

// ---- Player Connections ----
// Runs for each player who connects
io.on("connection", (socket) => {
  console.log("player connected:", socket.id);

  // Create a room - host makes a room: validate it, put the host in it, send back the code
  socket.on("create-room", (data) => {
    const { nickname, topic, settings } = data || {};
    leaveCurrentRoom(socket);

    const result = rooms.createRoom(socket.id, nickname, topic, settings);
    if (result.error) {
      socket.emit("error-message", { message: result.error });
      return;
    }

    socket.join(result.room.code);
    socket.emit("room-created", { roomCode: result.room.code });
    io.to(result.room.code).emit("room-update", rooms.publicRoomData(result.room));
  });

  // join a room - players join with a code: validate, add them, update everyone in the room
  socket.on("join-room", (data) => {
    const { roomCode, nickname } = data || {};
    leaveCurrentRoom(socket);

    const result = rooms.joinRoom(roomCode, socket.id, nickname);
    if (result.error) {
      socket.emit("error-message", { message: result.error });
      return;
    }

    socket.join(result.room.code);
    io.to(result.room.code).emit("room-update", rooms.publicRoomData(result.room));
  });

  // start game - host starts the game: send the new room status, the game start, and the first turn
  socket.on("start-game", () => {
    const result = rooms.startGame(socket.id);
    if (result.error) {
      socket.emit("error-message", { message: result.error });
      return;
    }

    const room = result.room;
    io.to(room.code).emit("room-update", rooms.publicRoomData(room));
    io.to(room.code).emit("game-started", {
      players: room.players,
      lives: room.settings.lives,
    });
    sendTurnUpdate(room);
    startBomb(room, randomBombMs());
  });

  // submit answer - player sends a guess: tells everyone the result, then annonuce the next turn
  socket.on("submit-answer", (data) => {
    const { answer } = data || {};
    const result = rooms.submitAnswer(socket.id, answer);
    if (result.error) {
      socket.emit("error-message", { message: result.error });
      return;
    }

    io.to(result.room.code).emit("answer-result", {
      player: { id: result.player.id, nickname: result.player.nickname },
      answer: result.answer,
      correct: result.correct,
    });

    // The bomb keeps its remaining time, but the next player always gets at least MIN_PASS seconds
    // A wrong answer changes nothing, so the player can try again
    if (result.correct) {
      const remaining = result.room.bombEndsAt - Date.now();
      startBomb(result.room, Math.max(remaining, MIN_PASS_SECONDS * 1000));
      sendTurnUpdate(result.room);
    }
  })

  // leave room
  socket.on("leave-room", () => {
    leaveCurrentRoom(socket);
  });

  // closing tab or losing connection removes the player automatically
  socket.on("disconnect", () => {
    console.log("player disconnected:", socket.id);
    leaveCurrentRoom(socket);
  });
});

// start the server
server.listen(3000, () => {
  console.log("Server listening on port 3000");
});