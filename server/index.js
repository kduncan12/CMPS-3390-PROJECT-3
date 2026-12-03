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
  io.to(room.code).emit("turn-update", {
    currentPlayer: { id: current.id, nickname: current.nickname },
    prompt: "Type 1 (correct) or 2 (wrong) - placeholder",
    timeLimit: room.settings.timer,
  });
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
    sendTurnUpdate(result.room);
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