# Bomb Rush

A real-time multiplayer word game inspired by Bomb Party. Players join a room, take turns answering Pokémon prompts before the bomb explodes, and the last player standing wins.

CMPS 3390 – Project 3, Fall 2026
Team: Jaqui, Ibran, Kyle

## Tools

- Frontend: React with Vite
- Backend: Node.js with Express
- Real-time: Socket.IO
- Data: PokéAPI

## How to run it

You need Node.js (version 20 or newer) and Git.

1. Clone the repo and go into the folder:

```bash
git clone <repo-url>
cd <repo-folder>
```

2. Start the server (first terminal):

```bash
cd server
npm install
npm run dev
```

You should see "Server listening on port 3000".

3. Start the client (second terminal):

```bash
cd client
npm install
npm run dev
```

4. Open the link it prints, usually http://localhost:5173 (use this one, not the server's).

## How to play with more than one player

Open the same link in a second browser window (an incognito window works well). Each window counts as a separate player.

1. In the first window, type a name and a room name, then click Start! to create a room.
2. In the second window, type a different name, then click the room in the list (or enter the room code) to join.
3. The host clicks Start Game.
4. On your turn, type an answer and press Enter. A wrong answer lets you try again. If the bomb explodes, you lose a life.
5. The last player with lives wins, and the next game starts automatically.

Note: refreshing the page takes you out of the room.

## Pokémon data

The game reads its Pokémon list from `server/data/pokemon.json`. If that file is missing, build it once (needs internet):

```bash
cd server
node scripts/build-pokemon.js
```

## Project layout

- `client/` – the React app (pages, components, and the Socket.IO connection)
- `server/` – the Node server (rooms, game rules, bomb timer, and Socket.IO events)
