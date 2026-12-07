import errorWav from "../assets/sounds/error.wav"

const errorSound = new Audio(errorWav)

function playErrorSound(){

    const playingErrorSound = () => {
        errorSound.currentTime = 0
        errorSound.play().catch((error) => console.log("Error Sound:", error))
    }

    return { playingErrorSound }

}

export default playErrorSound