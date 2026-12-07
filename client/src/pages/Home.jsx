import OpenRoomCard from "../components/OpenRoomCard"
import { useState } from "react"
import { useGame } from "../sockets/GameContext"
import SoundToggle from "../components/SoundToggle"


function Home() {
    const rooms = [
        { id: 1, rname: "roomname1", host: "host1", active: 1, limit: 6 },
        { id: 2, rname: "roomname2", host: "host2", active: 2, limit: 5 },
        { id: 3, rname: "roomname3", host: "host3", active: 3, limit: 4 },
    ]

    // shared game actions and the latest error message
    const { createRoom, joinRoom, error } = useGame();

    // what the player has typed in the boxes
    const [nickname, setNickname] = useState("");
    const [roomName, setRoomName] = useState("");
    const [roomCode, setRoomCode] = useState("");

    // create a room, then the server answers and the app moves to the lobby
    function room_new(event) {
        event.preventDefault();
        createRoom(nickname, roomName);
    };

    // join a room with the code the player typed
    function room_join(event) {
        event.preventDefault();
        joinRoom(roomCode, nickname);
    };

    return (
        <>
        <div className="main">
            <div className="section">
                <h1 className="center">Open Rooms</h1>

                {rooms.map((room) => (
                    <div>
                        <div>
                            <OpenRoomCard room={room} key={room.id} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="section">
                <h3 className="right">Gamenamehere</h3>

                <div className="input_oneline">
                    <label>Player</label>
                    <input type="text" name="playername" id="playername" placeholder="Your Name..." value={nickname} onChange={(e) => setNickname(e.target.value)} />
                </div>
                
                {/* error from the server, like a wrong room code */}
                {error && <p className="error_text top">{error}</p>}

                <h2 className="center">Create Room</h2>
                <div className="container_med">
                    <div className="inner_border">

                        <form onSubmit={room_new}>
                            <div className="input_twoline">
                                <label>Room Name</label>
                                <input type="text" name="roomname" id="roomname" placeholder="Your Room..." value={roomName} onChange={(e) => setRoomName(e.target.value)} />
                            </div>

                            <button type="submit" className="redbutton">Start!</button>
                        </form>

                    </div>
                </div>


                <h2 className="center">Join Room</h2>

                <div className="container_med">
                    <div className="inner_border">

                        <form onSubmit={room_join}>
                            <div className="input_twoline">
                                <label>Room Code</label>
                                <input type="text" name="roomcode" id="roomcode" placeholder="Friend's Room..." value={roomCode} onChange={(e) => setRoomCode(e.target.value)} />
                            </div>

                            <button className="yellowbutton">Join!</button>
                        </form>

                    </div>

                </div>



            </div>
        </div>
        </>
    )
}

export default Home