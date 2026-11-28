const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const rooms = require("./rooms");

const app = express();
app.use(cors());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.send("Server is running");
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

function leaveCurrentRoom(socket) {
  const result = rooms.leaveRoom(socket.id);
  if (!result) return;

  socket.leave(result.code);
  if (result.room) {
    io.to(result.code).emit("room-update", rooms.publicRoomData(result.room));
  }
}

io.on("connection", (socket) => {
  console.log("player connected:", socket.id);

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

  socket.on("leave-room", () => {
    leaveCurrentRoom(socket);
  });

  socket.on("disconnect", () => {
    console.log("player disconnected:", socket.id);
    leaveCurrentRoom(socket);
  });
});

server.listen(3000, () => {
  console.log("Server listening on port 3000");
});