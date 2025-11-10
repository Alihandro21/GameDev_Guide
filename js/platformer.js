const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 600; // экран меньше, карта "уезжает" за пределы
canvas.height = 400;

const worldWidth = 900; // ширина всей карты

const player = {
  x: 50,
  y: 300,
  width: 40,
  height: 40,
  color: "#ffcc00",
  dx: 0,
  dy: 0,
  onGround: false,
  jumping: false
};

const gravity = 0.6;
const jumpPower = -12;
const speed = 4;

const keys = {
  left: false,
  right: false,
  jump: false
};

const platforms = [
  { x: 0, y: 360, width: 900, height: 40 },
  { x: 200, y: 280, width: 120, height: 20 },
  { x: 420, y: 200, width: 100, height: 20 },
  { x: 700, y: 250, width: 100, height: 20 }
];

let coins = [
  { x: 230, y: 245, collected: false },
  { x: 445, y: 165, collected: false },
  { x: 730, y: 215, collected: false }
];

let allCollected = false;
let cameraX = 0; // Позиция камеры

document.addEventListener("keydown", e => {
  if (e.code === "KeyA") keys.left = true;
  if (e.code === "KeyD") keys.right = true;
  if (e.code === "Space") keys.jump = true;
});

document.addEventListener("keyup", e => {
  if (e.code === "KeyA") keys.left = false;
  if (e.code === "KeyD") keys.right = false;
  if (e.code === "Space") keys.jump = false;
});

function update() {
  if (!allCollected) {
    player.dy += gravity;

    if (keys.left) player.dx = -speed;
    else if (keys.right) player.dx = speed;
    else player.dx = 0;

    player.x += player.dx;
    player.y += player.dy;

    // Столкновения
    player.onGround = false;
    for (let p of platforms) {
      if (
        player.x < p.x + p.width &&
        player.x + player.width > p.x &&
        player.y + player.height > p.y &&
        player.y + player.height < p.y + p.height + player.dy
      ) {
        player.y = p.y - player.height;
        player.dy = 0;
        player.onGround = true;
      }
    }

    if (keys.jump && player.onGround) {
      player.dy = jumpPower;
      player.onGround = false;
    }

    // Проверка столкновений с коинами
    for (let c of coins) {
      if (!c.collected &&
        player.x < c.x + 20 &&
        player.x + player.width > c.x &&
        player.y < c.y + 20 &&
        player.y + player.height > c.y
      ) {
        c.collected = true;
      }
    }

    allCollected = coins.every(c => c.collected);
  } else {
    // Победа — кубик прыгает
    if (!player.jumping) {
      player.dy = jumpPower / 2;
      player.jumping = true;
    }
    player.dy += gravity;
    player.y += player.dy;

    if (player.y > 300) {
      player.y = 300;
      player.dy = jumpPower / 2;
    }
  }

  // Камера следует за игроком
  cameraX = player.x - canvas.width / 2;
  if (cameraX < 0) cameraX = 0;
  if (cameraX > worldWidth - canvas.width) cameraX = worldWidth - canvas.width;

  if (player.x < 0) player.x = 0;
  if (player.x + player.width > worldWidth) player.x = worldWidth - player.width;
  if (player.y > canvas.height) player.y = canvas.height - player.height;

  draw();
  requestAnimationFrame(update);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(-cameraX, 0); // смещаем сцену по камере

  // Платформы
  ctx.fillStyle = "#444";
  for (let p of platforms) {
    ctx.fillRect(p.x, p.y, p.width, p.height);
  }

  // Коины (красивые)
for (let c of coins) {
  if (!c.collected) {
    const gradient = ctx.createRadialGradient(
      c.x + 10, c.y + 10, 4,
      c.x + 10, c.y + 10, 10
    );
    gradient.addColorStop(0, "#fffacd");   // светлая середина
    gradient.addColorStop(0.5, "#ffd700"); // золотой
    gradient.addColorStop(1, "#c49b0b");   // тёмно-золотой край

    // Тень
    ctx.shadowColor = "rgba(0,0,0,0.3)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;

    // Монета
    ctx.beginPath();
    ctx.arc(c.x + 10, c.y + 10, 10, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Обводка
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#b8860b";
    ctx.stroke();

    ctx.closePath();

    // Маленький блик
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(c.x + 6, c.y + 6, 3, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fill();
    ctx.closePath();
  }
}

  // Игрок
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);

  ctx.restore();

  // Победный текст
  if (allCollected) {
    ctx.font = "48px Arial";
    ctx.fillStyle = "#00ff00";
    ctx.textAlign = "center";
    ctx.fillText("YOU WON!", canvas.width / 2, 100);
  }
}

update();