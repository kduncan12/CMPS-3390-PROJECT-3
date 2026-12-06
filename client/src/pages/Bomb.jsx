function Bomb(){

    const winnerName = "player34"
    return(
        <>
            <div className="full center">

                        <div className="container_med">
                            <div className="inner_border">

                                <h1>Game Over!</h1>
                                <h4>The Winner Is...</h4>
                                <h1 className="blue_text">{winnerName}</h1>

                                <div>
                                    <button className="redbutton">Leave Room</button>
                                    {/* for host only */}
                                    <button className="yellowbutton">Start Again</button>
                                </div>

                            </div>
                        </div>
            </div>
        </>
    )
}

export default Bomb