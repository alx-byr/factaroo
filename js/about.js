// Bewegungsmarke: Känguru hüpft (ca. 1,5 s, ohne Ton)
const kangaroo = document.getElementById("hop-kangaroo");
const stage = document.querySelector(".hop-stage");
const playButton = document.getElementById("hop-play");

function playHop() {
    stage.classList.remove("is-hopping");
    void stage.offsetWidth; // Neustart der CSS-Animation erzwingen
    stage.classList.add("is-hopping");
}

if (kangaroo && playButton) {
    playButton.addEventListener("click", playHop);

    // Einmal automatisch abspielen – aber nicht, wenn im System "Bewegung reduzieren" aktiv ist
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion) {
        window.addEventListener("load", playHop);
    }
}
