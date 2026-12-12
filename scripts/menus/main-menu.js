const playButton = document.getElementById("main-menu.play-button");
const settingsButton = document.getElementById("main-menu.settings-button");
const exitButton = document.getElementById("main-menu.exit-button");
const mainMenu = document.getElementById("main-menu");
const backButton = document.getElementById("settings-menu.back-button");
const settingsMenu = document.getElementById("settings-menu");
const hotKeysButton = document.getElementById("hot-keys");
const HotkeysMenu = document.getElementById("hot-keys-menu");
const hotKeysBackButton = document.getElementById("hot-keys.back-button");

const touches = {
    haut: "KeyW",
    bas: "KeyS",
    gauche: "KeyA",
    droite: "KeyD",
    tirer: "Space"
};

playButton.addEventListener("click", () => {
    mainMenu.style.display = "none";
    const game = new Game();
    game.startGame();
});

settingsButton.addEventListener("click", () => {
    mainMenu.style.display = "none";
    settingsMenu.style.display = "block";
})

backButton.addEventListener("click", () => {
    settingsMenu.style.display = "none";
    mainMenu.style.display = "flex";
})

hotKeysButton.addEventListener("click", () => {
    settingsMenu.style.display = "none";
    HotkeysMenu.style.display = "grid";
})

hotKeysBackButton.addEventListener("click", () => {
    HotkeysMenu.style.display = "none";
    settingsMenu.style.display = "block";
})

document.querySelectorAll(".hot-keys-menu-buttons").forEach(input => {
    input.addEventListener("keydown", (e) => {
        e.preventDefault();          
        input.value = e.code;        
        touches[input.id] = e.code; 
    });
});

exitButton.addEventListener("click", () => {
    window.close();
})