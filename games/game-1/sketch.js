function setup() {
  createCanvas(windowWidth, windowHeight);
  background(255, 105, 180);
  noStroke();

  for (let i = 0; i < 1000; i += 10) {
        for (let j = 0; j < 1000; j += 20) {
          rand1 = random(255);
          rand2 = random(255, 0, 255);
          rand3 = random(255, 182, 193);
          fill(rand1, rand2, rand3);
          rect( i+5, j+5, 10, 70 );
          // console.log("this has a greyscale value of" + rand);
        }
      }
}

// function draw() {
//   for (let i = 0; i < 1000; i += 10) {
//     for (let j = 0; j < 1000; j += 20) {
//       rand1 = random(255);
//       rand2 = random(255, 0, 255);
//       rand3 = random(255, 182, 193);
//       fill(rand1, rand2, rand3);
//       rect( i+5, j+5, 10, 70 );
//       // console.log("this has a greyscale value of" + rand);
//     }
//   }
  function draw() {
     let y1 = mouseY;
    if (mouseX < 250)  {
     
      for (let i = 0; i < mouseX; i += 20) {
        r1 = (255, 0, 255);
        fill(r1);
        rect( i+5, y1, 10, 10 );
        console.log("r1 = " + r1);
       }
  
    }
    if (mouseX > 200)  {
  
      let mx = mouseX;
      for (let i = 0; i < mouseX; i += 20) {
        r2 = random(50,255);
        fill(r2,30);
        rect( mx, i+5, 10, 10 );
        console.log("r2 = " + r2);
       }
  
      if (mouseY < 250) {
  
        fill(248, 200, 220);
        triangle(mouseX,y1,mouseX-100,y1+30,mouseX+10,y1+50);
  
      }  else {
        
        for (let i = 0; i < mouseX; i += 20) {
          r3 = random(100);
          fill(255, 127, 80,r3);
          rect( i+5, y1, 10, 10 );
          console.log("r3 = " + r3);
         }
  
        fill(251, 255, 51);
        stroke(11)
        ellipse(mouseX+100,y1,100,100);
  
      }
  
  
    }
  
  }