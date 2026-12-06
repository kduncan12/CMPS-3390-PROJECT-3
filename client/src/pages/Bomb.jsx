import { useState, useEffect } from "react"
import { Navigate } from "react-router-dom"
import { useGame } from "../sockets/GameContext"

function Bomb() {

    // shared game info and actions
    const { room, myId, winner, nextGameAt, startGame, leaveRoom, error } = useGame();

    // the current time, refreshed 5 times a second so the countdown updates
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 200);
        return () => clearInterval(timer);
    }, []);

    // no room (for example the page was reloaded), so go back to the start screen
    if (!room) return <Navigate to="/" />;

    // is this player the host, seconds until the next game, and who won
    const isHost = room.host === myId;
    const secondsLeft = nextGameAt ? Math.max(0, Math.ceil((nextGameAt - now) / 1000)) : 0;
    const winnerName = winner ? winner.nickname : "nobody";

    return (
        <>
            <div className="full center">

                <div className="container_med">
                    <div className="inner_border">

                        <h1>Game Over!</h1>
                        <h4>The Winner Is...</h4>
                        <h1 className="blue_text">{winnerName}</h1>

                        <div>
                            <button className="redbutton" onClick={leaveRoom}>Leave Room</button>
                            {/* host can skip the wait and start right away */}
                            {isHost && (
                                <button className="yellowbutton" onClick={startGame}>Start Again ({secondsLeft}s)</button>
                            )}
                        </div>

                        {/* everyone else just sees the countdown */}
                        {!isHost && <p>Next game in {secondsLeft}s</p>}

                        {/* error from the server */}
                        {error && <p style={{ color: "red" }}>{error}</p>}

                    </div>
                </div>
            </div>
        </>
    )
}

export default Bomb