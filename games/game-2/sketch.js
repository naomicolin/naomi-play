let fontSize = 80;
let faces = [];
let trails = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  
  // Create initial faces with various sizes
  for (let i = 0; i < 15; i++) {
    faces.push(new SadFace(random(width), random(height), random(100, 300)));
  }
}

function draw() {
  background(255, 20, 147); // Hot pink background
  fill(255, 255, 0); // Yellow font color
  textSize(fontSize);

  // Draw and update trails
  for (let i = trails.length - 1; i >= 0; i--) {
    trails[i].display();
    trails[i].fade();
    if (trails[i].alpha <= 0) {
      trails.splice(i, 1);
    }
  }

  // Draw and update faces
  for (let i = 0; i < faces.length; i++) {
    faces[i].update();
    faces[i].display();
    trails.push(new FaceTrail(faces[i].x, faces[i].y, faces[i].size));
  }
}

// Sad face class with color-changing functionality
class SadFace {
  constructor(x, y, size) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.speedX = random(-2, 2); // Random X movement
    this.speedY = random(2, 6);  // Random Y movement
    this.color = color(255, 105, 180); // Default pink color
  }
  
  update() {
    this.x += this.speedX;
    this.y += this.speedY;

    // Bounce off edges
    if (this.x < 0 || this.x > width) {
      this.speedX *= -1;
    }
    if (this.y > height) {
      this.y = random(-100, 0);
    }
  }
  
  display() {
    push();
    translate(this.x, this.y);
    noStroke();
    
    // Draw sad face with color
    fill(this.color);
    ellipse(0, 0, this.size, this.size);
    
    // Eyes
    fill(0);
    ellipse(-this.size / 5, -this.size / 6, this.size / 6, this.size / 6); // Left eye
    ellipse(this.size / 5, -this.size / 6, this.size / 6, this.size / 6);  // Right eye
    
    // Sad mouth
    noFill();
    stroke(0);
    strokeWeight(2);
    arc(0, this.size / 6, this.size / 2, this.size / 3, PI, 0);
    
    pop();
  }

  // Check if mouse is inside the face
  isClicked(px, py) {
    let d = dist(px, py, this.x, this.y);
    return d < this.size / 2;
  }

  // Change color when clicked
  changeColor() {
    this.color = color(random(255), random(255), random(255)); // Random new color
  }
}

// Trail class for fading effect
class FaceTrail {
  constructor(x, y, size) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.alpha = 250;
  }
  
  fade() {
    this.alpha -= 5;
  }
  
  display() {
    push();
    translate(this.x, this.y);
    noStroke();
    fill(255, 105, 180, this.alpha);
    ellipse(0, 0, this.size, this.size);
    pop();
  }
}

// Detect mouse clicks and change color of clicked face
function mousePressed() {
  for (let i = 0; i < faces.length; i++) {
    if (faces[i].isClicked(mouseX, mouseY)) {
      faces[i].changeColor();
    }
  }
}
