const cardItems = [
  { id: "vestido", name: "Vestido", image: "images/vestido.png" },
  { id: "tesoura", name: "Tesoura", image: "images/tesoura.png" },
  { id: "manequim", name: "Manequim", image: "images/manequim.png" },
  { id: "carretel", name: "Carretel", image: "images/carretel.png" },
  { id: "sapato", name: "Sapato", image: "images/sapato.png" },
  { id: "bolsa", name: "Bolsa", image: "images/bolsa.png" }
];

const board = document.querySelector("#game-board");
const movesElement = document.querySelector("#moves");
const timerElement = document.querySelector("#timer");
const pairsElement = document.querySelector("#pairs");
const messageElement = document.querySelector("#message");
const restartButton = document.querySelector("#restart");
const modal = document.querySelector("#win-modal");
const winDetails = document.querySelector("#win-details");
const playAgainButton = document.querySelector("#play-again");

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerInterval = null;
let hasStarted = false;

function shuffle(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secondsPart = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${secondsPart}`;
}

function startTimer() {
  if (hasStarted) return;
  hasStarted = true;
  timerInterval = setInterval(() => {
    seconds++;
    timerElement.textContent = formatTime(seconds);
  }, 1000);
}

function createCard(item, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "card";
  button.dataset.id = item.id;
  button.setAttribute("aria-label", `Carta ${index + 1}, fechada`);
  button.innerHTML = `
    <span class="card-inner">
      <span class="card-face card-back" aria-hidden="true">✦</span>
      <span class="card-face card-front">
        <img class="card-illustration"
     src="${item.image}"
     alt="${item.name}">
        <span class="card-name">${item.name}</span>
      </span>
    </span>`;
  button.addEventListener("click", () => flipCard(button, item));
  return button;
}

function flipCard(card, item) {
  if (lockBoard || card === firstCard || card.classList.contains("is-matched")) return;
  startTimer();
  card.classList.add("is-flipped");
  card.setAttribute("aria-label", `${item.name}, carta revelada`);

  if (!firstCard) {
    firstCard = card;
    messageElement.textContent = "Agora escolha mais uma carta.";
    return;
  }

  secondCard = card;
  moves++;
  movesElement.textContent = moves;
  checkForMatch();
}

function checkForMatch() {
  const isMatch = firstCard.dataset.id === secondCard.dataset.id;
  if (isMatch) {
    firstCard.classList.add("is-matched");
    secondCard.classList.add("is-matched");
    firstCard.disabled = true;
    secondCard.disabled = true;
    matchedPairs++;
    pairsElement.textContent = `${matchedPairs}/6`;
    messageElement.textContent = "Par encontrado! Muito bem.";
    resetTurn();
    if (matchedPairs === cardItems.length) finishGame();
  } else {
    lockBoard = true;
    messageElement.textContent = "Esses não combinaram. Tente novamente!";
    setTimeout(() => {
      firstCard.classList.remove("is-flipped");
      secondCard.classList.remove("is-flipped");
      firstCard.setAttribute("aria-label", "Carta fechada");
      secondCard.setAttribute("aria-label", "Carta fechada");
      resetTurn();
    }, 900);
  }
}

function resetTurn() {
  [firstCard, secondCard] = [null, null];
  lockBoard = false;
}

function finishGame() {
  clearInterval(timerInterval);
  winDetails.textContent = `Você encontrou os 6 pares em ${moves} movimentos e ${formatTime(seconds)}.`;
  messageElement.textContent = "Coleção completa! Parabéns pela memória criativa.";
  setTimeout(() => { modal.hidden = false; playAgainButton.focus(); }, 450);
}

function startGame() {
  clearInterval(timerInterval);
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  seconds = 0;
  hasStarted = false;
  timerInterval = null;
  movesElement.textContent = "0";
  pairsElement.textContent = "0/6";
  timerElement.textContent = "00:00";
  messageElement.textContent = "Escolha duas cartas e encontre os pares correspondentes.";
  modal.hidden = true;
  board.innerHTML = "";

  const deck = shuffle([...cardItems, ...cardItems]);
  deck.forEach((item, index) => board.appendChild(createCard(item, index)));
}

restartButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", startGame);

startGame();
