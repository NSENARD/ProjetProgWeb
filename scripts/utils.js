function now(){
    return new Date().getTime();
}

function clamp(min, value, max){
    return Math.max(min, Math.min(value, max));
}

function randomItem(arr){
    return arr[Math.floor(Math.random()*arr.length)];
}

function format(value, decimals = 0) {
    return Number(value).toFixed(decimals);
}

function keyCodeToChar(code){
    return code.replace(/^(Key|Digit)/, "");
}