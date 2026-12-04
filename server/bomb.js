const { BOMB_MIN_SECONDS, BOMB_MAX_SECONDS } = require("./config");

let onExplode = null;

function setExplodeHandler(handler) {
  onExplode = handler;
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
    onExplode(room);
  }, ms);
}

module.exports = {
  setExplodeHandler,
  clearTurnTimer,
  randomBombMs,
  startBomb,
};