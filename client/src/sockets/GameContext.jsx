import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import socket from "./socket";
import { nicknameError, roomNameError, roomCodeError, answerError } from "./validate";
import Room from "../models/Room";

import playCorrectBeep from "../hooks/playCorrectBeep";
import playErrorSound from "../hooks/playErrorSound";
import playClickSound from "../hooks/playClickSound";
import playBoomSound from "../hooks/playBoomSound";

const { playingCorrectBeep } = playCorrectBeep();
const { playingErrorSound } = playErrorSound();
const { playingClickSound } = playClickSound();
const { playingBoomSound } = playBoomSound();

// The shared box that every page reads from
const GameContext = createContext(null);

export function GameProvider({ children }) {
  const navigate = useNavigate();

  // Everything the pages need to show
  const [myId, setMyId] = useState(socket.id || null);
  const [room, setRoom] = useState(null);
  const [turn, setTurn] = useState(null);
  const [lastAnswers, setLastAnswers] = useState({});
  const [takenAnswers, setTakenAnswers] = useState([]);
  const [winner, setWinner] = useState(null);
  const [nextGameAt, setNextGameAt] = useState(null);
  const [error, setError] = useState("");

  // Clears the game info when you leave a room or the room closes
  const clearGame = useCallback(() => {
    setRoom(null);
    setTurn(null);
    setLastAnswers({});
    setTakenAnswers([]);
    setWinner(null);
    setNextGameAt(null);
  }, []);

  // Listens to every server event once, no matter which page is open
  useEffect(() => {
    // Remember our own id so pages can tell which player is "you"
    function onConnect() {
      setMyId(socket.id);
    }

    // Keep the room up to date, and go to the lobby whenever the room is waiting
    function onRoomUpdate(data) {
      const newRoom = new Room(data);
      setRoom(newRoom);
      if (newRoom.isWaiting() && window.location.pathname !== "/room") {
        navigate("/room");
      }
    }

    // New game: clear the old answers and go to the game screen
    function onGameStarted() {
      setTakenAnswers([]);
      setLastAnswers({});
      setWinner(null);
      setNextGameAt(null);
      navigate("/play");
    }

    // New turn: save whose turn it is, the prompt, and when the bomb will explode
    function onTurnUpdate(data) {
      setTurn({
        currentPlayer: data.currentPlayer,
        prompt: data.prompt,
        bombEndsAt: Date.now() + data.timeLeftMs,
      });
    }

    // Remember each player's last answer, and the correct ones for the answered list
    function onAnswerResult(data) {
      setLastAnswers((old) => ({ ...old, [data.player.id]: data.answer }));
      if (data.correct) {
        setTakenAnswers((old) => [...old, data.answer]);
        playingCorrectBeep(); // good beep played if answer is valid
      } else {
        playingErrorSound(); // error sound is played if answer is not valid
      }
    }

    // Play the explosion sound when a player loses a life
    function onLifeLost() {
      playingBoomSound();
    }

    // Game over: save the winner and when the next game starts, then show the winner screen
    function onGameOver(data) {
      setWinner(data.winner);
      setNextGameAt(Date.now() + data.nextGameIn * 1000);
      navigate("/bomb");
    }

    // The host closed the room: clear everything and go back to the start screen
    function onRoomClosed() {
      clearGame();
      setError("The host closed the room.");
      navigate("/");
    }

    // Errors from the server (wrong code, room full, not your turn, and so on)
    function onErrorMessage(data) {
      setError(data.message);
    }

    socket.on("connect", onConnect);
    socket.on("room-update", onRoomUpdate);
    socket.on("game-started", onGameStarted);
    socket.on("turn-update", onTurnUpdate);
    socket.on("answer-result", onAnswerResult);
    socket.on("life-lost", onLifeLost);
    socket.on("game-over", onGameOver);
    socket.on("room-closed", onRoomClosed);
    socket.on("error-message", onErrorMessage);

    // Stop listening when the provider goes away
    return () => {
      socket.off("connect", onConnect);
      socket.off("room-update", onRoomUpdate);
      socket.off("game-started", onGameStarted);
      socket.off("turn-update", onTurnUpdate);
      socket.off("answer-result", onAnswerResult);
      socket.off("life-lost", onLifeLost);
      socket.off("game-over", onGameOver);
      socket.off("room-closed", onRoomClosed);
      socket.off("error-message", onErrorMessage);
    };
  }, [navigate, clearGame]);

  // Actions the pages can call (each one sends an event to the server)
  function createRoom(nickname, roomName) {
    // Check the input first, and only send it if it looks valid
    const problem = nicknameError(nickname) || roomNameError(roomName);
    if (problem) {
      setError(problem);
      return;
    }

    playingClickSound();
    setError("");
    socket.emit("create-room", { nickname, roomName, topic: "pokemon" });
  }

  function joinRoom(roomCode, nickname) {
    const problem = nicknameError(nickname) || roomCodeError(roomCode);
    if (problem) {
      setError(problem);
      return;
    }

    playingClickSound();
    setError("");
    socket.emit("join-room", { roomCode, nickname });
  }

  function startGame() {
    playingClickSound();
    setError("");
    socket.emit("start-game");
  }

  function submitAnswer(answer) {
    const problem = answerError(answer);
    if (problem) {
      setError(problem);
      return;
    }

    setError("");
    socket.emit("submit-answer", { answer });
  }

  function leaveRoom() {
    playingClickSound();
    socket.emit("leave-room");
    clearGame();
    navigate("/");
  }

  function disbandRoom() {
    playingClickSound();
    socket.emit("disband-room");
  }

  // Everything the pages are allowed to use
  const value = {
    myId,
    room,
    turn,
    lastAnswers,
    takenAnswers,
    winner,
    nextGameAt,
    error,
    createRoom,
    joinRoom,
    startGame,
    submitAnswer,
    leaveRoom,
    disbandRoom,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

// Pages call this to read the shared game info and actions
// eslint-disable-next-line react-refresh/only-export-components
export function useGame() {
  return useContext(GameContext);
}