// DOM rendering: calendar, beds with SVG plants, tools, inventory, finale.

import { CROPS, CROP_ORDER, SEASONS, TOTAL_DAYS, dayInSeason, seasonOfDay, sellValue, stageOf, weatherLabel } from "./crops.js";
import { finalScore, harvestValue, weatherToday, weatherTomorrow } from "./garden.js";

export function lanternSvg(size) {
  return (
    '<svg class="lantern" width="' + size + '" height="' + size + '" viewBox="0 0 64 64" aria-hidden="true">' +
    '<circle cx="32" cy="34" r="26" fill="rgba(255,190,80,0.30)"/>' +
    '<path d="M32 2 v8" stroke="#8a5a33" stroke-width="3"/>' +
    '<rect x="24" y="9" width="16" height="5" rx="2" fill="#8a5a33"/>' +
    '<ellipse cx="32" cy="32" rx="17" ry="19" fill="#ffb84d"/>' +
    '<ellipse cx="32" cy="32" rx="17" ry="19" fill="none" stroke="#d94f04" stroke-width="2.5"/>' +
    '<path d="M32 13 v38 M20 20 q12 6 24 0 M18 32 h28 M20 44 q12 -6 24 0" stroke="#d94f04" stroke-width="2" fill="none"/>' +
    '<circle cx="32" cy="32" r="6" fill="#ffe9b0"/>' +
    '<rect x="25" y="50" width="14" height="4" rx="2" fill="#8a5a33"/>' +
    '<path d="M28 54 v7 M32 54 v8 M36 54 v7" stroke="#d94f04" stroke-width="2"/></svg>'
  );
}

function seasonIconSvg(key) {
  if (key === "spring") {
    return '<svg class="season-icon" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 56 C32 42 32 30 32 20" stroke="#2e7d3c" stroke-width="5" fill="none"/><ellipse cx="20" cy="26" rx="12" ry="6" fill="#57b368" transform="rotate(-30 20 26)"/><ellipse cx="44" cy="20" rx="12" ry="6" fill="#3f9e4d" transform="rotate(28 44 20)"/><circle cx="32" cy="14" r="6" fill="#ffb7c9"/></svg>';
  }
  if (key === "summer") {
    return '<svg class="season-icon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="13" fill="#ffd166"/><g stroke="#e8a812" stroke-width="5" stroke-linecap="round"><path d="M32 4 v8 M32 52 v8 M4 32 h8 M52 32 h8 M12 12 l6 6 M46 46 l6 6 M52 12 l-6 6 M18 46 l-6 6"/></g></svg>';
  }
  if (key === "autumn") {
    return '<svg class="season-icon" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6 C46 16 50 32 42 46 C36 56 24 56 20 44 C15 30 20 14 32 6 Z" fill="#e86a17"/><path d="M32 10 C30 26 30 40 32 58" stroke="#a34d00" stroke-width="3.5" fill="none"/><path d="M32 24 l10 -5 M31 36 l-9 -4 M32 46 l8 -3" stroke="#a34d00" stroke-width="2.5"/></svg>';
  }
  return '<svg class="season-icon" viewBox="0 0 64 64" aria-hidden="true"><g stroke="#7ec8e3" stroke-width="5" stroke-linecap="round"><path d="M32 6 v52 M10 19 l44 26 M54 19 L10 45"/><path d="M32 6 l-7 8 M32 6 l7 8 M32 58 l-7 -8 M32 58 l7 -8"/></g></svg>';
}

function leavesSvg(color, tall) {
  const top = tall ? 18 : 30;
  return (
    '<path d="M50 78 C50 60 50 44 50 ' + top + '" stroke="#2e7d3c" stroke-width="4" fill="none"/>' +
    '<ellipse cx="34" cy="52" rx="14" ry="7" fill="' + color + '" transform="rotate(-28 34 52)"/>' +
    '<ellipse cx="66" cy="52" rx="14" ry="7" fill="' + color + '" transform="rotate(28 66 52)"/>' +
    '<ellipse cx="38" cy="38" rx="12" ry="6" fill="' + color + '" transform="rotate(-18 38 38)"/>' +
    '<ellipse cx="62" cy="38" rx="12" ry="6" fill="' + color + '" transform="rotate(18 62 38)"/>'
  );
}

