import clickWav from "../assets/sounds/click.wav"

const clickSound = new Audio(clickWav)

function playClickSound(){

    const playingClickSound = () => {
        clickSound.currentTime = 0
        clickSound.play().catch((error) => console.log("Click Sound:", boom))
    }

    return { playingClickSound }

}

export default playClickSound