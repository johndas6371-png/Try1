const board = document.querySelector("#board");
const rollButton = document.querySelector("#rollButton");
const skipButton = document.querySelector("#skipButton");
const newGameButton = document.querySelector("#newGameButton");
const diceFace = document.querySelector("#diceFace");
const diceResult = document.querySelector("#diceResult");
const messageBox = document.querySelector("#messageBox");
const currentPlayer = document.querySelector("#currentPlayer");
const turnDot = document.querySelector("#turnDot");
const scoreboard = document.querySelector("#scoreboard");

const diceIcons = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
const safeGlobalIndexes = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const homeSlots = {
  red: [[2, 2], [2, 4], [4, 2], [4, 4]],
  green: [[2, 11], [2, 13], [4, 11], [4, 13]],
  yellow: [[11, 11], [11, 13], [13, 11], [13, 13]],
  blue: [[11, 2], [11, 4], [13, 2], [13, 4]],
};

const players = [
  { id: "red", name: "Red", color: "#ef4444", startIndex: 0, lane: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]] },
  { id: "green", name: "Green", color: "#22c55e", startIndex: 13, lane: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]] },
  { id: "yellow", name: "Yellow", color: "#facc15", startIndex: 26, lane: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]] },
  { id: "blue", name: "Blue", color: "#3b82f6", startIndex: 39, lane: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]] },
];

const path = [
  [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 7], [0, 8],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14], [7, 14], [8, 14],
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [14, 7], [14, 6],
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0], [7, 0],
];

let state;

function createFreshState() {
  return {
    currentPlayerIndex: 0,
    dice: null,
    rolled: false,
    winner: null,
    tokens: players.flatMap((player) =>
      Array.from({ length: 4 }, (_, index) => ({
        id: `${player.id}-${index}`,
        playerId: player.id,
        index,
        steps: -1,
      })),
    ),
  };
}

function buildBoard() {
  board.innerHTML = "";

  for (let row = 0; row < 15; row += 1) {
    for (let col = 0; col < 15; col += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.style.gridColumn = `${col + 1}`;
      cell.style.gridRow = `${row + 1}`;
      board.append(cell);
    }
  }

  path.forEach(([row, col], index) => {
    const cell = getCell(row, col);
    cell.classList.add("path");
    if (safeGlobalIndexes.has(index)) cell.classList.add("safe");
  });

  players.forEach((player) => {
    player.lane.forEach(([row, col]) => {
      const cell = getCell(row, col);
      cell.classList.add("home-lane");
      cell.style.setProperty("--lane-color", player.color);
    });
    const base = document.createElement("div");
    base.className = "home-base";
    base.style.setProperty("--base-color", player.color);
    base.style.setProperty("--c", player.id === "red" || player.id === "blue" ? 1 : 10);
    base.style.setProperty("--r", player.id === "red" || player.id === "green" ? 1 : 10);
    base.setAttribute("aria-label", `${player.name} base`);
    for (let i = 0; i < 4; i += 1) {
      const slot = document.createElement("div");
      slot.className = "yard-slot";
      base.append(slot);
    }
    board.append(base);
  });

  const center = document.createElement("div");
  center.className = "center-home";
  center.textContent = "🏁";
  board.append(center);
}

function getCell(row, col) {
  return board.children[row * 15 + col];
}

function render() {
  document.querySelectorAll(".token").forEach((token) => token.remove());
  const player = players[state.currentPlayerIndex];
  const movableIds = new Set(getMovableTokens(player).map((token) => token.id));

  currentPlayer.textContent = `${player.name} Player`;
  turnDot.style.background = player.color;
  turnDot.style.boxShadow = `0 0 0 8px ${player.color}2b`;
  rollButton.disabled = state.rolled || Boolean(state.winner);
  skipButton.disabled = Boolean(state.winner);

  state.tokens.forEach((token) => {
    const owner = getPlayer(token.playerId);
    const tokenElement = document.createElement("button");
    tokenElement.className = "token";
    tokenElement.type = "button";
    tokenElement.style.setProperty("--token-color", owner.color);
    tokenElement.setAttribute("aria-label", `${owner.name} token ${token.index + 1}`);
    tokenElement.dataset.tokenId = token.id;

    if (movableIds.has(token.id)) tokenElement.classList.add("movable");
    if (token.steps >= 57) tokenElement.classList.add("finished");

    const [top, left] = getTokenPosition(token);
    tokenElement.style.top = `${top}%`;
    tokenElement.style.left = `${left}%`;
    tokenElement.addEventListener("click", () => moveToken(token.id));
    board.append(tokenElement);
  });

  renderScoreboard();
}

function renderScoreboard() {
  scoreboard.innerHTML = players.map((player) => {
    const playerTokens = state.tokens.filter((token) => token.playerId === player.id);
    const finished = playerTokens.filter((token) => token.steps >= 57).length;
    const inPlay = playerTokens.filter((token) => token.steps >= 0 && token.steps < 57).length;
    return `
      <div class="score-row">
        <span class="score-name"><span class="score-dot" style="background:${player.color}"></span>${player.name}</span>
        <span class="score-meta">${finished}/4 home · ${inPlay} racing</span>
      </div>
    `;
  }).join("");
}