function fruitSvg(kind) {
  if (kind === "sunberry") {
    return (
      '<circle cx="36" cy="30" r="8" fill="#e0455a"/><circle cx="50" cy="22" r="9" fill="#ff5d73"/>' +
      '<circle cx="64" cy="30" r="8" fill="#e0455a"/><circle cx="43" cy="40" r="7" fill="#c93347"/>' +
      '<circle cx="58" cy="40" r="7" fill="#ff5d73"/><circle cx="47" cy="19" r="2.4" fill="#ffe3e8"/>'
    );
  }
  if (kind === "pepper") {
    return (
      '<ellipse cx="36" cy="34" rx="7" ry="15" fill="#e86a17" transform="rotate(18 36 34)"/>' +
      '<ellipse cx="52" cy="28" rx="7" ry="16" fill="#d94f04" transform="rotate(-8 52 28)"/>' +
      '<ellipse cx="66" cy="36" rx="7" ry="14" fill="#f07f13" transform="rotate(-20 66 36)"/>' +
      '<path d="M52 12 q3 -6 8 -6" stroke="#2e7d3c" stroke-width="3" fill="none"/>'
    );
  }
  return (
    '<ellipse cx="36" cy="44" rx="17" ry="13" fill="#9fd8c9"/>' +
    '<ellipse cx="66" cy="40" rx="15" ry="12" fill="#b9e6d8"/>' +
    '<path d="M28 38 q8 8 16 2" stroke="#5da88f" stroke-width="3" fill="none"/>' +
    '<path d="M58 34 q8 7 15 2" stroke="#5da88f" stroke-width="3" fill="none"/>'
  );
}

export function plantSvg(cropState) {
  const furrows =
    '<path d="M8 74 q42 -8 84 0" stroke="rgba(0,0,0,0.22)" stroke-width="3" fill="none"/>' +
    '<path d="M8 82 q42 -8 84 0" stroke="rgba(0,0,0,0.18)" stroke-width="3" fill="none"/>';
  if (!cropState) {
    return '<svg class="plant" width="122" height="102" viewBox="0 0 100 84">' + furrows + "</svg>";
  }
  const crop = CROPS[cropState.kind];
  const stage = stageOf(cropState);
  let body = "";
  if (stage === "withered") {
    body =
      '<path d="M50 78 C46 62 40 54 30 50" stroke="#7a5a34" stroke-width="4" fill="none"/>' +
      '<path d="M50 78 C54 64 60 56 70 52" stroke="#8a6a3e" stroke-width="4" fill="none"/>' +
      '<ellipse cx="30" cy="50" rx="9" ry="4" fill="#a8845a" transform="rotate(-30 30 50)"/>' +
      '<ellipse cx="70" cy="52" rx="9" ry="4" fill="#a8845a" transform="rotate(30 70 52)"/>';
  } else if (stage === "seed") {
    body =
      '<ellipse cx="50" cy="72" rx="20" ry="7" fill="rgba(0,0,0,0.25)"/>' +
      '<circle cx="40" cy="70" r="3" fill="#f3e5c3"/><circle cx="50" cy="68" r="3" fill="#f3e5c3"/>' +
      '<circle cx="60" cy="70" r="3" fill="#f3e5c3"/>' +
      '<path d="M50 70 C50 62 50 58 50 54" stroke="#3f9e4d" stroke-width="3" fill="none"/>' +
      '<ellipse cx="44" cy="54" rx="7" ry="3.5" fill="#57b368" transform="rotate(-24 44 54)"/>' +
      '<ellipse cx="56" cy="54" rx="7" ry="3.5" fill="#57b368" transform="rotate(24 56 54)"/>';
  } else if (stage === "leafy") {
    body = leavesSvg(crop.leafColor, false);
  } else if (stage === "bud") {
    body =
      leavesSvg(crop.leafColor, true) +
      '<circle cx="50" cy="16" r="8" fill="#ffb7c9"/><circle cx="50" cy="16" r="3.4" fill="#ffd166"/>';
  } else {
    body = leavesSvg(crop.leafColor, true) + fruitSvg(cropState.kind);
  }
  return '<svg class="plant" width="122" height="102" viewBox="0 0 100 84">' + body + furrows + "</svg>";
}

