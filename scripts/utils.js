// Handmade
function now(){
    return performance.now()
}

// Handmade
function clamp(min, value, max){
    return Math.max(min, Math.min(value, max))
}

// Handmade
function format(value, decimals = 0) {
    return Number(value).toFixed(decimals)
}

// Given by ChatGPT
function keyCodeToChar(code){
    return code.replace(/^(Key|Digit)/, "")
}

// Given by ChatGPT
function kebabToCamel(str){
    return str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
}