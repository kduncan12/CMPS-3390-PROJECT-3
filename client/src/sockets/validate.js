// Client-side checks, run before anything is sent to the server (the server checks again)
// Each function returns an error message, or an empty string if the input is fine

// nickname must be 1-15 characters
export function nicknameError(nickname) {
    const name = nickname.trim();
    if (name.length < 1 || name.length > 15) return "Nickname must be 1-15 characters.";
    return "";
  }
  
  // room name must be 1-20 characters
  export function roomNameError(roomName) {
    const name = roomName.trim();
    if (name.length < 1 || name.length > 20) return "Room name must be 1-20 characters.";
    return "";
  }
  
  // room code must be 4 letters
  export function roomCodeError(roomCode) {
    if (!/^[A-Za-z]{4}$/.test(roomCode.trim())) return "Room code must be 4 letters.";
    return "";
  }
  
  // answer must be 1-30 characters
  export function answerError(answer) {
    const text = answer.trim();
    if (text.length < 1 || text.length > 30) return "Answer must be 1-30 characters.";
    return "";
  }