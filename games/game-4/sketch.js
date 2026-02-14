let value = 0;
let x = 100



function setup() {
  createCanvas(windowWidth, windowHeight);
  background(255);
}


function keyPressed() {
  if (value === x) {
    value = 0;
  } else {
    value = 255, 0, 255;
  }
}


function draw() {
  fill(255,192,203, 66)
  noStroke();
  circle(mouseX, mouseY, 200)
  
}


 function mousePressed() {
   background(0);
    
  }