export function toolIconSvg(tool) {
  if (tool === "can") {
    return (
      '<svg viewBox="0 0 64 64" width="100%" height="100%">' +
      '<path d="M18 26 h24 l3 22 h-30 z" fill="#3a86c4"/>' +
      '<path d="M42 30 l14 -10 3 5 -13 10 z" fill="#2e6ea8"/>' +
      '<path d="M18 30 q-10 4 -6 12" stroke="#2e6ea8" stroke-width="4" fill="none"/>' +
      '<path d="M24 26 q6 -10 12 0" stroke="#2e6ea8" stroke-width="4" fill="none"/>' +
      '<circle cx="56" cy="26" r="2.6" fill="#7ec8e3"/><circle cx="60" cy="33" r="2.2" fill="#7ec8e3"/>' +
      '<circle cx="53" cy="35" r="2" fill="#7ec8e3"/></svg>'
    );
  }
  if (tool === "basket") {
    return (
      '<svg viewBox="0 0 64 64" width="100%" height="100%">' +
      '<path d="M12 28 h40 l-5 24 h-30 z" fill="#b08954"/>' +
      '<path d="M12 36 h40 M15 44 h34" stroke="#8a5a33" stroke-width="3"/>' +
      '<path d="M20 28 q12 -16 24 0" stroke="#8a5a33" stroke-width="4" fill="none"/>' +
      '<circle cx="26" cy="24" r="6" fill="#e0455a"/><circle cx="40" cy="22" r="6" fill="#e86a17"/></svg>'
    );
  }
  const crop = CROPS[tool];
  return (
    '<svg viewBox="0 0 64 64" width="100%" height="100%">' +
    '<rect x="14" y="10" width="36" height="44" rx="5" fill="#fdf6e3" stroke="#d9c49a" stroke-width="3"/>' +
    '<circle cx="32" cy="30" r="11" fill="' + crop.fruitColor + '"/>' +
    '<path d="M32 19 q2 -6 8 -7" stroke="#2e7d3c" stroke-width="3" fill="none"/>' +
    '<rect x="21" y="45" width="22" height="4" rx="2" fill="#d9c49a"/></svg>'
  );
}

function stageLabel(cropState) {
  const stage = stageOf(cropState);
  if (stage === "empty") return "EMPTY BED";
  if (stage === "seed") return "SEEDED";
  if (stage === "leafy") return "GROWING";
  if (stage === "bud") return "BUDDING";
  if (stage === "ripe") return "RIPE — HARVEST";
  return "WITHERED";
}

function moistureLabel(moisture) {
  if (moisture === 2) return "WET";
  if (moisture === 1) return "MOIST";
  return "DRY";
}

function growthPips(cropState) {
  if (!cropState || cropState.withered) return "";
  const needed = CROPS[cropState.kind].daysToRipe;
  let pips = "";
  for (let i = 0; i < needed; i += 1) pips += i < cropState.grown ? "●" : "○";
  return pips;
}

