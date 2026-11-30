const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const restartButton = document.querySelector("#restart");
const hint = document.querySelector("#hint");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const WORLD_WIDTH = 3650;
const GRAVITY = 1800;
const MOVE_SPEED = 300;
const JUMP_SPEED = 690;

const platforms = [
  { x: 0, y: 465, width: 650, height: 100 },
  { x: 760, y: 420, width: 220, height: 145 },
  { x: 1080, y: 375, width: 220, height: 190 },
  { x: 1395, y: 440, width: 250, height: 125 },
  { x: 1740, y: 395, width: 220, height: 170 },
  { x: 2055, y: 345, width: 230, height: 220 },
  { x: 2385, y: 415, width: 250, height: 150 },
  { x: 2735, y: 365, width: 230, height: 200 },
  { x: 3060, y: 430, width: 590, height: 135 },
];

const player = {
  x: 80,
  y: 0,
  width: 34,
  height: 44,
  velocityX: 0,
  velocityY: 0,
  grounded: false,
};

const keys = new Set();
let cameraX = 0;
let won = false;
let previousTime = 0;

function resetGame() {
  player.x = 80;
  player.y = platforms[0].y - player.height;
  player.velocityX = 0;
  player.velocityY = 0;
  player.grounded = true;
  cameraX = 0;
  won = false;
  hint.textContent = "← → / A D で移動　・　Space / ↑ / W でジャンプ";
  hint.hidden = false;
}

function isLeftPressed() {
  return keys.has("ArrowLeft") || keys.has("a") || keys.has("A");
}

function isRightPressed() {
  return keys.has("ArrowRight") || keys.has("d") || keys.has("D");
}

function isJumpKey(key) {
  return key === " " || key === "ArrowUp" || key === "w" || key === "W";
}

function update(deltaTime) {
  if (won) return;

  const previousBottom = player.y + player.height;
  player.velocityX = (Number(isRightPressed()) - Number(isLeftPressed())) * MOVE_SPEED;
  player.x = Math.max(0, Math.min(WORLD_WIDTH - player.width, player.x + player.velocityX * deltaTime));

  player.velocityY += GRAVITY * deltaTime;
  player.y += player.velocityY * deltaTime;
  player.grounded = false;

  if (player.velocityY >= 0) {
    for (const platform of platforms) {
      const overlapsX = player.x + player.width > platform.x && player.x < platform.x + platform.width;
      const crossedTop = previousBottom <= platform.y && player.y + player.height >= platform.y;
      if (overlapsX && crossedTop) {
        player.y = platform.y - player.height;
        player.velocityY = 0;
        player.grounded = true;
        break;
      }
    }
  }

  if (player.y > HEIGHT + 180) {
    resetGame();
    return;
  }

  const goalX = 3505;
  if (player.x + player.width > goalX && player.y + player.height > 300) {
    won = true;
    hint.textContent = "ゴール！　R キーか「最初から」で再挑戦";
    hint.hidden = false;
  }

  cameraX = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, player.x - WIDTH * 0.35));
}

function drawBackground() {
  const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#75c9f0");
  sky.addColorStop(1, "#d5f2ff");
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "#fff8";
  for (let i = 0; i < 8; i++) {
    const cloudX = ((i * 190 - cameraX * 0.22) % (WIDTH + 180) + WIDTH + 180) % (WIDTH + 180) - 70;
    const cloudY = 65 + (i % 3) * 55;
    context.beginPath();
    context.ellipse(cloudX, cloudY, 42, 15, 0, 0, Math.PI * 2);
    context.ellipse(cloudX - 20, cloudY + 5, 24, 13, 0, 0, Math.PI * 2);
    context.ellipse(cloudX + 18, cloudY + 6, 27, 12, 0, 0, Math.PI * 2);
    context.fill();
  }

  context.fillStyle = "#7dc5c1";
  for (let i = 0; i < 8; i++) {
    const hillX = i * 230 - (cameraX * 0.12) % 230;
    context.beginPath();
    context.ellipse(hillX, 470, 160, 115, 0, Math.PI, Math.PI * 2);
    context.fill();
  }
}

function drawPlatforms() {
  for (const platform of platforms) {
    const screenX = platform.x - cameraX;
    if (screenX + platform.width < 0 || screenX > WIDTH) continue;

    context.fillStyle = "#80563c";
    context.fillRect(screenX, platform.y, platform.width, platform.height);
    context.fillStyle = "#72bf69";
    context.fillRect(screenX, platform.y, platform.width, 12);
    context.fillStyle = "#93d77b";
    context.fillRect(screenX, platform.y, platform.width, 4);

    context.fillStyle = "#a87551";
    for (let x = screenX + 18; x < screenX + platform.width - 8; x += 38) {
      context.fillRect(x, platform.y + 32, 14, 5);
      context.fillRect(x + 16, platform.y + 67, 11, 5);
    }
  }
}

function drawGoal() {
  const x = 3505 - cameraX;
  context.fillStyle = "#554936";
  context.fillRect(x, 318, 7, 112);
  context.fillStyle = "#ff6b6b";
  context.beginPath();
  context.moveTo(x + 7, 320);
  context.lineTo(x + 58, 337);
  context.lineTo(x + 7, 354);
  context.closePath();
  context.fill();
  context.fillStyle = "#fff";
  context.beginPath();
  context.arc(x + 18, 337, 4, 0, Math.PI * 2);
  context.fill();
}

function drawPlayer() {
  const x = player.x - cameraX;
  const y = player.y;
  context.fillStyle = "#26345a";
  context.fillRect(x + 3, y + 8, player.width - 6, player.height - 8);
  context.fillStyle = "#ffd166";
  context.fillRect(x + 5, y + 4, player.width - 10, player.height - 13);
  context.fillStyle = "#fff";
  context.fillRect(x + 19, y + 12, 8, 8);
  context.fillStyle = "#26345a";
  context.fillRect(x + 23, y + 14, 4, 5);
  context.fillStyle = "#ef8354";
  context.fillRect(x + 2, y + player.height - 7, 13, 7);
  context.fillRect(x + 19, y + player.height - 7, 13, 7);
}

function draw() {
  drawBackground();
  drawPlatforms();
  drawGoal();
  drawPlayer();

  if (won) {
    context.fillStyle = "#10172a70";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.fillStyle = "#fff";
    context.textAlign = "center";
    context.font = "bold 48px system-ui, sans-serif";
    context.fillText("CLEAR!", WIDTH / 2, HEIGHT / 2);
  }
}

function frame(time) {
  const deltaTime = Math.min((time - previousTime) / 1000 || 0, 1 / 30);
  previousTime = time;
  update(deltaTime);
  draw();
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(event.key)) {
    event.preventDefault();
  }
  keys.add(event.key);

  if (isJumpKey(event.key) && player.grounded && !won) {
    player.velocityY = -JUMP_SPEED;
    player.grounded = false;
  }
  if (event.key === "r" || event.key === "R") resetGame();
});

window.addEventListener("keyup", (event) => keys.delete(event.key));
window.addEventListener("blur", () => keys.clear());
restartButton.addEventListener("click", resetGame);

resetGame();
requestAnimationFrame(frame);
