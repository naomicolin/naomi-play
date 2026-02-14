/*
DON'T CLICK ☹ — Naomi neon version
- Hover sparkles to score
- Clicking the ☹ penalizes you
- Press R to reset
*/

let score = 0;
let best = 0;

let bait;
let sparkles = [];
let flash = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);

  bait = new Bait(width * 0.7, height * 0.55, 180, 78);

  for (let i = 0; i < 18; i++) {
    sparkles.push(new Sparkle());
  }

  background(0);
}

function draw() {
  background(0);

  // flash overlay when you click the bait
  if (flash > 0) {
    noStroke();
    fill(255, flash);
    rect(0, 0, width, height);
    flash *= 0.86;
  }

  drawHeader();

  // sparkles
  for (let s of sparkles) {
    s.update();
    s.draw();

    if (!s.collected && s.isHovering(mouseX, mouseY)) {
      s.collected = true;
      score += 10;
    }
  }

  // bait
  bait.update();
  bait.draw();

  drawFooter();
}

function drawHeader() {
  // neon pink title
  fill(255, 60, 180);
  textSize(77);
  textStyle(BOLD);
  text("DON'T CLICK ☹", width / 2, 54);

  // neon green instruction
  fill(120, 255, 140);
  textStyle(NORMAL);
  textSize(18);
  text("Hover sparkles to score. Do NOT click ☹.", width / 2, 98);

  // score
  fill(255);
  textSize(30);
  text(`SCORE: ${score}    BEST: ${best}`, width / 2, 132);

  // separator line
  stroke(255, 60, 180);
  strokeWeight(2);
  line(60, 160, width - 60, 160);
}

function drawFooter() {
  noStroke();
  fill(255);
  textSize(30);
  text("Press R to reset • Move fast, stay cute", width / 2, height - 22);
}

function mousePressed() {
  if (bait.contains(mouseX, mouseY)) {
    score = max(0, score - 25);
    flash = 170;
    bait.teleport();
  }
}

function keyPressed() {
  if (key === "r" || key === "R") {
    best = max(best, score);
    score = 0;
    flash = 0;

    for (let s of sparkles) s.respawn();
    bait.teleport();
  }
}

// ---------------------- Classes ----------------------

class Bait {
  constructor(x, y, w, h) {
    this.x = x; this.y = y;
    this.w = w; this.h = h;

    this.vx = random([-2.2, -1.8, 1.8, 2.2]);
    this.vy = random([-1.6, -1.2, 1.2, 1.6]);
    this.shake = 0;
  }

  update() {
    const d = dist(mouseX, mouseY, this.x, this.y);

    if (d < 170) this.shake = min(18, this.shake + 1.3);
    else this.shake = max(0, this.shake - 0.9);

    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 120 || this.x > width - 120) this.vx *= -1;
    if (this.y < 235 || this.y > height - 95) this.vy *= -1;
  }

  draw() {
    const hover = this.contains(mouseX, mouseY);
    const jx = random(-this.shake, this.shake);
    const jy = random(-this.shake, this.shake);

    rectMode(CENTER);

    // neon outline
    strokeWeight(3);

    // hover flips color scheme
    if (hover) {
      stroke(120, 255, 140); // green
      fill(255, 60, 180);    // pink fill
    } else {
      stroke(255, 60, 180);  // pink
      fill(0);               // black fill
    }

    rect(this.x + jx, this.y + jy, this.w, this.h, 999);

    // text color
    noStroke();
    if (hover) fill(0);
    else fill(255);

    textStyle(BOLD);
    textSize(18);
    text("DON'T CLICK", this.x + jx, this.y + jy - 10);

    textSize(26);
    text("☹", this.x + jx, this.y + jy + 20);

    // tiny neon corner accents
    stroke(120, 255, 140);
    strokeWeight(2);
    noFill();

    let w2 = this.w * 0.92;
    let h2 = this.h * 0.8;
    rect(this.x + jx, this.y + jy, w2, h2, 999);
  }

  contains(px, py) {
    return (
      px > this.x - this.w / 2 &&
      px < this.x + this.w / 2 &&
      py > this.y - this.h / 2 &&
      py < this.y + this.h / 2
    );
  }

  teleport() {
    this.x = random(150, width - 150);
    this.y = random(250, height - 130);
    this.vx = random([-2.4, -2.0, 2.0, 2.4]);
    this.vy = random([-1.9, -1.4, 1.4, 1.9]);
  }
}

class Sparkle {
  constructor() {
    this.respawn();
  }

  respawn() {
    this.x = random(90, width - 90);
    this.y = random(220, height - 90);
    this.r = random(10, 18);
    this.vx = random(-1.2, 1.2);
    this.vy = random(-1.2, 1.2);
    this.t = random(TWO_PI);
    this.collected = false;
  }

  update() {
    if (this.collected) {
      this.r *= 0.92;
      this.x += this.vx * 2.2;
      this.y += this.vy * 2.2;
      if (this.r < 2) this.respawn();
      return;
    }

    this.t += 0.06;
    this.x += this.vx;
    this.y += this.vy;

    // wrap edges
    if (this.x < 60) this.x = width - 60;
    if (this.x > width - 60) this.x = 60;
    if (this.y < 200) this.y = height - 80;
    if (this.y > height - 60) this.y = 210;
  }

  draw() {
    push();
    translate(this.x, this.y);
    rotate(this.t);

    // neon green sparkle
    stroke(120, 255, 140);
    strokeWeight(2);
    noFill();

    const rr = this.r + sin(frameCount * 0.06 + this.t) * 2.5;
    line(-rr, 0, rr, 0);
    line(0, -rr, 0, rr);
    line(-rr * 0.7, -rr * 0.7, rr * 0.7, rr * 0.7);
    line(-rr * 0.7, rr * 0.7, rr * 0.7, -rr * 0.7);

    // pink inner cross for extra pop
    stroke(255, 60, 180);
    strokeWeight(1.5);
    line(-rr * 0.55, 0, rr * 0.55, 0);
    line(0, -rr * 0.55, 0, rr * 0.55);

    pop();
  }

  isHovering(px, py) {
    return dist(px, py, this.x, this.y) < this.r + 12;
  }
}
