// "The infinite monkey theorem states that a monkey hitting keys
// independently and at random on a typewriter keyboard for an
// infinite amount of time will almost surely type any given text,
// including the complete works of William Shakespeare."
// https://en.wikipedia.org/wiki/Infinite_monkey_theorem

// This is a small demonstration of the theorem using just one monkey to write the prologue of Romeo & Juliette
// Took a few creative liberties to make it actually possible to finish
// such as backspacing instead of starting over, and limiting which keys the monkey can type

// Canvas settings
const canvasWidth = 600;
const canvasHeight = 700;

// Font and layout settings
const fontSize = 18;
const lineHeight = 22;

// Initialize preload variables
let monkey1;
let monkey2;
let monkey3;
let prevMonkey;
let monkey;
let typingSound;
let bellSound;
let bg;

// Array to track characters typed so far
// Main state of program
let typedChars = [];

// Controls the typing speed in frames
let typingDelay = 15;

// Tracks the last frame a character was typed
let lastFrame = 0;

// Stops the typing animation once the full text has been typed
let animationDone = false;

// Dialog box object
// Stores the position, size, padding, and fill color of the box that surrounds the text
let box = {
  x: canvasWidth / 2,
  y: 200,
  width: canvasWidth - 50,
  height: canvasHeight / 2,
  padding: 10,
  bg: "#fff7ff",
  stokeColor: "#d9d3d9"
};

// Preload all media assets
// monkey variable controls which frame the monkey is currently on
// starts at monkey1 by default
// monkey 2 is only used at the end
function preload() {
  // monkey sprites and background image
  // created by my amazing girlfriend
  monkey1 = loadImage("monkey1.png");
  monkey2 = loadImage("monkey2.png")
  monkey3 = loadImage("monkey3.png");
  monkey = monkey1;
  typingSound = loadSound("typing.mp3");
  bellSound = loadSound("bell.mp3");
  bg = loadImage("monkey_background.png");
}

// Array of characters available for the typewriter simulation
// designed to mimic the keys available on a standard typewriter
// took some creative liberties to remove unused punctuation and capital letters
const typewriterChars = [
  "a","b","c","d","e","f","g","h","i","j","k","l","m",
  "n","o","p","q","r","s","t","u","v","w","x","y","z",
  "1","2","3","4","5","6","7","8","9","0",
  ".", ",", "?", "!", ":", ";", "-", "(", ")", "'", "\"",
  " ", "\n"
];

// The prologue text to be simulated by the typewriter
// stored as a single string with line breaks, to be split later for multi-line display
// prologue of romeo & juliette selected to simulate infinite monkey problem while still limiting it to the canvas confines
const prologue = `Two households, both alike in dignity
(In fair Verona, where we lay our scene),
From ancient grudge break to new mutiny,
Where civil blood makes civil hands unclean.
From forth the fatal loins of these two foes
A pair of star-crossed lovers take their life;
Whose misadventured piteous overthrows
Doth with their death bury their parents’ strife.
The fearful passage of their death-marked love
And the continuance of their parents’ rage,
Which, but their children’s end, naught could remove,
Is now the two hours’ traffic of our stage;
The which, if you with patient ears attend,
What here shall miss, our toil shall strive to mend`;

// Setup function for p5.js
// Initializes canvas and text properties
function setup() {
  createCanvas(canvasWidth, canvasHeight);

  // Use a typewriter-style font for visual effect
  textFont("Special Elite");
  textSize(fontSize);

  // Center text horizontally and draw from the top vertically
  textAlign(CENTER, TOP);
  
  // starts the typing sound
  // continues until typing animationDone = true
  // i wanted to have it line up perfectly with the actual typing,
  // but it wouldn't have the smooth, varied typing effect
  typingSound.loop();
}

// Debug function to complete the animation on mouse click
function mouseClicked() {
  typedChars = prologue.toLowerCase().split();
  complete();
}

// Called when the prologue string has been successfully typed
// or when the debug function is called
function complete() {
  animationDone = true;
  typingSound.stop();
  monkey = monkey2;
}

// Simulate a typewriter randomly guessing the next character
function typeRandom() {
  // Skip typing if animation is done or not enough frames have passed
  // using frame delay to simulate a typing effect
  if (animationDone || frameCount - lastFrame < typingDelay) return;
  lastFrame = frameCount;
  
  // changes the monkey sprite
  updateMonkey()
  
  // Remove the last character if it was incorrect
  if (typedChars.length > 0) {
    const lastTyped = typedChars[typedChars.length - 1];
    const targetChar = prologue[typedChars.length - 1]?.toLowerCase();
    if (lastTyped !== targetChar) {
      typedChars.pop();
    }
  }

  // Add a new random character
  const nextIndex = typedChars.length;
  const nextTarget = prologue[nextIndex]?.toLowerCase();
  if (nextTarget) {
    randomChar = random(typewriterChars);
    
    // Play a bell sound whenever the enter key is pressed
    // I was hoping to make it play only when the line is actually finished, but I'd have to completely redo the drawLines function
    if (randomChar == "\n") {
      bellSound.play()
    }
    
    typedChars.push(randomChar);
  }

  // Check if the typed text matches the target
  // If so, stop the animation
  if (typedChars.join("") === prologue.toLowerCase()) {
    complete()
  }
}


function drawBox() {
  fill(box.bg);
  stroke(box.stokeColor);
  strokeWeight(2);     // Make the border visible
  rectMode(CENTER); // align by center instead of corner
  rect(box.x, box.y, box.width, box.height, 10);
}

function updateMonkey() {
  // if animation is done, monkey has both hands on typewriter
  if (animationDone) {
    monkey = monkey2;
  }
  // if animation is still going and previous monkey frame was monkey1,
  // set it to monkey3
  else if (prevMonkey == monkey1) {
    monkey = monkey3;
  }
  // if animation is still going and previous monkey frame was not monkey1, set it to monkey1
  else {
    monkey = monkey1;
  }
  
  // save current monkey frame to the prevMonkey variable for next iteration
  prevMonkey = monkey;
}

// Makes the line breaks in the text box match the line breaks in the prologue text
function drawLines(charsArray, x, y, spacing) {
  // Convert the array of characters into a single string
  const textStr = charsArray.join("");

  // Split the string into an array of lines by looking for newline characters
  const lines = textStr.split("\n");

  // Loop through each line and draw it on the canvas
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Draw the text at the given x position and y offset for each line
    noStroke();
    fill("#473c47");
    text(line, x, y + i * spacing);
  }
}

// Main p5.js draw loop
// Updates typing, box size, and draws everything on the canvas
function draw() {
  // for some reason the background function was causing issues here
  // so instead I just made an image and put it in the back
  image(bg, canvasWidth/2, canvasHeight/2, canvasWidth, canvasHeight);
  
  typeRandom();         // Step typewriter simulation

  drawBox();            // Draw the box on canvas

  imageMode(CENTER);
  image(monkey, canvasWidth/2, canvasHeight - 150);
  
  fill(0);              // Black text
  noStroke();           // Text has no border
  drawLines(typedChars, canvasWidth / 2, 50, lineHeight); // Draw the text
}
