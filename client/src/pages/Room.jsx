import RoomPlayerCard from "../components/RoomPlayerCard"
import { Navigate } from "react-router-dom"
import { useGame } from "../sockets/GameContext"

function Room() {

    // shared game info and actions
    const { room, myId, startGame, leaveRoom, disbandRoom, error } = useGame();

    // no room (for example the page was reloaded), so go back to the start screen
    if (!room) return <Navigate to="/" />;

    // is this player the host
    const isHost = room.host === myId;

    // players in the shape RoomPlayerCard expects (host and "you" flags)
    const players = room.players.map((p) => ({
        id: p.id,
        nickname: p.nickname,
        host: p.id === room.host,
        active: p.id === myId,
    }));

    // theme, timer, lives, players
    const settings = [
        room.topic === "pokemon" ? "Pokémon" : room.topic,
        "10-30 sec.",
        room.settings.lives + " total",
        room.settings.maxPlayers + " max.",
    ];

    return (
        <>
            <div className="full">
                <div className="border_title">
                    <h4 className="center">{room.name}</h4>
                    <h1 className="center">Room: {room.code}</h1>
                </div>

                <div className="main">

                    <div className="section">
                        <div className="container_med">
                            <div className="inner_border">

                                <div className="double">

                                    <div className="left half">
                                        <h4>Theme</h4>
                                        <h4>Timer</h4>
                                        <h4>Lives</h4>
                                        <h4>Players</h4>
                                    </div>

                                    <div className="right half">
                                        <h4>{settings[0]}</h4>
                                        <h4>{settings[1]}</h4>
                                        <h4>{settings[2]}</h4>
                                        <h4>{settings[3]}</h4>
                                    </div>

                                </div>

                                {/* host gets Disband and Start, everyone else gets Leave */}
                                {isHost ? (
                                    <div>
                                        <button className="redbutton" onClick={disbandRoom}>Disband Room</button>
                                        <button className="yellowbutton" onClick={startGame}>Start Game</button>
                                    </div>
                                ) : (
                                    <div>
                                        <button className="redbutton" onClick={leaveRoom}>Leave Room</button>
                                    </div>
                                )}
                                {/* error from the server, like needing 2 players */}
                                {error && <p style={{ color: "red" }}>{error}</p>}

                            </div>
                        </div>
                    </div>

                    <div className="section">
                        <div className="center_box">
                            <h2>Connected Players</h2>
                            <div className="playerlist">

                                {players.map((player) => (
                                    <RoomPlayerCard player={player} key={player.id} />
                                ))}

                            </div>
                        </div>
                    </div>

                </div>


            </div>
        </>
    )
}

export default Room