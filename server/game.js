const { findRoomBySocket } = require("./rooms");
const { isCorrectAnswer } = require("./prompts");

// Start the game
// Only the host can start the game, and only with 2+ players, set lives and the first turn
function startGame(socketId) {
  const room = findRoomBySocket(socketId);
  if (!room) return { error: "You're not in a room." };
  if (room.host !== socketId) return { error: "Only the host can start the game." };
  if (room.status !== "waiting" && room.status !== "finished") return { error: "The game already started." }
  if (room.players.length < 2) return { error: "At least 2 players are needed." };

  room.status = "playing";
  room.turnIndex = 0;
  room.players.forEach((p) => {
    p.lives = room.settings.lives;
  });
  room.usedAnswers = new Set(); // no answers used yet this game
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

  const correct = isCorrectAnswer(cleaned, room);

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
  room.usedAnswers = new Set(); // no answers used yet this game
  return true;
}

// After a player leaves, make sure the turn points at a player who still has lives
// The player after the one who left slid into the same spot in the list, so they might be eliminated
function fixTurn(room) {
  const current = room.players[room.turnIndex];
  if (current && current.lives > 0) return current;
  return nextTurn(room);
}

module.exports = {
  startGame,
  getCurrentPlayer,
  nextTurn,
  loseLife,
  getAlivePlayers,
  restartGame,
  submitAnswer,
  fixTurn,
};