// games.js
// Title + ONLY 4 huge clickable hot pink bouncing spheres
// Clicking each sphere redirects to a game page
// Bottom instruction text
// NO glow

(() => {
  const TEXT = "GAMES I'VE DESIGNED";

  // Put your real game page URLs here
  const GAME_LINKS = [
    "games/game-1.html",
    "games/game-2.html",
    "games/game-3.html",
    "games/game-4.html",
  ];

  // ----------------------------
  // CANVAS (SPHERES)
  // ----------------------------
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.id = "games-balls";
  canvas.style.position = "fixed";
  canvas.style.left = "0";
  canvas.style.top = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.zIndex = "0";
  canvas.style.pointerEvents = "auto"; // clickable

  document.body.appendChild(canvas);

  function resizeCanvas() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    spawnBalls();
  });

  resizeCanvas();

  // ----------------------------
  // BALLS (ONLY 4, ALL DIFFERENT SIZES)
  // ----------------------------
  const balls = [];
  const HOT_PINK = "#EE3AB4";

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function spawnBalls() {
    balls.length = 0;

    // base size depends on screen width
    const baseR = Math.min(170, Math.max(110, window.innerWidth * 0.09));

    // 4 CLEARLY different big sizes (all still huge)
    const sizes = [
      baseR * 0.85, // big
      baseR * 1.05, // bigger
      baseR * 1.25, // huge
      baseR * 0.95  // medium-big
    ];

    for (let i = 0; i < 4; i++) {
      const r = sizes[i];

      balls.push({
        url: GAME_LINKS[i] || "index.html",

        x: ((i + 1) / 5) * window.innerWidth,
        y: rand(-250, -60),
        r,

        vx: rand(-0.7, 0.7),
        vy: rand(2.4, 4.6),

        bounce: rand(0.82, 0.92),
      });
    }
  }

  spawnBalls();

  function updateBalls() {
    const floor = window.innerHeight - 10;

    for (const b of balls) {
      // gravity
      b.vy += 0.08;

      // movement
      b.x += b.vx;
      b.y += b.vy;

      // bounce off bottom
      if (b.y + b.r >= floor) {
        b.y = floor - b.r;
        b.vy = -b.vy * b.bounce;

        // keep it lively
        b.vy -= rand(0.4, 1.2);
      }

      // bounce off sides
      if (b.x - b.r <= 0) {
        b.x = b.r;
        b.vx *= -1;
      }
      if (b.x + b.r >= window.innerWidth) {
        b.x = window.innerWidth - b.r;
        b.vx *= -1;
      }

      // if it dies at the bottom, re-drop it
      if (Math.abs(b.vy) < 0.25 && b.y + b.r >= floor - 2) {
        b.y = rand(-300, -80);
        b.vy = rand(2.4, 5.2);
      }
    }
  }

  function drawBalls() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (const b of balls) {
      // flat fill (NO glow)
      ctx.beginPath();
      ctx.fillStyle = HOT_PINK;
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();

      // subtle ring so it screams "click me"
      ctx.lineWidth = 7;
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.stroke();

      // subtle highlight dot (still not glow)
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255,0.20)";
      ctx.arc(
        b.x - b.r * 0.35,
        b.y - b.r * 0.35,
        Math.max(10, b.r * 0.12),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  function loop() {
    updateBalls();
    drawBalls();
    requestAnimationFrame(loop);
  }

  loop();

  // ----------------------------
  // CLICK DETECTION
  // ----------------------------
  function hit(mx, my, b) {
    const dx = mx - b.x;
    const dy = my - b.y;
    return dx * dx + dy * dy <= b.r * b.r;
  }

  canvas.addEventListener("click", (e) => {
    const mx = e.clientX;
    const my = e.clientY;

    for (const b of balls) {
      if (hit(mx, my, b)) {
        window.location.href = b.url;
        return;
      }
    }
  });

  // cursor changes when hovering a ball
  canvas.addEventListener("mousemove", (e) => {
    const mx = e.clientX;
    const my = e.clientY;

    let hovering = false;
    for (const b of balls) {
      if (hit(mx, my, b)) {
        hovering = true;
        break;
      }
    }

    canvas.style.cursor = hovering ? "pointer" : "default";
  });

  // ----------------------------
  // TITLE
  // ----------------------------
  const title = document.createElement("div");
  title.className = "games-title";
  title.textContent = TEXT;
  title.style.position = "fixed";
  title.style.zIndex = "2"; // above balls
  document.body.appendChild(title);

  // click-to-toggle follow
  let following = false;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let x = mouseX;
  let y = mouseY;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  title.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();

    following = !following;

    if (following) {
      const rect = title.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
  });

  function titleLoop() {
    requestAnimationFrame(titleLoop);
    if (!following) return;

    const ease = 0.14;
    x += (mouseX - x) * ease;
    y += (mouseY - y) * ease;

    title.style.left = `${x}px`;
    title.style.top = `${y}px`;
    title.style.transform = "translate(-50%, -50%)";
  }

  titleLoop();

  // ----------------------------
  // BOTTOM INSTRUCTION TEXT
  // ----------------------------
  const hint = document.createElement("div");
  hint.textContent = "CLICK ON A BALL FOR FUN!";
  hint.style.position = "fixed";
  hint.style.left = "50%";
  hint.style.bottom = "24px";
  hint.style.transform = "translateX(-50%)";
  hint.style.zIndex = "2";
  hint.style.fontFamily = '"Akira", ui-sans-serif, system-ui';
  hint.style.fontSize = "20px";
  hint.style.letterSpacing = "0.12em";
  hint.style.textTransform = "uppercase";
  hint.style.color = "rgba(0,0,0,0.65)";
  hint.style.userSelect = "none";
  hint.style.pointerEvents = "none";
  document.body.appendChild(hint);
})();
