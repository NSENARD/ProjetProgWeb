// scripts/main.js

// Écrit à la main par Selim Boudehane
const containerManager = new ContainerManager()
containerManager.addContainer(new MainContainer())
containerManager.addContainer(new SkinsContainer())
containerManager.addContainer(new SettingsContainer())
containerManager.addContainer(new GameContainer())