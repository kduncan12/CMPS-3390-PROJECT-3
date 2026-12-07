import OpenRoomCard from "../components/OpenRoomCard"
import { useState, useEffect } from "react"
import { useGame } from "../sockets/GameContext"
import SoundToggle from "../components/SoundToggle"


function Home() {
    // the open rooms shown on the left, loaded from the server
    const [rooms, setRooms] = useState([]);

    // load the open rooms now, then again every 3 seconds so new rooms show up
    useEffect(() => {
        function loadRooms() {
            fetch(`http://${window.location.hostname}:3000/rooms`)
                .then((res) => res.json())
                // reshape the server data into what OpenRoomCard expects
                .then((data) => setRooms(data.map((r) => ({
                    id: r.code,
                    code: r.code,
                    rname: r.name,
                    host: r.host,
                    active: r.players,
                    limit: r.maxPlayers,
                }))))
                .catch(() => { });
        }

        loadRooms();
        const timer = setInterval(loadRooms, 3000);
        return () => clearInterval(timer);
    }, []);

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
                        <div key={room.id} onClick={() => joinRoom(room.code, nickname)}>
                            <div>
                                <OpenRoomCard room={room} />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="section">
                    <h3 className="right">Bomb Rush</h3>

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