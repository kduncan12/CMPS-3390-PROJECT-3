import AliveHeart from "../assets/alive_heart.png"
import DeadHeart from "../assets/dead_heart.png"


function PlayerBubble( {player} ) {

    const lostlives = player.maxLives - player.livesLeft

    if( player.livesLeft > 0){
        return (
            <>
                <div className="bubble_box">
                    
                    {/* answer bubble */}
                    <div className={`
                    ${ (player.isActivePlayer && player.isTurn) ? "hide" : "speech_bubble" } `}>
                        <h4>{player.lastAnswer}</h4>
                    </div>

                    {/* input bubble */}
                    <div className={`
                    ${ (player.isActivePlayer && player.isTurn) ? "answer_bubble" : "hide" } `}>
                        <input type="text" className="input_bubble" placeholder="Answer Quick!" autoFocus/>
                    </div>
                    
                    {/* name bubble */}
                    <div className={`
                            ${"name_bubble"}
                            ${player.isActivePlayer ? " active_playerbubble": ""}
                            ${player.isTurn ? " turn_playerbubble": ""}
                        `}
                    >
                        <h4>{player.nickname}</h4>
                    </div>

                    {/* lives bubble */}
                    <div className="lives_bubble">

                        {...Array(player.livesLeft).keys().map((heart) => (
                            <div className="life_icon">
                                <img src={AliveHeart} alt="red heart"/>
                            </div>
                        ))}

                        {...Array(lostlives).keys().map((heart) => (
                            <div className="life_icon">
                                <img src={DeadHeart} alt="red heart"/>
                            </div>
                        ))}


                    </div>
                    
                </div>
            </> 
        )
    }

    if( player.livesLeft == 0){
        return (
            <>
                <div className="bubble_box">

                    <div className="speech_bubble">
                        <h4 className="faded_answer">{player.lastAnswer}</h4>
                    </div>

                    <div className="name_bubble dead_playerbubble">
                        <h4>{player.nickname}</h4>
                    </div>

                    <div className="lives_bubble">
                        {...Array(lostlives).keys().map((heart) => (
                            <div className="life_icon">
                                <img src={DeadHeart} alt="red heart"/>
                            </div>
                        ))}
                    </div>


                </div>
                
            </> 
        )
    }
    
}

export default PlayerBubble