function getTokenPosition(token) {
  if (token.steps === -1) return gridToPercent(homeSlots[token.playerId][token.index]);
  if (token.steps >= 57) return gridToPercent([7, 7], token.index);

  const owner = getPlayer(token.playerId);
  if (token.steps >= 51) {
    return gridToPercent(owner.lane[token.steps - 51], getStackOffset(token));
  }

  const globalIndex = (owner.startIndex + token.steps) % path.length;
  return gridToPercent(path[globalIndex], getStackOffset(token));
}

function gridToPercent([row, col], offsetIndex = 0) {
  const offsets = [[0, 0], [-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]];
  const [rowOffset, colOffset] = offsets[offsetIndex % offsets.length];
  return [((row + 0.5 + rowOffset * 0.16) / 15) * 100, ((col + 0.5 + colOffset * 0.16) / 15) * 100];
}

function getStackOffset(token) {
  const sameSpot = state.tokens
    .filter((candidate) => candidate.steps === token.steps && candidate.playerId === token.playerId)
    .sort((a, b) => a.index - b.index);
  return sameSpot.findIndex((candidate) => candidate.id === token.id);
}

function rollDice() {
  if (state.rolled || state.winner) return;
  state.dice = Math.floor(Math.random() * 6) + 1;
  state.rolled = true;
  diceFace.textContent = diceIcons[state.dice - 1];
  diceResult.textContent = `You rolled a ${state.dice}.`;

  const player = players[state.currentPlayerIndex];
  const movableTokens = getMovableTokens(player);
  if (movableTokens.length === 0) {
    messageBox.textContent = state.dice === 6
      ? "No legal move is available. Pass to the next player."
      : "No token can move. Passing turn automatically.";
    setTimeout(nextTurn, 900);
  } else {
    messageBox.textContent = `Choose one of ${player.name}'s glowing tokens to move.`;
  }
  render();
}

function getMovableTokens(player) {
  if (!state.rolled || state.winner) return [];
  return state.tokens.filter((token) => {
    if (token.playerId !== player.id) return false;
    if (token.steps >= 57) return false;
    if (token.steps === -1) return state.dice === 6;
    return token.steps + state.dice <= 57;
  });
}

function moveToken(tokenId) {
  const player = players[state.currentPlayerIndex];
  const movableTokens = getMovableTokens(player);
  const token = movableTokens.find((candidate) => candidate.id === tokenId);
  if (!token) {
    if (state.rolled) messageBox.textContent = "That token cannot move right now. Pick a glowing token.";
    return;
  }

  if (token.steps === -1) {
    token.steps = 0;
    messageBox.textContent = `${player.name} entered the board! Roll again because you hit a 6.`;
  } else {
    token.steps += state.dice;
    messageBox.textContent = `${player.name} moved ${state.dice} spaces.`;
  }

  const captureMessage = captureOpponents(token, player);
  if (captureMessage) messageBox.textContent = captureMessage;

  if (state.tokens.filter((candidate) => candidate.playerId === player.id && candidate.steps >= 57).length === 4) {
    state.winner = player.id;
    messageBox.textContent = `🏆 ${player.name} wins the match! Start a new game to play again.`;
  }

  state.rolled = false;
  state.dice = null;
  if (!state.winner && diceFace.textContent !== "⚅") nextTurn();
  if (!state.winner && diceFace.textContent === "⚅") {
    diceResult.textContent = "Roll again — sixes are lucky!";
  }
  render();
}

function captureOpponents(token, player) {
  if (token.steps < 0 || token.steps >= 51) return "";
  const globalIndex = (player.startIndex + token.steps) % path.length;
  if (safeGlobalIndexes.has(globalIndex)) return "";

  const captured = state.tokens.filter((candidate) => {
    if (candidate.playerId === token.playerId || candidate.steps < 0 || candidate.steps >= 51) return false;
    const candidatePlayer = getPlayer(candidate.playerId);
    return (candidatePlayer.startIndex + candidate.steps) % path.length === globalIndex;
  });

  captured.forEach((candidate) => { candidate.steps = -1; });
  return captured.length ? `${player.name} captured ${captured.length} token${captured.length > 1 ? "s" : ""}!` : "";
}

function nextTurn() {
  state.currentPlayerIndex = (state.currentPlayerIndex + 1) % players.length;
  state.rolled = false;
  state.dice = null;
  diceFace.textContent = "🎲";
  diceResult.textContent = "Roll the dice.";
  messageBox.textContent = `${players[state.currentPlayerIndex].name}'s turn.`;
  render();
}

function getPlayer(playerId) {
  return players.find((player) => player.id === playerId);
}

function newGame() {
  state = createFreshState();
  diceFace.textContent = "🎲";
  diceResult.textContent = "Roll the dice to start.";
  messageBox.textContent = "Red starts. You need a 6 to move a token out of base.";
  buildBoard();
  render();
}

rollButton.addEventListener("click", rollDice);
skipButton.addEventListener("click", nextTurn);
newGameButton.addEventListener("click", newGame);

newGame();
