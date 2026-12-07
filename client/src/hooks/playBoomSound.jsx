import boomWav from "../assets/sounds/boom.wav"

const boomSound = new Audio(boomWav)

function playBoomSound(){

    const playingBoomSound = () => {
        boomSound.currentTime = 0
        boomSound.play().catch((error) => console.log("Boom Sound:", error))
    }

    return { playingBoomSound }

}

export default playBoomSound