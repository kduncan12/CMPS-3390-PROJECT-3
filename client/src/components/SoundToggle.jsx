const isSoundOn = localStorage.getItem("sound")

function SoundToggle(){
    return(

        <button id="sound_toggle" onClick={click_toggle}>
            <h4>♫</h4>
        </button>
    )
}

export default SoundToggle