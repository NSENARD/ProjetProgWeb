// scripts/utils.js

// Écrit à la main par Baha Zlitni
function now(){
    return performance.now()
}

// Écrit à la main par Baha Zlitni
function sig(x) { 
    return 1/(1 + Math.exp(-x)) 
}

// Écrit à la main par Baha Zlitni
function clamp(min, value, max){
    return Math.max(min, Math.min(value, max))
}

// Écrit à la main par Baha Zlitni
function format(value, decimals = 0) {
    return Number(value).toFixed(decimals)
}

// Fourni par ChatGPT
function keyCodeToChar(code){
    return code.replace(/^(Key|Digit)/, "")
}

// Fourni par ChatGPT
function kebabToCamel(str){
    return str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
}

