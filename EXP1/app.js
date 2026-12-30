const EventEmitter = require('events');

const myEmitter = new EventEmitter();

myEmitter.on('greet', () => {
    console.log("Hello Nandini!");
});

myEmitter.on('exit', () => {
    console.log("Goodbye!");
});

myEmitter.emit('greet');
myEmitter.emit('exit');

const button = new EventEmitter();

button.on('click', () => {
    console.log("Button clicked!");
});

button.on('mouseover', () => {
    console.log("Mouse over button!");
});

button.emit('click');
button.emit('mouseover');

console.log("Start");

setTimeout(() => {
    console.log("Set Timeout");
}, 0);

setImmediate(() => {
    console.log("Set Immediate");
});

process.nextTick(() => {
    console.log("Next Tick");
});

console.log("End");