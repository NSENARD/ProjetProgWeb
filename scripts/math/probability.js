// scripts/math/probability.js

// Écrit à la main par Baha Zlitni (méthode classique pour la loi uniforme)
function U(a, b){
    return a + (b - a)*Math.random()
}

// Écrit à la main par Baha Zlitni (méthode classique pour la loi uniforme discrète)
function Ud(a, b){
    return Math.floor(a + (b + 1 - a)*Math.random())
}

// Écrit à la main par Baha Zlitni (méthode classique pour un tirage uniforme)
function Uitem(arr){
    return arr[Math.floor(Math.random()*arr.length)]
}

// Écrit à la main par Baha Zlitni et Senard Noé (méthode classique pour la loi normale)
// Cette méthode permet d'approcher la loi normale en additionnant des variables de loi uniforme.
function N(mu = 0, sigma = 1){
    let sum = 0
    for(let i = 0; i < 12; i++)
        sum += Math.random()
    return mu + sigma*(sum - 6)
}
