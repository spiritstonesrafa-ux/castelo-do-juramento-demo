"use strict";

const map = [
  "###########",
  "#S..*#...E#",
  "#.#..#.##.#",
  "#.#.......#",
  "#.*.###.#.#",
  "#.#.....#*#",
  "#...#G....#",
  "###########"
];
const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const keys = {
  ArrowUp: "up", w: "up", ArrowDown: "down", s: "down",
  ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right"
};
const width = map[0].length;
const tiles = map.join("");
const gate = tiles.indexOf("E");
const beside = (index, [dx, dy]) => index + dx + dy * width;

function start() {
  return {
    player: tiles.indexOf("S"), guard: tiles.indexOf("G"), steps: 0,
    seals: new Set([...tiles].flatMap((tile, index) => tile === "*" ? [index] : [])),
    result: "playing"
  };
}

function chase(origin, target) {
  const queue = [origin];
  const firstStep = new Map([[origin, origin]]);
  for (const current of queue) {
    if (current === target) return firstStep.get(current);
    for (const direction of Object.values(directions)) {
      const next = beside(current, direction);
      if (tiles[next] === "#" || next === gate || firstStep.has(next)) continue;
      firstStep.set(next, current === origin ? next : firstStep.get(current));
      queue.push(next);
    }
  }
  return origin;
}

function move(state, direction) {
  if (state.result !== "playing") return;
  const next = beside(state.player, directions[direction]);
  if (tiles[next] === "#" || (next === gate && state.seals.size)) return;
  state.player = next;
  state.seals.delete(next);
  state.steps++;
  if (next === gate) {
    state.result = "won";
    return;
  }
  if (state.steps % 2 === 0 && state.guard !== next) {
    state.guard = chase(state.guard, next);
  }
  if (state.guard === next) state.result = "lost";
}

if (typeof module !== "undefined") module.exports = { start, move, directions };
if (typeof document !== "undefined") {
  const board = document.querySelector("#board");
  const status = document.querySelector("#status");
  const cells = [...tiles].map(() => document.createElement("div"));
  board.append(...cells);
  let state = start();

  function render() {
    status.textContent = {
      won: "Você escapou do castelo!",
      lost: "A sentinela alcançou você. Tente novamente.",
      playing: `Selos ${3 - state.seals.size}/3 · Passos ${state.steps} · ${state.seals.size ? "Portão trancado" : "Portão aberto"}`
    }[state.result];
    cells.forEach((cell, index) => {
      const [style, symbol] =
        index === state.player ? ["player", "●"] :
        index === state.guard ? ["guard", "▲"] :
        state.seals.has(index) ? ["seal", "◆"] :
        index === gate ? [state.seals.size ? "gate" : "open", "▣"] :
        tiles[index] === "#" ? ["wall", ""] : ["floor", ""];
      cell.className = `cell ${style}`;
      cell.textContent = symbol;
    });
  }

  function play(direction) {
    move(state, direction);
    render();
  }

  function restart() {
    state = start();
    render();
  }

  document.querySelectorAll("[data-move]").forEach(button =>
    button.addEventListener("click", () => play(button.dataset.move)));
  document.querySelector("#restart").addEventListener("click", restart);
  document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (Object.hasOwn(keys, key)) {
      event.preventDefault();
      play(keys[key]);
    } else if (key === "r") restart();
  });
  render();
}
