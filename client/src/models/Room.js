import Player from "./Player";

// A room, built from the data the server sends in room-update
export default class Room {
  constructor(data) {
    this.code = data.code;
    this.name = data.name;
    // the host's player id
    this.host = data.host;
    this.topic = data.topic;
    this.settings = data.settings;
    this.status = data.status;
    // turn the plain player data into Player objects
    this.players = data.players.map((p) => new Player(p));
  }

  // is this player id the host
  isHost(playerId) {
    return this.host === playerId;
  }

  // find a player by id
  getPlayer(playerId) {
    return this.players.find((p) => p.id === playerId);
  }

  // has the game not started yet
  isWaiting() {
    return this.status === "waiting";
  }

  // players who still have lives
  alivePlayers() {
    return this.players.filter((p) => p.isAlive());
  }
}