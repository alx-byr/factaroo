const kangaroo = document.getElementById("hop-kangaroo");
const stage = document.querySelector(".hop-stage");
const playButton = document.getElementById("hop-play");

function playHop() {
    stage.classList.remove("is-hopping");
    void stage.offsetWidth;
    stage.classList.add("is-hopping");
}

if (kangaroo && playButton) {
    playButton.addEventListener("click", playHop);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion) {
        window.addEventListener("load", playHop);
    }
}
