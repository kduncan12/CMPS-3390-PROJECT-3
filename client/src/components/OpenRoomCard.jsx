

function OpenRoomCard({room}){

    return <div className="roomcard">
        <p>{room.rname} by {room.host}</p>
        <p>{room.active}/{room.limit}</p>
    </div>
}

export default OpenRoomCard