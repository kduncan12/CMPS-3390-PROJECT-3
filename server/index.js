// Imports
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { registerSockets } = require("./sockets");
const { listOpenRooms } = require("./rooms");
const { cleanRoomName } = require("./validation");

// Express setup
const app = express();
app.use(cors());
app.use(express.static("public"));

// Simple route to check that the server is running
app.get("/", (req, res) => {
  res.send("Server is running");
});

// List rooms - every room waiting for players, for the start screen
app.get("/rooms", (req, res) => {
  res.json(listOpenRooms());
});

// Search rooms - by room code or part of the room name, ex. /rooms/search?q=fire
app.get("/rooms/search", (req, res) => {
  const search = cleanRoomName(req.query.q);
  if (!search) {
    return res.status(400).json({ error: "Search must be 1-20 characters." });
  }

  const results = listOpenRooms().filter(
    (room) =>
      room.code === search.toUpperCase() ||
      room.name.toLowerCase().includes(search.toLowerCase())
  );
  res.json(results);
});

// socket.io setup
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
registerSockets(io);

// start the server
server.listen(3000, () => {
  console.log("Server listening on port 3000");
});