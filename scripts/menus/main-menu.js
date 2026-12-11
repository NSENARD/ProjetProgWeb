const playButton = document.getElementById("main-menu.play-button");
const settingsButton = document.getElementById("main-menu.settings-button");
const exitButton = document.getElementById("main-menu.exit-button");
const mainMenu = document.getElementById("main-menu");
const backButton = document.getElementById("settings-menu.back-button");
const settingsMenu = document.getElementById("settings-menu");
const hotKeysButton = document.getElementById("hot-keys");
const HotkeysMenu = document.getElementById("hot-keys");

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
    HotkeysMenu.style.display = "block";
})