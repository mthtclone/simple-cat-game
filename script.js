const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

// preload arrows sprites
const arrowFrames = [];
const arrowTotal = 59;

for (let i = 1; i <= arrowTotal; i++) {
  const img = new Image();
  img.src = `sprite/arrow_animated/File${i}.png`;
  arrowFrames.push(img);
}

const arrowLifetime = 500;

// cat sprites
// idle
const catImg = new Image();
catImg.src = "sprite/1_Cat_Idle-Sheet.png";

// run
const catRun = new Image();
catRun.src = "sprite/2_Cat_Run-Sheet.png";

// scale
const scale = 2;

// facing
let facing = 1; 

// sprite settings
const idle = {
  img: catImg,
  frames: 6,
  width: 32,
  height: 32,
  frame: 0
};

const run = {
  img: catRun,
  frames: 6,
  width: 32,
  height: 32,
  frame: 0
};

let arrow = {
  x: 0,
  y: 0,
  active: false,
  frame: 0,
  spawnTime: 0,
  alpha: 1
};

// defined state
let state = "idle";

// frames settings
let frameTick = 0;
const frameSpeed = 10;

let cat = {
  x: 100,
  y: 100,
  speed: 3,
  targetX: 100,
  targetY: 100
};

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  cat.targetX = x;
  cat.targetY = y;

  arrow.x = x;
  arrow.y = y;
  arrow.active = true;
  arrow.frame = 0;

  arrow.alpha = 1;
  arrow.spawnTime = Date.now();
});

function update() {
  const dx = cat.targetX - cat.x;
  const dy = cat.targetY - cat.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (arrow.active) {
    const elapsed = Date.now() - arrow.spawnTime;

    arrow.frame = (arrow.frame + 1) % arrowTotal;
    arrow.alpha = Math.max(0, 1 - elapsed / arrowLifetime);

    if (elapsed > arrowLifetime) {
      arrow.active = false;
    }
  }

  // STATE
  if (dist > 2) {
    state = "run";

    // decide direction based on movement
    facing = dx >= 0 ? 1 : -1;

    cat.x += (dx / dist) * cat.speed;
    cat.y += (dy / dist) * cat.speed;
  } else {
    state = "idle";
  }

  // animation
  frameTick++;

  if (frameTick >= frameSpeed) {
    frameTick = 0;

    if (state === "run") {
      run.frame = (run.frame + 1) % run.frames;
    } else {
      idle.frame = (idle.frame + 1) % idle.frames;
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (arrow.active) {
    const img = arrowFrames[arrow.frame];
    const size = 32; 

    ctx.save();
    ctx.globalAlpha = arrow.alpha;
  
    ctx.drawImage(
      img,
      arrow.x - size / 2,
      arrow.y - size / 2,
      size,
      size
    );

    ctx.restore();
  }

  const sprite = state === "run" ? run : idle;
  const frame = sprite.frame;

  const sx = frame * sprite.width;

  const size = sprite.width;

  ctx.save();

  ctx.translate(cat.x, cat.y);
  ctx.scale(facing, 1)

  ctx.drawImage(
    sprite.img,
    sx,
    0,
    sprite.width,
    sprite.height,
    -size / 2,
    -size / 2,
    sprite.width * scale,
    sprite.height * scale
  );

  ctx.restore();

  console.log("state:", state, "frame:", frame);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

catImg.onload = () => {
  catRun.onload = () => {
    loop();
  };
};