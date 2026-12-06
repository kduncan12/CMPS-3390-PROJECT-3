const rooms = require("./rooms");
const game = require("./game");
const { MIN_PASS_SECONDS, NEXT_GAME_SECONDS } = require("./config");
const { getPrompt } = require("./prompts");
const {
  setExplodeHandler,
  clearTurnTimer,
  randomBombMs,
  startBomb,
} = require("./bomb");

let io;

// removes the player from their room and tells everyone left in it
function leaveCurrentRoom(socket) {
  const result = rooms.leaveRoom(socket.id);
  if (!result) return;

  socket.leave(result.code);
  if (result.room) {
    io.to(result.code).emit("room-update", rooms.publicRoomData(result.room));
    // if a game is running, check what this means for it
    if (result.room.status === "playing") {
      handlePlayerLeftDuringGame(result.room, result.wasCurrentTurn);
    }
  }
}

// A player left while the game was running: end the game if only one is left alive,
// or pass the bomb on if it was their turn
function handlePlayerLeftDuringGame(room, wasCurrentTurn) {
  const alive = game.getAlivePlayers(room);
  if (alive.length <= 1) {
    endGame(room, alive[0]);
    return;
  }

  if (wasCurrentTurn) {
    // skip to a player who still has lives, then keep the bomb's remaining time (at least MIN_PASS seconds)
    game.fixTurn(room);
    const remaining = room.bombEndsAt - Date.now();
    startBomb(room, Math.max(remaining, MIN_PASS_SECONDS * 1000));
    sendTurnUpdate(room);
  }
}

// Sends the current player, a placeholder prompt, and the time limit to the room
function sendTurnUpdate(room) {
  const current = game.getCurrentPlayer(room);
  //check: do nothing if there is no current player
  if (!current) return;
  io.to(room.code).emit("turn-update", {
    currentPlayer: { id: current.id, nickname: current.nickname },
    prompt: getPrompt(room),
    timeLeftMs: Math.max(0, room.bombEndsAt - Date.now()),
  });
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

  room.nextGameTimer = setTimeout(() => {
    startNextGame(room);
  }, NEXT_GAME_SECONDS * 1000);
}

// Resets lives and starts the first turn and a new bomb 
// if too many players left, the room goes back to waiting
function startNextGame(room) {
  // Do nothing if the game was already restarted or the room was closed
  room.nextGameTimer = null;
  if (room.status !== "finished") return;

  const started = game.restartGame(room);
  io.to(room.code).emit("room-update", rooms.publicRoomData(room));
  if (!started) return;

  io.to(room.code).emit("game-started", {
    players: room.players,
    lives: room.settings.lives,
  });
  startBomb(room, randomBombMs());
  sendTurnUpdate(room);
}

// Announces the explosion, takes a life from the current player,
// passes the turn, and starts a new random bomb
function handleBombExploded(room) {
  // Do nothing if th eroom is empty or the game isn't running anymore
  if (room.players.length === 0 || room.status !== "playing") return;

  // Do nothing id the current player is gone
  const player = game.getCurrentPlayer(room);
  if (!player) return;

  // The player whose turn it was loses a life
  const livesLeft = game.loseLife(player);
  const who = { id: player.id, nickname: player.nickname };

  io.to(room.code).emit("bomb-exploded", {
    player: { id: player.id, nickname: player.nickname },
  });

  // Tell everyone who lost a life, and refresh the player list so the lives update
  io.to(room.code).emit("life-lost", { player: who, livesLeft });
  io.to(room.code).emit("room-update", rooms.publicRoomData(room));

  // Check for a winner: if one or no players have lives left, the game is over
  const alive = game.getAlivePlayers(room);
  if (alive.length <= 1) {
    endGame(room, alive[0]);
    return;
  }

  game.nextTurn(room);
  startBomb(room, randomBombMs());
  sendTurnUpdate(room);
}

// ---- Player Connections ----
// Runs for each player who connects
function onConnection(socket) {
  console.log("player connected:", socket.id);

  // Create a room - host makes a room: validate it, put the host in it, send back the code
  socket.on("create-room", (data) => {
    const { nickname, roomName, topic, settings } = data || {};
    leaveCurrentRoom(socket);

    const result = rooms.createRoom(socket.id, nickname, roomName, topic, settings);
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
    const result = game.startGame(socket.id);
    if (result.error) {
      socket.emit("error-message", { message: result.error });
      return;
    }

    const room = result.room;

    // If the host skipped the wait after a game, cancel the automatic restart
    if (room.nextGameTimer) {
      clearTimeout(room.nextGameTimer);
      room.nextGameTimer = null;
    }

    io.to(room.code).emit("room-update", rooms.publicRoomData(room));
    io.to(room.code).emit("game-started", {
      players: room.players,
      lives: room.settings.lives,
    });
    startBomb(room, randomBombMs());
    sendTurnUpdate(room);
  });

  // submit answer - player sends a guess: tells everyone the result, then annonuce the next turn
  socket.on("submit-answer", (data) => {
    const { answer } = data || {};
    const result = game.submitAnswer(socket.id, answer);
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

  // disband room - host closes the room: stop the timers, tell everyone, and remove them from it
  socket.on("disband-room", () => {
    const result = rooms.disbandRoom(socket.id);
    if (result.error) {
      socket.emit("error-message", { message: result.error });
      return;
    }

    const room = result.room;
    clearTurnTimer(room);
    if (room.nextGameTimer) {
      clearTimeout(room.nextGameTimer);
      room.nextGameTimer = null;
    }
    room.status = "closed";

    io.to(room.code).emit("room-closed", { code: room.code });
    io.in(room.code).socketsLeave(room.code);
  });

  // closing tab or losing connection removes the player automatically
  socket.on("disconnect", () => {
    console.log("player disconnected:", socket.id);
    leaveCurrentRoom(socket);
  });
}

function registerSockets(socketServer) {
  io = socketServer;
  setExplodeHandler(handleBombExploded);
  io.on("connection", onConnection);
}

module.exports = {
  registerSockets,
};