const box = document.getElementById("reactionBox");
const result = document.getElementById("result");
const restartBtn = document.getElementById("restartBtn");

let startTime;
let timeout;
let bestScore = localStorage.getItem("bestReaction") || null;

box.addEventListener("click", () => {
  if (box.classList.contains("ready")) {
    const reactionTime = Date.now() - startTime;
    box.classList.remove("ready");
    box.style.backgroundColor = "red";
    result.textContent = `Твоя реакция: ${reactionTime} мс`;

    if (!bestScore || reactionTime < bestScore) {
      bestScore = reactionTime;
      localStorage.setItem("bestReaction", bestScore);
      result.textContent += " 🎉 Новый рекорд!";
    } else {
      result.textContent += ` (Лучший: ${bestScore} мс)`;
    }

    restartBtn.style.display = "inline-block";
    clearTimeout(timeout);
  } else {
    if (!timeout) {
      result.textContent = "Подожди, пока экран станет зелёным!";
    } else {
      result.textContent = "Слишком рано!";
      restartBtn.style.display = "inline-block";
      clearTimeout(timeout);
      timeout = null;
      box.style.backgroundColor = "red";
    }
  }
});

restartBtn.addEventListener("click", startGame);

function startGame() {
  restartBtn.style.display = "none";
  result.textContent = "";
  box.textContent = "Жди...";
  timeout = setTimeout(() => {
    box.classList.add("ready");
    box.textContent = "PRESS!";
    startTime = Date.now();
  }, Math.random() * 4000 + 1000); // от 1 до 5 секунд
}

startGame();