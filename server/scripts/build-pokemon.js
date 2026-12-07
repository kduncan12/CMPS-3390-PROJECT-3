// Builds server/data/pokemon.json from PokeAPI (https://pokeapi.co).
// Run it once from the server folder:  node scripts/build-pokemon.js
// After that, the game only reads the saved file and never calls PokeAPI.
// Avoids rate limits and makes the game faster and more reliable.

const fs = require("fs/promises");
const path = require("path");

// Asks PokeAPI for one url and returns the JSON it sends back
async function getJSON(url) {
  const response = await fetch(url);

  // stop with a clear message if PokeAPI sends an error instead of data
  if (!response.ok) {
    throw new Error(`PokeAPI answered ${response.status} for ${url}`);
  }

  return response.json();
}

// PokeAPI links end with a number and a slash:
// "https://pokeapi.co/api/v2/pokemon-species/25/" -> 25
function getIdFromUrl(url) {
  const parts = url.split("/"); // [..., "pokemon-species", "25", ""]
  return Number(parts[parts.length - 2]);
}

async function main() {
  // Every Pokemon we find, stored by Pokedex number
  const pokemonById = new Map();

  // ---- Step 1: generations ----
  // Get the list of generations, then fetch all of them at the same time.
  // Promise.all waits until every request has finished.
  const generationList = await getJSON("https://pokeapi.co/api/v2/generation/?limit=100");
  const generations = await Promise.all(
    generationList.results.map((link) => getJSON(link.url))
  );

  // Each generation lists the species it introduced
  for (const generation of generations) {
    for (const species of generation.pokemon_species) {
      const id = getIdFromUrl(species.url);

      pokemonById.set(id, {
        id: id,
        name: species.name,
        types: [],
        gen: generation.id,
      });
    }
  }

  // ---- Step 2: types ----
  const typeList = await getJSON("https://pokeapi.co/api/v2/type/?limit=100");
  const types = await Promise.all(
    typeList.results.map((link) => getJSON(link.url))
  );

  // Each type lists every Pokemon that has it
  for (const type of types) {
    for (const entry of type.pokemon) {
      const pokemon = pokemonById.get(getIdFromUrl(entry.pokemon.url));

      // Megas and regional forms have their own numbers, so they aren't in the map: skip them
      if (pokemon) {
        // slot 1 is the main type, slot 2 is the second type
        pokemon.types[entry.slot - 1] = type.name;
      }
    }
  }

  // ---- Step 3: save the file ----
  const filePath = path.join(__dirname, "..", "data", "pokemon.json");

  // make the data folder if it doesn't exist yet
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  // one Pokemon per line keeps the file short and easy to read
  const lines = [];
  for (const pokemon of pokemonById.values()) {
    lines.push("  " + JSON.stringify(pokemon));
  }
  await fs.writeFile(filePath, "[\n" + lines.join(",\n") + "\n]\n");

  console.log(`Saved ${lines.length} Pokemon to data/pokemon.json`);
}

main();