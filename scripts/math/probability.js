// Handmade
function randomItem(arr){
    return arr[Math.floor(Math.random()*arr.length)]
}

// Handmade: Loi uniforme
function U(a, b){
    return a + (b - a)*Math.random()
}

// Given by ChatGPT: Loi Normale
// We saw why 12, and why -6.
function N(mu = 0, sigma = 1){
    let sum = 0
    for(let i = 0; i < 12; i++)
        sum += Math.random()
    return mu + sigma*(sum - 6)
}
