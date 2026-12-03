import OpenRoomCard from "../components/OpenRoomCard"

function Home() {
    const rooms = [
        { id: 1, rname: "roomname1", host: "host1", active: 1, limit: 6 },
        { id: 2, rname: "roomname2", host: "host2", active: 2, limit: 5 },
        { id: 3, rname: "roomname3", host: "host3", active: 3, limit: 4 },
    ]
    
    function room_new() {
        alert("hosting");
    };

    function room_join() {
        alert("joining");
    };

    return (
        <div className="main">
            <div className="section">
                <h1 className="center">Open Rooms</h1>

                {rooms.map((room) => (
                    <div onClick={room_join}>
                    <OpenRoomCard room={room} key={room.id}/>
                    </div>
                ))}
            </div>

            <div className = "section">
                <h3 className="right">Gamenamehere</h3>
                
                <div className="input_oneline">
                    <label>Player</label>
                    <input type="text" name="playername" id="playername" placeholder="Your Name..."/>
                </div>

                <h1 className="center">Create Room</h1>
                <div className="container_med">

                    <form onSubmit={room_new}>
                        <div className="input_twoline">
                        <label>Room Name</label>
                        <input type="text" name="roomname" id="roomname" placeholder="Your Room..."/>
                        </div>
                
                        <button type="submit" className="redbutton">Start!</button>
                    </form>
                </div>

                <h1 className="center">Join Room</h1>

                <div className="container_med">
                    <form onSubmit={room_join}>
                        <div className="input_twoline">
                        <label>Room Code</label>
                        <input type="text" name="roomname" id="roomname" placeholder="Friend's Room..."/>
                        </div>
                
                        <button className="redbutton">Join!</button>
                    </form>
                    
                </div>



            </div>
        </div>
    )
}

export default Home