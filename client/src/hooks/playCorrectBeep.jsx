import correctWav from "../assets/sounds/correct.wav"

const correctSound = new Audio(correctWav)

function playCorrectBeep(){

    const playingCorrectBeep = () => {
        correctSound.currentTime = 0
        correctSound.play().catch((error) => console.log("Correct Beep:", error))
    }

    return { playingCorrectBeep }

}

export default playCorrectBeep