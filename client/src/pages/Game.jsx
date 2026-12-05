import QuestionCard from "../components/QuestionCard"
import TakenAnswersBox from "../components/TakenAnswersBox"
import BombImg from "../assets/bomb.png"
import PlayerBubble from "../components/PlayerBubble"

const currentquestion = "Name a Pokemon starting with W"

const answers1 = ["wartortle", "wiglett", "wooper", "whimsur", "woobat"]

const answers2 = ["woolo", "wugtrio", "wynt", "whimsicott", "weepeinbellll", "whirpelepedee", "wiwpi"]

const maxLives = 5

const players = [
    { id: 1, nickname: "player1", isActivePlayer: false, isTurn: false, lastAnswer: "wooper", livesLeft: 3, maxLives: maxLives }, //red, no border, wooper
    { id: 2, nickname: "play2", isActivePlayer: true, isTurn: true, lastAnswer: "wugtrio", livesLeft: 2, maxLives: maxLives }, //yellow, border, wugtrio
    { id: 3, nickname: "playererr3", isActivePlayer: false, isTurn: false, lastAnswer: "wooloo", livesLeft: 1, maxLives: maxLives }, //dark, no border
    { id: 4, nickname: "playererr3", isActivePlayer: false, isTurn: false, lastAnswer: "wooloo", livesLeft: 4, maxLives: maxLives },
    { id: 5, nickname: "playererr3", isActivePlayer: false, isTurn: false, lastAnswer: "wooloo", livesLeft: 0, maxLives: maxLives },

    // id,   name               for player color        turn highlight    update bubble        if 0 turn dark  
]


function Game() {

    return (
        <>
        <div className="full">
            <div className="gameheader">
                <TakenAnswersBox answers={answers2}/>
                <QuestionCard question={currentquestion}/>
                <div className="headerspacer">
                </div>
            </div>
            

            <div className="bombsection">
                <div id="bomb">
                    <img src={BombImg} alt="bomb" />
                    <h1 id="time">30</h1>
                </div>
            </div>

            <div className="playersection">
                {players.map((player) => (
                    <PlayerBubble player={player} key={player.id}/>
                ))}
            </div>
        </div>
        </>
    )
}

export default Game