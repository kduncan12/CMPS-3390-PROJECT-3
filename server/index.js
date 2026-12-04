// Imports
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { registerSockets } = require("./sockets");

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
registerSockets(io);

// start the server
server.listen(3000, () => {
  console.log("Server listening on port 3000");
});