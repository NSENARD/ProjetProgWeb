const playButton = document.getElementById("main-menu.play-button");
const settingsButton = document.getElementById("main-menu.settings-button");
const exitButton = document.getElementById("main-menu.exit-button");
const mainMenu = document.getElementById("main-menu");

playButton.addEventListener("click", () => {
    mainMenu.style.display = "none";
    const game = new Game();
    game.startGame();
});