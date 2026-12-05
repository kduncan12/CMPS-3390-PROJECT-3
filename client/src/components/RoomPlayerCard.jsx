function RoomPlayerCard({player}) {
    

    if(player.host && !player.active){
        return (
            <p id="host">{player.nickname}</p>
        )
    }

    if(player.host && player.active){
        return (
            <p id="host" className="active">{player.nickname}</p>
        )
    }

    if(!player.host && !player.active){
        return (
            <p className="player">{player.nickname}</p>
        )
    }

    if(!player.host && player.active){
        return (
            <p className="player active">{player.nickname}</p>
        )
    }

}

export default RoomPlayerCard