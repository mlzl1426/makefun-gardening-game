// Boot, click and keyboard handling, tool cursor tracking, shot presets.

import { applyToolToBed, buySeed, createGarden, endDay, sellHarvest, setupShotGarden } from "./garden.js";
import { popText, renderGarden, toolIconSvg } from "./render.js";
import { ensureAudio } from "./audio.js";

const els = {
  seasonLine: document.getElementById("season-line"),
  weatherLine: document.getElementById("weather-line"),
  calendarStrip: document.getElementById("calendar-strip"),
  bedsWrap: document.getElementById("beds-wrap"),
  bedsGrid: document.getElementById("beds-grid"),
  toolCursor: document.getElementById("tool-cursor"),
  toolRow: document.getElementById("tool-row"),
  inventoryLines: document.getElementById("inventory-lines"),
  coinsLine: document.getElementById("coins-line"),
  energyPips: document.getElementById("energy-pips"),
  shopRow: document.getElementById("shop-row"),
  sellBtn: document.getElementById("sell-btn"),
  endDayBtn: document.getElementById("end-day-btn"),
  log: document.getElementById("garden-log"),
  finalOverlay: document.getElementById("final-overlay"),
  finalScore: document.getElementById("final-score"),
  finalDetail: document.getElementById("final-detail"),
  restartBtn: document.getElementById("restart-btn"),
};

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get("seed") || 20261202);
const shotParam = params.get("shot") || "";

let state = createGarden(seedParam);
if (shotParam) setupShotGarden(state, shotParam);

function refresh() {
  renderGarden(state, els);
}

function say(message, bedIndex) {
  if (!message) return;
  state.log.unshift(message);
  state.log = state.log.slice(0, 4);
  refresh();
  if (typeof bedIndex === "number") popText(els, bedIndex, shortPop(message));
}

function shortPop(message) {
  if (message.includes("planted")) return "PLANTED";
  if (message.includes("Watered") || message.includes("soaked")) return "WATERED";
  if (message.includes("Harvested")) return "PICKED";
  if (message.includes("Cleared")) return "CLEARED";
  return "";
}

els.bedsGrid.addEventListener("click", (event) => {
  const bedEl = event.target.closest("[data-bed]");
  if (!bedEl) return;
  ensureAudio();
  const index = Number(bedEl.dataset.bed);
  state.hoverBed = index;
  say(applyToolToBed(state, index), index);
});

els.bedsGrid.addEventListener("mousemove", (event) => {
  const bedEl = event.target.closest("[data-bed]");
  const wrapRect = els.bedsWrap.getBoundingClientRect();
  els.toolCursor.innerHTML = toolIconSvg(state.tool);
  els.toolCursor.style.display = "block";
  els.toolCursor.style.left = event.clientX - wrapRect.left + 10 + "px";
  els.toolCursor.style.top = event.clientY - wrapRect.top - 6 + "px";
  if (bedEl) state.hoverBed = Number(bedEl.dataset.bed);
});

els.bedsGrid.addEventListener("mouseleave", () => {
  refresh();
});

els.toolRow.addEventListener("click", (event) => {
  const toolEl = event.target.closest("[data-tool]");
  if (!toolEl) return;
  ensureAudio();
  state.tool = toolEl.dataset.tool;
  refresh();
});

els.shopRow.addEventListener("click", (event) => {
  const buyEl = event.target.closest("[data-buy]");
  if (!buyEl) return;
  ensureAudio();
  say(buySeed(state, buyEl.dataset.buy));
});

els.sellBtn.addEventListener("click", () => {
  ensureAudio();
  say(sellHarvest(state));
});

els.endDayBtn.addEventListener("click", () => {
  ensureAudio();
  endDay(state);
  refresh();
});

function restartYear() {
  state = createGarden(seedParam + Math.floor(Math.random() * 100000));
  refresh();
}

els.restartBtn.addEventListener("click", restartYear);

const TOOL_KEYS = { Digit1: "sunberry", Digit2: "pepper", Digit3: "moonmelon", Digit4: "can", Digit5: "basket" };

window.addEventListener("keydown", (event) => {
  ensureAudio();
  if (TOOL_KEYS[event.code]) {
    state.tool = TOOL_KEYS[event.code];
    refresh();
  } else if (event.code === "Space") {
    event.preventDefault();
    endDay(state);
    refresh();
  } else if (event.code === "KeyR" && state.finished) {
    restartYear();
  }
});

refresh();
if (shotParam) {
  requestAnimationFrame(() => {
    refresh();
    window.__shotReady = true;
  });
}

window.__loamLantern = { get state() { return state; }, endDay: () => { endDay(state); refresh(); } };
