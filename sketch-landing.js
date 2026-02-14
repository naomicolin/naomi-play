/// LANDING PAGE

const Landing = (p) => {
  // ✅ STACKED TEXT (2 lines)
  const lines = ["DO NOT", "CLICK"];

  let letters = [];
  let crack = 0;          // 0..1 destruction progress
  let go = false;

  let wiped = 0;          // progress based on letters leaving screen

  // ✅ PORTAL STATE
  let portalOn = false;
  let portalT = 0; // 0..1

  // ✅ CUSTOM FONT
  let akiraFont;
  p.preload = () => {
    akiraFont = p.loadFont("assets/Akira.otf");
  };

  p.setup = () => {
    const host = document.getElementById("p5-host");
    const c = p.createCanvas(host.clientWidth, host.clientHeight);
    c.parent(host);

    p.textAlign(p.CENTER, p.CENTER);
    p.textStyle(p.BOLD);
    p.textFont(akiraFont);

    initLetters();
  };

  p.windowResized = () => {
    const host = document.getElementById("p5-host");
    p.resizeCanvas(host.clientWidth, host.clientHeight);
    initLetters();
  };

  function initLetters(){
    letters = [];

    // HUGE full-screen sizing
    const size = clamp(p.min(p.width, p.height) * 0.30, 90, 340);
    p.textSize(size);

    const lineGap = size * 0.95;
    const centerY = p.height / 2;

    // Line 1 above center, line 2 below
    const ys = [
      centerY - lineGap * 0.45,
      centerY + lineGap * 0.45
    ];

    for (let li = 0; li < lines.length; li++){
      const textLine = lines[li];

      const totalW = p.textWidth(textLine);
      const startX = p.width/2 - totalW/2;
      let x = startX;
      const y = ys[li];

      for (let i=0;i<textLine.length;i++){
        const ch = textLine[i];

        // Akira is wide — tighten spacing a bit
        const w = p.textWidth(ch) * 0.92;

        letters.push({
          ch,
          baseX: x + w/2,
          baseY: y,
          x: x + w/2,
          y,
          vx: 0,
          vy: 0,
          melt: 0,       // 0..1
          spin: 0,
          rot: 0
        });

        x += w;
      }
    }
  }

  function applyMouseForce(L){
    if (L.ch === " ") return;

    // Push away from mouse
    const dx = L.x - p.mouseX;
    const dy = L.y - p.mouseY;
    const d = Math.max(50, Math.sqrt(dx*dx + dy*dy));
    const nx = dx / d;
    const ny = dy / d;

    // Stronger while clicking/pressing
    const pressing = p.mouseIsPressed ? 1 : 0;
    const strength = (pressing ? 22 : 5) * (0.6 + crack);

    L.vx += nx * strength;
    L.vy += ny * strength;

    // While pressing, add a bit more damage/melt
    if (pressing) {
      crack = clamp(crack + 0.0025, 0, 1);
      L.melt = clamp(L.melt + 0.01, 0, 1);
      L.spin += p.random(-0.01, 0.01);
    }
  }

  p.mousePressed = () => {
    if (portalOn) return;

    // click damage bump
    crack = clamp(crack + 0.12, 0, 1);

    // impulse: explode outward + start melting
    for (const L of letters){
      if (L.ch === " ") continue;

      const dx = (L.x - p.width/2) + p.random(-40,40);
      const dy = (L.y - p.height/2) + p.random(-20,20);
      const mag = Math.sqrt(dx*dx + dy*dy) || 1;
      const nx = dx / mag;
      const ny = dy / mag;

      const power = 7 + 22 * crack;
      L.vx += nx * power + p.random(-2,2);
      L.vy += ny * power + p.random(-2,2);

      L.melt = clamp(L.melt + 0.20 + 0.35*crack, 0, 1);
      L.spin += p.random(-0.12, 0.12);
    }
  };

  p.draw = () => {
    p.background(5,5,10);

    // scanlines
    scanlines(18);

    // ambient flicker
    const flicker = (p.random() < 0.06) ? p.random(0.55,0.95) : 1.0;

    // match sizing for drawing
    const size = clamp(p.min(p.width, p.height) * 0.30, 90, 340);
    p.textSize(size);

    // ---- LETTER PHYSICS + DRAW (only before portal) ----
    if (!portalOn) {
      // physics update
      for (const L of letters){
        if (L.ch === " ") continue;

        applyMouseForce(L);

        // spring back a bit when not fully cracked
        const spring = (1 - crack) * 0.035;
        L.vx += (L.baseX - L.x) * spring;
        L.vy += (L.baseY - L.y) * spring;

        // melt pulls letters down over time
        const meltPull = L.melt * (0.25 + 0.9*crack);
        L.vy += meltPull;

        // damping
        L.vx *= 0.92;
        L.vy *= 0.92;

        // update
        L.x += L.vx;
        L.y += L.vy;
        L.rot += L.spin;

        // keep loosely bounded
        L.x = clamp(L.x, -260, p.width + 260);
        L.y = clamp(L.y, -260, p.height + 260);
      }

      // wipe progress (letters pushed off screen)
      let gone = 0, total = 0;
      for (const L of letters){
        if (L.ch === " ") continue;
        total++;
        if (L.x < -120 || L.x > p.width + 120 || L.y < -120 || L.y > p.height + 120) gone++;
      }
      wiped = total ? gone / total : 0;

      // glow + RGB split intensity
      const intensity = 0.35 + 0.95*crack;

      // draw letters
      for (const L of letters){
        drawLetter(L, flicker, intensity);
        if (L.ch !== " " && L.melt > 0.2) drip(L, intensity);
      }

      // helper text
      p.push();
      p.textSize(14);
      p.textStyle(p.NORMAL);
      p.fill(247,247,255, 140);
      p.text(
        p.mouseIsPressed ? "keep pressing — push it away" : "click + drag your mouse through it",
        p.width/2,
        p.height - 44
      );
      p.pop();

      // trigger portal
      if ((wiped > 0.75 || crack >= 1) && !portalOn){
        portalOn = true;
        portalT = 0;
      }
    }

    // ---- PORTAL TRANSITION ----
    if (portalOn) {
      portalT = Math.min(1, portalT + 0.0037); // speed
      drawPortal(portalT);

      if (portalT >= 1 && !go) {
        go = true;
        window.location.href = "games.html";
      }
    }
  };

  function drawLetter(L, flicker, intensity){
    if (L.ch === " ") return;

    p.push();
    p.translate(L.x, L.y);
    p.rotate(L.rot);

    const pinkA = 230 * flicker;

    // glow
    for (let i=10;i>=1;i--){
      p.fill(255,43,214, (18-i)*9*intensity);
      p.text(L.ch, 0, 0);
    }
    for (let i=8;i>=1;i--){
      p.fill(125,249,255, (16-i)*7*intensity);
      p.text(L.ch, 1, -1);
    }

    // RGB split
    if (crack > 0.25){
      p.fill(255,60,230, 120*intensity);
      p.text(L.ch, p.random(-10,10)*intensity, p.random(-2,2));
      p.fill(60,255,240, 110*intensity);
      p.text(L.ch, p.random(-12,12)*intensity, p.random(-2,2));
    }

    // crisp
    p.fill(255,43,214, pinkA);
    p.text(L.ch, 0, 0);

    p.pop();
  }

  function drip(L, intensity){
    p.push();
    p.noStroke();
    const drops = Math.floor(1 + 6 * L.melt);
    for (let i=0;i<drops;i++){
      const dx = p.random(-8,8);
      const dy = p.random(12, 90) * L.melt * (0.6 + crack);
      const a = p.random(25, 90) * intensity;
      p.fill(255,43,214, a);
      p.ellipse(L.x + dx, L.y + dy, p.random(2,6), p.random(8,22));
    }
    p.pop();
  }

  function scanlines(alpha){
    p.push();
    p.strokeWeight(4);

    for (let y = 0; y < p.height; y += 10) {
      if (p.random() < 0.02) continue;

      // base white
      p.stroke(255, 255, 255, alpha);
      p.line(0, y, p.width, y);

      // neon green accents
      if (p.random() < 0.22) {
        p.stroke(57, 255, 20, alpha * 1.2);
        p.line(0, y + 1, p.width, y + 1);
      }

      // occasional pink/cyan flicker
      if (p.random() < 0.10) {
        p.stroke(255, 43, 214, alpha * 1.1);
        p.line(0, y + 2, p.width, y + 2);
      }
      if (p.random() < 0.08) {
        p.stroke(125, 249, 255, alpha * 1.0);
        p.line(0, y - 1, p.width, y - 1);
      }
    }

    p.pop();
  }

  
  function drawPortal(t){
  // darken background
  p.push();
  p.noStroke();
  p.fill(0, 0, 0, 200 * t);
  p.rect(0, 0, p.width, p.height);
  p.pop();

  // portal center follows mouse slightly
  const cx = p.width/2 + (p.mouseX - p.width/2) * 0.08;
  const cy = p.height/2 + (p.mouseY - p.height/2) * 0.08;

  const maxR = Math.max(p.width, p.height) * 0.92;
  const r = maxR * easeInOut(t);

  p.push();
  p.translate(cx, cy);

  const rings = 42; // more rings = richer portal

  for (let i = 0; i < rings; i++){
    const k = i / (rings - 1);

    // radius per ring
    const rr = r * (0.12 + 0.98 * k);

    // spin
    const ang = (p.millis() * 0.0042) + k * 11.0;

    // opacity
    const a = 170 * (1 - k) * (0.25 + 0.9 * t);

    // thickness (thicker near center)
    const thick = (3.5 + 6.0 * (1 - k)) * (0.75 + 0.9 * t);

    // arc length varies (swirl feel)
    const arcSpan = p.TWO_PI * (0.55 + 0.35 * p.noise(k * 6, t * 3));

    // ===== neon green ring =====
    p.noFill();
    p.strokeWeight(thick);
    p.stroke(57, 255, 20, a);
    p.arc(0, 0, rr, rr, ang, ang + arcSpan);

    // ===== hot pink ring overlay (offset) =====
    if (i % 2 === 0) {
      p.strokeWeight(thick * 0.85);
      p.stroke(255, 43, 214, a * 0.9);
      p.arc(0, 0, rr * 0.985, rr * 0.985, ang + 0.65, ang + arcSpan);
    }

    // ===== cyan rim flicker =====
    if (i % 4 === 0) {
      p.strokeWeight(thick * 0.35);
      p.stroke(125, 249, 255, a * 0.6);
      p.arc(0, 0, rr * 1.01, rr * 1.01, ang + 0.2, ang + arcSpan);
    }
  }

  // bright center pulse
  const pulse = 0.85 + 0.25 * Math.sin(p.millis() * 0.02);
  p.noStroke();
  p.fill(57, 255, 20, 170 * t);
  p.ellipse(0, 0, r * 0.20 * pulse, r * 0.20 * pulse);

  p.fill(255, 43, 214, 120 * t);
  p.ellipse(0, 0, r * 0.12 * pulse, r * 0.12 * pulse);

  // dark center
  p.fill(0, 0, 0, 235 * t);
  p.ellipse(0, 0, r * 0.075, r * 0.075);

  p.pop();
}




  function easeInOut(x){
    return x < 0.5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3)/2;
  }

  function clamp(v,a,b){ return Math.max(a, Math.min(b,v)); }
};

new p5(Landing);
