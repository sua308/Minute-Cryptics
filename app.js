// Minute Cryptics - simple single-file logic and dataset

// Config
let totalTime = 60; // default, can be changed via selector
const pointsPerCorrect = 10;
const hintCost = 0; // no score penalty for hint by default
const skipCost = 0;

// State
let clues = [
  // Simple cryptic-style clues. Answers are normalized (letters only).
  { clue: "Not inside, clearly (3)", answer: "out", hint: "Opposite of 'in'." },
  { clue: "Opposite of old (3)", answer: "new", hint: "Brand ...?" },
  { clue: "Frozen water (3)", answer: "ice", hint: "Common three-letter frozen word." },
  { clue: "Used to cut (3)", answer: "saw", hint: "Tool or past-tense of see." },
  { clue: "Large fast cat (7)", answer: "cheetah", hint: "Fastest land animal." },
  { clue: "Young dog (3)", answer: "pup", hint: "Cute three-letter canine." },
  { clue: "Opposite of start (3)", answer: "end", hint: "Finish." },
  { clue: "A tiny particle (3)", answer: "ion", hint: "Charged atom fragment." },
  { clue: "A color and a fruit (6)", answer: "orange", hint: "Also a citrus." },
  { clue: "King of the jungle (3)", answer: "lion", hint: "Large feline." },
  { clue: "Aerial vehicle (3)", answer: "air", hint: "Relates to sky." },
  { clue: "Domestic feline (3)", answer: "cat", hint: "Meows." },
  { clue: "Not heavy (5)", answer: "light", hint: "Also the opposite of dark." },
  { clue: "A precious metal (4)", answer: "gold", hint: "Yellow, valuable." },
  { clue: "Opposite of shallow (4)", answer: "deep", hint: "Not shallow." },
  { clue: "To consume food (3)", answer: "eat", hint: "What you do at dinner." },
  { clue: "Sound of a bell (4)", answer: "ding", hint: "Onomatopoeic." },
  { clue: "A sweet crystalline substance (4)", answer: "salt", hint: "Often used with pepper." },
  { clue: "A helpful hint (4)", answer: "clue", hint: "A puzzle helper." },
  { clue: "Small stream (4)", answer: "rill", hint: "Less common synonym of brook." },
  { clue: "To move quickly (3)", answer: "run", hint: "You might do this in exercise." },
  { clue: "Opposite of give (4)", answer: "take", hint: "Receive, as opposed to give." },
  { clue: "Not false (4)", answer: "true", hint: "Opposite of false." },
  { clue: "A writing instrument (3)", answer: "pen", hint: "You write with it." },
  { clue: "Zero (3)", answer: "nil", hint: "Used in scores sometimes." }
];

