import RoomPlayerCard from "../components/RoomPlayerCard"

function Room() {

    const players = [
        { id: 1, nickname: "not u host", host: true, active: false }, //player who is the host, and not the current player
        { id: 2, nickname: "not u player", host: false, active: false }, //player who is Not host, and not the current player
        { id: 3, nickname: "u player", host: false, active: true }, //the current active player! who is a regular player and not the host
        { id: 4, nickname: "u host", host: true, active: true }, //the current active player, who is also the host!
    ]

    const settings = [ "Pokémon", "30 sec.", "3 total", "6 max."]
                    // theme, timer, lives, players

    function start_game(){
        alert("starting");
    };

    function disband_room(){
        alert("disbanding");
    }

    return (
        <>
            <div className="full">
                <div className="border_title">
                    <h4 className="center">Room Name Here</h4>
                    <h1 className="center">Room: CODE</h1>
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

                                {/* for host only */}
                                <div>
                                    <button className="redbutton" onClick={disband_room}>Disband Room</button>
                                    <button className="yellowbutton" onClick={start_game} >Start Game</button>
                                </div>

                            </div>
                        </div>
                    </div>

                    <div className="section">
                        <div className="center_box">
                            <h2>Connected Players</h2>
                            <div className="playerlist">

                                {players.map((player) => (
                                    <RoomPlayerCard player={player} key={player.id}/>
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