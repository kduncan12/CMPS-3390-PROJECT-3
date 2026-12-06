// A player in a room, built from the data the server sends
export default class Player {
    constructor(data) {
      this.id = data.id;
      this.nickname = data.nickname;
      // lives only exist once a game has started
      this.lives = data.lives;
    }
  
    // a player is still in the game until their lives reach 0
    isAlive() {
      return this.lives === undefined || this.lives > 0;
    }
  }