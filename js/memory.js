const canvas = document.getElementById("memoryGame");
const ctx = canvas.getContext("2d");

canvas.width = 600;
canvas.height = 600;

const rows = 4;
const cols = 4;
const totalCards = rows * cols;
const cardSize = 120;
const gap = 10;

let cards = [];
let flipped = [];
let matched = 0;
let lock = false;

const emojis = ['🍎','🍋','🍇','🍉','🍓','🥝','🍊','🍌'];
let deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5);

for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const x = c * (cardSize + gap) + 40;
    const y = r * (cardSize + gap) + 40;
    cards.push({ x, y, value: deck[r * cols + c], flipped: false, matched: false });
  }
}

function drawCards() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  cards.forEach(card => {
    ctx.fillStyle = card.flipped || card.matched ? "#fff" : "#444";
    ctx.fillRect(card.x, card.y, cardSize, cardSize);
    ctx.strokeStyle = "#222";
    ctx.strokeRect(card.x, card.y, cardSize, cardSize);

    if (card.flipped || card.matched) {
      ctx.font = "60px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#000";
      ctx.fillText(card.value, card.x + cardSize / 2, card.y + cardSize / 2);
    }
  });
}

canvas.addEventListener("click", e => {
  if (lock) return;

  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  for (let card of cards) {
    if (
      mx > card.x && mx < card.x + cardSize &&
      my > card.y && my < card.y + cardSize &&
      !card.flipped && !card.matched
    ) {
      card.flipped = true;
      flipped.push(card);
      if (flipped.length === 2) checkMatch();
      drawCards();
    }
  }
});

function checkMatch() {
  lock = true;
  const [a, b] = flipped;
  if (a.value === b.value) {
    a.matched = b.matched = true;
    matched += 2;
    flipped = [];
    lock = false;
    if (matched === totalCards) showWin();
  } else {
    setTimeout(() => {
      a.flipped = b.flipped = false;
      flipped = [];
      lock = false;
      drawCards();
    }, 800);
  }
}

function showWin() {
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "48px Arial";
  ctx.textAlign = "center";
  ctx.fillText("🎉 YOU WON!", canvas.width / 2, canvas.height / 2);

  const info = document.getElementById("gameInfo");
  info.innerHTML = `<button id="restartBtn" class="btn">Играть снова</button>`;
  document.getElementById("restartBtn").onclick = restartGame;
}

function restartGame() {
  matched = 0;
  flipped = [];
  lock = false;
  deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
  cards.forEach((card, i) => {
    card.value = deck[i];
    card.flipped = false;
    card.matched = false;
  });
  document.getElementById("gameInfo").innerHTML = "";
  drawCards();
}

drawCards();