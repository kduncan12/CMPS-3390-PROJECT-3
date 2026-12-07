import QuestionCard from "../components/QuestionCard"
import TakenAnswersBox from "../components/TakenAnswersBox"
import BombImg from "../assets/bomb.png"
import PlayerBubble from "../components/PlayerBubble"
import { useState, useEffect } from "react"
import { Navigate } from "react-router-dom"
import { useGame } from "../sockets/GameContext"

function Game() {
    // shared game info
    const { room, turn, myId, lastAnswers, takenAnswers, error } = useGame();

    // the current time, refreshed 5 times a second so the bomb countdown updates
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 200);
        return () => clearInterval(timer);
    }, []);

    // no room (for example the page was reloaded), so go back to the start screen
    if (!room) return <Navigate to="/" />;

    // seconds left on the bomb, counted down from the time the server sent
    const secondsLeft = turn ? Math.max(0, Math.ceil((turn.bombEndsAt - now) / 1000)) : 0;

    // players in the shape PlayerBubble expects
    const players = room.players.map((p) => ({
        id: p.id,
        nickname: p.nickname,
        isActivePlayer: p.id === myId,
        isTurn: turn ? turn.currentPlayer.id === p.id : false,
        lastAnswer: lastAnswers[p.id] || "",
        livesLeft: p.lives,
        maxLives: room.settings.lives,
    }));

    return (
        <>
            <div className="full">
                <div className="gameheader">
                    <TakenAnswersBox answers={takenAnswers} />
                    <QuestionCard question={turn ? turn.prompt : ""} />
                    <div className="headerspacer">
                    </div>
                </div>


                <div className="bombsection">
                    <div id="bomb">
                        <img src={BombImg} alt="bomb" />
                        <h1 id="time">{secondsLeft}</h1>
                    </div>
                    {/* error from the server, like answering out of turn */}
                    {error && <p className="error_text top">{error}</p>}
                </div>

                <div className="playersection">
                    {players.map((player) => (
                        <PlayerBubble player={player} key={player.id} />
                    ))}
                </div>
            </div>
        </>
    )
}

export default Game