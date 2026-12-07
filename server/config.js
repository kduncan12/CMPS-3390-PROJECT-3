// Allowed values
const TOPICS = ["pokemon"];
const LIMITS = {
  lives: { min: 1, max: 5, default: 3 },
  timer: { min: 5, max: 25, default: 20 },
  maxPlayers: { min: 2, max: 8, default: 4 },
};

//------- BOMB TIMER RULES ---------
// The bomb starts with a random time in seconds
// When passed with less than MIN_PASS seconds left, the next player gets min_pass_seconds
// default: min 20 and max 25
const BOMB_MIN_SECONDS = 20;
const BOMB_MAX_SECONDS = 25;
const MIN_PASS_SECONDS = 5;
const NEXT_GAME_SECONDS = 10;

module.exports = {
  TOPICS,
  LIMITS,
  BOMB_MIN_SECONDS,
  BOMB_MAX_SECONDS,
  MIN_PASS_SECONDS,
  NEXT_GAME_SECONDS,
};