const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Получаем ширину родителя с учётом отступов
function resizeCanvas() {
  const parent = canvas.parentElement;
  const styles = getComputedStyle(parent);
  const padding = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
  
  // Делаем ширину чуть меньше, чтобы не вылезал за границы
  canvas.width = parent.clientWidth - padding - 10; // немного меньше для надёжности
  canvas.height = 480; // оптимальная высота для вертикальной игры
}

resizeCanvas();

// === Игровые переменные ===
let player = {
  x: canvas.width / 2 - 20,
  y: canvas.height - 80,
  width: 40,
  height: 40,
  color: "cyan",
  dx: 0
};
let bullets = [];
let enemies = [];
let score = 0;
let bestScore = 0;
let gameOver = false;

// === Управление ===
document.addEventListener("keydown", (e) => {
  if (e.code === "KeyA") player.dx = -7;
  if (e.code === "KeyD") player.dx = 7;
  if (e.code === "Space" && !gameOver) {
    bullets.push({
      x: player.x + player.width / 2 - 3,
      y: player.y,
      width: 6,
      height: 12,
      color: "yellow",
    });
  }
  if (e.code === "KeyR" && gameOver) restartGame();
});

document.addEventListener("keyup", (e) => {
  if (e.code === "KeyA" || e.code === "KeyD") player.dx = 0;
});

// === Обновление ===
function update() {
  if (gameOver) return;

  player.x += player.dx;
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width)
    player.x = canvas.width - player.width;

  bullets.forEach((b) => (b.y -= 7));
  bullets = bullets.filter((b) => b.y + b.height > 0);

  if (Math.random() < 0.02) {
    enemies.push({
      x: Math.random() * (canvas.width - 30),
      y: -30,
      width: 30,
      height: 30,
      color: "red",
    });
  }

  enemies.forEach((e) => (e.y += 3));

  for (let b of bullets) {
    for (let e of enemies) {
      if (
        b.x < e.x + e.width &&
        b.x + b.width > e.x &&
        b.y < e.y + e.height &&
        b.y + b.height > e.y
      ) {
        e.hit = true;
        b.remove = true;
        score++;
        if (score > bestScore) bestScore = score;
      }
    }
  }

  bullets = bullets.filter((b) => !b.remove);
  enemies = enemies.filter((e) => !e.hit && e.y < canvas.height);

  for (let e of enemies) {
    if (
      player.x < e.x + e.width &&
      player.x + player.width > e.x &&
      player.y < e.y + e.height &&
      player.y + player.height > e.y
    ) {
      endGame();
    }
  }

  draw();
  requestAnimationFrame(update);
}

// === Отрисовка ===
function draw() {
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);

  bullets.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.width, b.height);
  });

  enemies.forEach((e) => {
    ctx.fillStyle = e.color;
    ctx.fillRect(e.x, e.y, e.width, e.height);
  });

  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText(`Score: ${score}`, 20, 30);
  ctx.fillText(`Best: ${bestScore}`, 20, 55);

  if (gameOver) {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "red";
    ctx.font = "40px Arial";
    ctx.fillText("GAME OVER", canvas.width / 2 - 120, canvas.height / 2 - 20);
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText(`Your score: ${score}`, canvas.width / 2 - 60, canvas.height / 2 + 20);
    ctx.fillText("Нажми R, чтобы перезапустить", canvas.width / 2 - 140, canvas.height / 2 + 60);
  }
}

// === Конец игры ===
function endGame() {
  gameOver = true;
}

// === Рестарт ===
function restartGame() {
  score = 0;
  bullets = [];
  enemies = [];
  player.x = canvas.width / 2 - 20;
  gameOver = false;
  update();
}

// === Перерасчёт при изменении ширины контейнера ===
window.addEventListener("resize", () => {
  resizeCanvas();
  player.y = canvas.height - 80;
});

update();