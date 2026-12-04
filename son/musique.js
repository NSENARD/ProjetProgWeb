const musique = document.getElementById('musique');

window.addEventListener('click', () => musique.play(), { once: true });

musique.volume = 0.4;