export function renderGarden(state, els) {
  const season = seasonOfDay(Math.min(state.day, TOTAL_DAYS));
  const todayWeather = weatherToday(state);
  const tomorrowWeather = weatherTomorrow(state);

  document.body.dataset.season = season.key;
  els.seasonLine.innerHTML =
    seasonIconSvg(season.key) + " " + season.name + " · DAY " + Math.min(state.day, TOTAL_DAYS) + " OF 28" +
    ' <span class="bonus">' + season.note + "</span>";
  els.weatherLine.textContent =
    "TODAY: " + weatherLabel(todayWeather) + " · TOMORROW: " + tomorrowWeather.toUpperCase();

  const seasonCodes = { spring: "SP", summer: "SU", autumn: "AU", winter: "WI" };
  let calendar = "";
  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    const daySeason = seasonOfDay(day);
    const classes = ["cal-day", daySeason.key];
    if (day < state.day) classes.push("past");
    if (day === state.day && !state.finished) classes.push("today");
    calendar += '<div class="' + classes.join(" ") + '">' + seasonCodes[daySeason.key] + dayInSeason(day) + "</div>";
  }
  els.calendarStrip.innerHTML = calendar;

  let beds = "";
  state.beds.forEach((bed, index) => {
    const crop = bed.crop;
    const name = crop ? CROPS[crop.kind].name.toUpperCase() : "FALLOW";
    const dryFlag = bed.moisture === 0 && crop && !crop.withered ? ' <span class="dry-flag">THIRSTY</span>' : "";
    const ripeFlag = crop && stageOf(crop) === "ripe" ? ' <span class="ripe-flag">READY</span>' : "";
    const ripeClass = crop && stageOf(crop) === "ripe" ? " ripe" : "";
    beds +=
      '<button type="button" class="bed moisture-' + bed.moisture + ripeClass + '" data-bed="' + index + '">' +
      plantSvg(crop) +
      '<div class="bed-meta"><span>' + name + " · " + stageLabel(crop) + "</span><span>" +
      growthPips(crop) + "</span></div>" +
      '<div class="bed-meta meta-dim"><span>' + moistureLabel(bed.moisture) + dryFlag + ripeFlag + "</span><span>BED " +
      (index + 1) + "</span></div></button>";
  });
  els.bedsGrid.innerHTML = beds;

  const toolDefs = [
    ...CROP_ORDER.map((kind) => ({
      tool: kind,
      title: CROPS[kind].name + " seeds ×" + state.seeds[kind],
      sub: CROPS[kind].blurb + " · sells " + sellValue(kind, state.day) + "c today",
    })),
    { tool: "can", title: "Watering can", sub: "Soak a bed — wet soil grows crops tonight" },
    { tool: "basket", title: "Harvest basket", sub: "Pick ripe crops, clear withered beds" },
  ];
  els.toolRow.innerHTML = toolDefs
    .map(
      (def) =>
        '<button type="button" class="tool-btn' + (state.tool === def.tool ? " selected" : "") +
        '" data-tool="' + def.tool + '"><span class="tool-icon">' + toolIconSvg(def.tool) +
        "</span><span>" + def.title + '<br><span class="tool-sub">' + def.sub + "</span></span></button>"
    )
    .join("");

  els.inventoryLines.innerHTML = CROP_ORDER.map(
    (kind) =>
      '<div class="inv-line"><span>' + CROPS[kind].name + " seeds</span><span class=\"count\">×" +
      state.seeds[kind] + '</span></div><div class="inv-line"><span>' + CROPS[kind].name +
      " harvest</span><span class=\"count\">×" + state.harvest[kind] + " (" +
      state.harvest[kind] * sellValue(kind, state.day) + "c)</span></div>"
  ).join("");
  els.coinsLine.textContent = state.coins + "c";
  let pips = "";
  for (let i = 0; i < 14; i += 1) pips += i < state.energy ? "●" : "○";
  els.energyPips.textContent = pips + " " + state.energy;

  els.shopRow.innerHTML = CROP_ORDER.map(
    (kind) =>
      '<button type="button" class="buy-btn" data-buy="' + kind + '"' +
      (state.coins < CROPS[kind].seedPrice ? " disabled" : "") + ">BUY " +
      CROPS[kind].name.toUpperCase() + "<br>" + CROPS[kind].seedPrice + "c</button>"
  ).join("");
  els.sellBtn.textContent = "SELL HARVEST (" + harvestValue(state) + "c)";
  els.log.innerHTML = state.log.map((line) => "<div>" + line + "</div>").join("");
  els.endDayBtn.textContent = state.finished ? "THE YEAR IS COMPLETE" : "END DAY " + state.day + " — SLEEP";

  positionToolCursor(state, els);

  if (state.finished) {
    const score = finalScore(state);
    const title = score >= 450 ? "MASTER GARDENER" : score >= 320 ? "SEASONED GROWER" : score >= 200 ? "PROMISING PLANTER" : "APPRENTICE OF LOAM";
    els.finalOverlay.style.display = "flex";
    els.finalScore.textContent = score + " COINS";
    els.finalDetail.innerHTML =
      title + "<br>Coins in purse: " + state.coins + " · Harvest value: " + harvestValue(state) +
      "<br>Planted " + state.stats.planted + " · Harvested " + state.stats.harvested +
      " · Earned " + state.stats.earned + "c · Withered " + state.stats.withered;
  } else {
    els.finalOverlay.style.display = "none";
  }
}

function positionToolCursor(state, els) {
  const cursor = els.toolCursor;
  cursor.innerHTML = toolIconSvg(state.tool);
  const bedEl = els.bedsGrid.querySelector('[data-bed="' + state.hoverBed + '"]');
  if (!bedEl) {
    cursor.style.display = "none";
    return;
  }
  const wrapRect = els.bedsWrap.getBoundingClientRect();
  const bedRect = bedEl.getBoundingClientRect();
  cursor.style.display = "block";
  cursor.style.left = bedRect.left - wrapRect.left + bedRect.width - 40 + "px";
  cursor.style.top = bedRect.top - wrapRect.top + 6 + "px";
}

export function popText(els, bedIndex, message) {
  const bedEl = els.bedsGrid.querySelector('[data-bed="' + bedIndex + '"]');
  if (!bedEl) return;
  const wrapRect = els.bedsWrap.getBoundingClientRect();
  const bedRect = bedEl.getBoundingClientRect();
  const pop = document.createElement("div");
  pop.className = "float-pop";
  pop.textContent = message;
  pop.style.left = bedRect.left - wrapRect.left + 10 + "px";
  pop.style.top = bedRect.top - wrapRect.top + 8 + "px";
  els.bedsWrap.appendChild(pop);
  setTimeout(() => pop.remove(), 950);
}