// Normalize answer comparison
function normalize(s) {
  return (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

// DOM
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const clueTextEl = document.getElementById("clue-text");
const enumerationEl = document.getElementById("enumeration");
const answerInput = document.getElementById("answer-input");
const submitBtn = document.getElementById("submit-btn");
const skipBtn = document.getElementById("skip-btn");
const hintBtn = document.getElementById("hint-btn");
const revealBtn = document.getElementById("reveal-btn");
const startBtn = document.getElementById("start-btn");
const secondsSelect = document.getElementById("seconds");
const messageEl = document.getElementById("message");
const progressEl = document.getElementById("clue-index");
const totalEl = document.getElementById("clue-total");
const endScreen = document.getElementById("end-screen");
const finalScoreEl = document.getElementById("final-score");
const finalStatsEl = document.getElementById("final-stats");
const playAgainBtn = document.getElementById("play-again-btn");
const highscoreEl = document.getElementById("highscore");

let timer = null;
let timeLeft = totalTime;
let score = 0;
let currentIndex = -1;
let usedIndices = [];
let correctCount = 0;
let attempted = 0;
let gameRunning = false;
let currentHintMask = null;

function loadHighscore() {
  const hs = parseInt(localStorage.getItem("minute-cryptics-highscore") || "0", 10);
  highscoreEl.textContent = hs;
}
loadHighscore();

function saveHighscore(v) {
  const prev = parseInt(localStorage.getItem("minute-cryptics-highscore") || "0", 10);
  if (v > prev) {
    localStorage.setItem("minute-cryptics-highscore", v);
    loadHighscore();
  }
}

function startGame() {
  // reset state
  totalTime = parseInt(secondsSelect.value, 10) || 60;
  timeLeft = totalTime;
  score = 0;
  usedIndices = [];
  currentIndex = -1;
  correctCount = 0;
  attempted = 0;
  gameRunning = true;
  document.getElementById("game").classList.remove("hidden");
  endScreen.classList.add("hidden");
  scoreEl.textContent = `Score: ${score}`;
  timerEl.textContent = String(timeLeft);
  totalEl.textContent = clues.length;
  messageEl.textContent = "";
  nextClue();
  answerInput.disabled = false;
  submitBtn.disabled = false;
  hintBtn.disabled = false;
  skipBtn.disabled = false;
  revealBtn.disabled = false;
  answerInput.focus();

  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = String(timeLeft);
    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

function endGame() {
  gameRunning = false;
  if (timer) clearInterval(timer);
  timer = null;
  answerInput.disabled = true;
  submitBtn.disabled = true;
  hintBtn.disabled = true;
  skipBtn.disabled = true;
  revealBtn.disabled = true;

  endScreen.classList.remove("hidden");
  finalScoreEl.textContent = `You scored ${score} points`;
  finalStatsEl.textContent = `Solved ${correctCount} / ${attempted} attempted.`;
  saveHighscore(score);
}

function drawProgress() {
  progressEl.textContent = Math.max(0, currentIndex + 1);
}

function pickRandomClueIndex() {
  if (usedIndices.length >= clues.length) {
    // reset used list to cycle
    usedIndices = [];
  }
  const remaining = clues.map((_, i) => i).filter(i => !usedIndices.includes(i));
  const idx = remaining[Math.floor(Math.random() * remaining.length)];
  usedIndices.push(idx);
  return idx;
}

function nextClue() {
  currentIndex = pickRandomClueIndex();
  const c = clues[currentIndex];
  currentHintMask = new Array(normalize(c.answer).length).fill(false);
  clueTextEl.textContent = c.clue;
  const enumText = `(${normalize(c.answer).length} letters)`;
  enumerationEl.textContent = enumText;
  answerInput.value = "";
  messageEl.textContent = "";
  drawProgress();
  totalEl.textContent = clues.length;
}

function checkAnswer(submitted) {
  const c = clues[currentIndex];
  attempted++;
  const submittedNorm = normalize(submitted);
  const correctNorm = normalize(c.answer);
  if (submittedNorm === correctNorm) {
    score += pointsPerCorrect;
    correctCount++;
    messageEl.textContent = "Correct!";
    messageEl.style.color = "var(--success)";
    scoreEl.textContent = `Score: ${score}`;
    // next clue
    setTimeout(() => {
      if (gameRunning) nextClue();
    }, 450);
  } else {
    messageEl.textContent = "Not quite — try again or skip.";
    messageEl.style.color = "var(--muted)";
  }
}

function revealAnswer() {
  const c = clues[currentIndex];
  messageEl.textContent = `Answer: ${c.answer}`;
  messageEl.style.color = "var(--danger)";
}

function giveHint() {
  const c = clues[currentIndex];
  const ans = normalize(c.answer);
  // reveal one unrevealed letter at random
  const unrevealed = [];
  for (let i = 0; i < ans.length; i++) if (!currentHintMask[i]) unrevealed.push(i);
  if (unrevealed.length === 0) {
    messageEl.textContent = "All letters revealed.";
    return;
  }
  const pick = unrevealed[Math.floor(Math.random() * unrevealed.length)];
  currentHintMask[pick] = true;
  // show masked pattern
  let mask = "";
  for (let i = 0; i < ans.length; i++) mask += currentHintMask[i] ? ans[i] : "_";
  messageEl.textContent = `Hint: ${mask} — ${c.hint}`;
  messageEl.style.color = "var(--muted)";
}

submitBtn.addEventListener("click", () => {
  if (!gameRunning) return;
  const val = answerInput.value.trim();
  if (!val) return;
  checkAnswer(val);
});

answerInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    submitBtn.click();
  }
});

skipBtn.addEventListener("click", () => {
  if (!gameRunning) return;
  messageEl.textContent = "Skipped.";
  messageEl.style.color = "var(--muted)";
  setTimeout(() => {
    if (gameRunning) nextClue();
  }, 200);
});

hintBtn.addEventListener("click", () => {
  if (!gameRunning) return;
  giveHint();
});

revealBtn.addEventListener("click", () => {
  if (!gameRunning) return;
  revealAnswer();
});

startBtn.addEventListener("click", () => {
  startGame();
});

playAgainBtn.addEventListener("click", () => {
  startGame();
});

// Initialize UI
function init() {
  timerEl.textContent = String(totalTime);
  totalEl.textContent = clues.length;
  progressEl.textContent = "0";
  scoreEl.textContent = `Score: 0`;
  loadHighscore();
  // small shuffle of clues for variety on page load
  // (we keep dataset order static; usedIndices will pick random)
}
init();