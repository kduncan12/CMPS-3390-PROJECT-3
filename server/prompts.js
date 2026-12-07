// The Pokémon list, made by scripts/build-pokemon.js
const POKEMON = require("./data/pokemon.json");

// ----------- PROMPT RULES --------------
// every prompt the game can ask: the text players see,
// and fits = a small function that says if a Pokémon counts as an answer
const TYPES = [
  "normal", "fire", "water", "grass", "electric", "ice",
  "fighting", "poison", "ground", "flying", "psychic", "bug",
  "rock", "ghost", "dragon", "dark", "steel", "fairy",
];
const RULES = [];

for (const type of TYPES) {
  const typeName = type[0].toUpperCase() + type.slice(1); // "fire" -> "Fire"
  RULES.push({ text: `Name a Pokémon that is ${typeName}-type`, fits: (p) => p.types.includes(type) });
}
for (let gen = 1; gen <= 9; gen++) {
  RULES.push({ text: `Name a Pokémon from Generation ${gen}`, fits: (p) => p.gen === gen });
}
for (const letter of "abcdefghijklmnopqrstuvwxyz") {
  RULES.push({ text: `Name a Pokémon that starts with ${letter.toUpperCase()}`, fits: (p) => p.name[0] === letter });
}

// ----------- PROMPT --------------
// every turn gets a new prompt, and the Pokémon that can answer it are saved on the room
function getPrompt(room) {
  const choices = [];

  for (const rule of RULES) {
    // Pokémon that fit this rule and haven't been used yet this game
    const answers = POKEMON.filter((p) => rule.fits(p) && !room.usedAnswers.has(p.id));

    // only rules with at least 10 answers left, and never last turn's prompt
    if (answers.length >= 10 && rule.text !== room.prompt) {
      choices.push({ text: rule.text, answers: answers });
    }
  }

  const choice = choices[Math.floor(Math.random() * choices.length)];
  room.prompt = choice.text;
  room.validAnswers = choice.answers;
  return choice.text;
}

// ----------- ANSWER CHECK --------------
// correct = one of this turn's valid answers
// (a real Pokémon that fits the prompt and hasn't been used yet this game)
function isCorrectAnswer(answer, room) {
  // turns a name into a plain key, so different spellings match:
  // "Mr. Mime" -> "mrmime", "Flabébé" -> "flabebe", "Nidoran F" -> "nidoranf"
  const clean = (text) =>
    text
      .toLowerCase()
      .normalize("NFD") // splits "é" into "e" plus a separate accent mark
      .replace(/[^a-z0-9]/g, ""); // keeps only letters and numbers

  const guess = clean(answer);

  // plain "Nidoran" counts for either Nidoran (the data calls them nidoran-f and nidoran-m)
  const pokemon = room.validAnswers.find(
    (p) => clean(p.name) === guess || (guess === "nidoran" && p.name.startsWith("nidoran"))
  );
  if (!pokemon) return false;

  room.usedAnswers.add(pokemon.id); // can't be used again this game
  return true;
}

module.exports = {
  getPrompt,
  isCorrectAnswer,
};