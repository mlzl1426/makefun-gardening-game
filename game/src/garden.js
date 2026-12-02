// Garden state and rules: planting, watering, harvests and the day cycle.

import { makeRng } from "./rng.js";
import {
  BED_COUNT,
  CROPS,
  CROP_ORDER,
  ENERGY_PER_DAY,
  TOTAL_DAYS,
  seasonOfDay,
  sellValue,
  stageOf,
  weatherForDay,
} from "./crops.js";
import { playCoin, playDayEnd, playHarvest, playPlant, playWater, playWilt } from "./audio.js";

export function createGarden(seed) {
  const rng = makeRng(seed);
  const weatherPlan = [];
  for (let day = 1; day <= TOTAL_DAYS + 1; day += 1) {
    weatherPlan.push(weatherForDay(day, rng));
  }
  return {
    rng,
    day: 1,
    coins: 40,
    energy: ENERGY_PER_DAY,
    tool: "sunberry",
    beds: Array.from({ length: BED_COUNT }, () => ({ moisture: 1, crop: null })),
    seeds: { sunberry: 6, pepper: 3, moonmelon: 2 },
    harvest: { sunberry: 0, pepper: 0, moonmelon: 0 },
    weatherPlan,
    log: ["Spring Day 1. Plant sunberries for a fast first harvest."],
    stats: { planted: 0, harvested: 0, earned: 0, withered: 0 },
    finished: false,
    hoverBed: -1,
  };
}

export function weatherToday(state) {
  return state.weatherPlan[state.day - 1];
}

export function weatherTomorrow(state) {
  return state.weatherPlan[state.day] || "sun";
}

function note(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 4);
}

function spendEnergy(state) {
  if (state.energy <= 0) return false;
  state.energy -= 1;
  return true;
}

export function applyToolToBed(state, bedIndex) {
  if (state.finished) return "The year is over. Start a new garden.";
  const bed = state.beds[bedIndex];
  if (!bed) return "";
  if (state.tool === "can") return waterBed(state, bed);
  if (state.tool === "basket") return harvestBed(state, bed);
  return plantBed(state, bed, state.tool);
}

function plantBed(state, bed, kind) {
  if (bed.crop) return "That bed is taken. Harvest or clear it first.";
  if (state.seeds[kind] <= 0) return "No " + CROPS[kind].name + " seeds left. Buy more below.";
  if (!spendEnergy(state)) return "Out of energy today. End the day to rest.";
  state.seeds[kind] -= 1;
  bed.crop = { kind, grown: 0, dryDays: 0, withered: false };
  state.stats.planted += 1;
  playPlant();
  return CROPS[kind].name + " planted. Water it before night.";
}

function waterBed(state, bed) {
  if (bed.moisture >= 2) return "That soil is already soaked.";
  if (!spendEnergy(state)) return "Out of energy today. End the day to rest.";
  bed.moisture = 2;
  playWater();
  return bed.crop ? "Watered. It will grow tonight." : "Soil soaked, ready for seeds.";
}

function harvestBed(state, bed) {
  if (!bed.crop) return "Nothing to harvest there.";
  if (bed.crop.withered) {
    bed.crop = null;
    return "Cleared the withered plant. The bed is free.";
  }
  if (stageOf(bed.crop) !== "ripe") return "Not ripe yet. Give it more watered nights.";
  if (!spendEnergy(state)) return "Out of energy today. End the day to rest.";
  const kind = bed.crop.kind;
  bed.crop = null;
  state.harvest[kind] += 1;
  state.stats.harvested += 1;
  playHarvest();
  return "Harvested a " + CROPS[kind].name + ". Sell it when the price suits.";
}

export function buySeed(state, kind) {
  const price = CROPS[kind].seedPrice;
  if (state.coins < price) return "Not enough coins for " + CROPS[kind].name + " seeds.";
  state.coins -= price;
  state.seeds[kind] += 1;
  playCoin();
  return "Bought a " + CROPS[kind].name + " seed for " + price + " coins.";
}

export function harvestValue(state) {
  let total = 0;
  for (const kind of CROP_ORDER) {
    total += state.harvest[kind] * sellValue(kind, state.day);
  }
  return total;
}

export function sellHarvest(state) {
  const value = harvestValue(state);
  if (value <= 0) return "The basket is empty. Harvest ripe crops first.";
  state.coins += value;
  state.stats.earned += value;
  for (const kind of CROP_ORDER) state.harvest[kind] = 0;
  playCoin();
  return "Sold the harvest for " + value + " coins.";
}

export function finalScore(state) {
  return state.coins + harvestValue(state);
}

export function endDay(state) {
  if (state.finished) return;
  playDayEnd();
  const season = seasonOfDay(state.day);
  const weather = weatherToday(state);
  let grew = 0;
  let newlyRipe = 0;
  let wilted = 0;

  for (const bed of state.beds) {
    if (weather === "rain") bed.moisture = 2;
    if (bed.crop && !bed.crop.withered) {
      const wasRipe = stageOf(bed.crop) === "ripe";
      const frostRest = season.key === "winter" && state.day % 2 === 0;
      if (bed.moisture > 0) {
        bed.crop.dryDays = 0;
        if (!frostRest && !wasRipe) {
          bed.crop.grown += 1;
          grew += 1;
          if (stageOf(bed.crop) === "ripe") newlyRipe += 1;
        }
      } else {
        bed.crop.dryDays += 1;
        if (bed.crop.dryDays >= 2) {
          bed.crop.withered = true;
          state.stats.withered += 1;
          wilted += 1;
        }
      }
    }
    if (weather === "sun") bed.moisture = Math.max(0, bed.moisture - 1);
    if (weather === "cloud" && bed.moisture === 2) bed.moisture = 1;
  }

  if (wilted > 0) playWilt();
  const parts = [];
  if (grew > 0) parts.push(grew + " crops grew");
  if (newlyRipe > 0) parts.push(newlyRipe + " turned ripe");
  if (wilted > 0) parts.push(wilted + " withered from thirst");
  if (weather === "rain") parts.push("rain soaked every bed");
  note(state, "Night of Day " + state.day + ": " + (parts.join(", ") || "a quiet night") + ".");

  state.day += 1;
  state.energy = ENERGY_PER_DAY;
  if (state.day > TOTAL_DAYS) {
    state.finished = true;
    note(state, "The Harvest Festival is here. Final score " + finalScore(state) + " coins.");
    return;
  }
  const nextSeason = seasonOfDay(state.day);
  if (nextSeason.name !== season.name) {
    note(state, nextSeason.name + " begins. " + nextSeason.note + ".");
  }
}

export function setupShotGarden(state, name) {
  if (name === "spring") {
    state.day = 3;
    state.coins = 34;
    state.energy = 9;
    state.tool = "can";
    state.hoverBed = 7;
    state.seeds = { sunberry: 3, pepper: 2, moonmelon: 1 };
    state.harvest = { sunberry: 2, pepper: 0, moonmelon: 0 };
    plantAt(state, 0, "sunberry", 2, 2);
    plantAt(state, 1, "sunberry", 2, 1);
    plantAt(state, 2, "sunberry", 1, 2);
    plantAt(state, 3, "sunberry", 0, 1);
    plantAt(state, 6, "pepper", 1, 2);
    plantAt(state, 7, "pepper", 0, 0);
    plantAt(state, 8, "sunberry", 1, 0);
    plantAt(state, 12, "moonmelon", 1, 2);
    plantAt(state, 13, "sunberry", 2, 2);
    plantAt(state, 14, "pepper", 1, 1);
    plantAt(state, 15, "sunberry", 0, 2);
    plantAt(state, 18, "sunberry", 1, 2);
    plantAt(state, 19, "pepper", 0, 1);
    plantAt(state, 20, "sunberry", 2, 1);
    plantAt(state, 4, "sunberry", 2, 2);
    plantAt(state, 5, "pepper", 1, 1);
    plantAt(state, 9, "sunberry", 1, 2);
    plantAt(state, 10, "moonmelon", 2, 2);
    plantAt(state, 16, "sunberry", 0, 2);
    plantAt(state, 17, "pepper", 2, 1);
    plantAt(state, 21, "sunberry", 2, 2);
    plantAt(state, 22, "moonmelon", 1, 1);
    state.log = ["Spring pays +60% for sunberries. Two are ripe now.", "Bed 8 is dry — the can is in hand."];
  } else if (name === "summer") {
    state.day = 10;
    state.coins = 118;
    state.energy = 11;
    state.tool = "basket";
    state.hoverBed = 4;
    state.seeds = { sunberry: 5, pepper: 4, moonmelon: 2 };
    state.harvest = { sunberry: 3, pepper: 2, moonmelon: 0 };
    plantAt(state, 0, "pepper", 3, 2);
    plantAt(state, 1, "pepper", 3, 1);
    plantAt(state, 2, "pepper", 2, 2);
    plantAt(state, 3, "sunberry", 2, 2);
    plantAt(state, 4, "pepper", 3, 2);
    plantAt(state, 5, "sunberry", 1, 1);
    plantAt(state, 6, "moonmelon", 3, 2);
    plantAt(state, 7, "pepper", 1, 0);
    plantAt(state, 8, "sunberry", 0, 1);
    plantAt(state, 9, "moonmelon", 2, 2);
    plantAt(state, 12, "pepper", 2, 1);
    plantAt(state, 13, "sunberry", 2, 2);
    plantAt(state, 14, "moonmelon", 4, 2);
    plantAt(state, 15, "pepper", 3, 1);
    plantAt(state, 16, "sunberry", 1, 2);
    plantAt(state, 19, "pepper", 1, 2);
    plantAt(state, 20, "moonmelon", 2, 1);
    plantAt(state, 10, "pepper", 3, 2);
    plantAt(state, 11, "sunberry", 2, 1);
    plantAt(state, 17, "moonmelon", 3, 2);
    plantAt(state, 18, "pepper", 2, 2);
    plantAt(state, 21, "sunberry", 1, 1);
    plantAt(state, 22, "pepper", 0, 2);
    state.log = ["Summer pays +60% for ember peppers.", "Rain is forecast tomorrow — save energy today."];
    state.weatherPlan[10] = "rain";
  } else if (name === "autumn") {
    state.day = 18;
    state.coins = 236;
    state.energy = 8;
    state.tool = "moonmelon";
    state.hoverBed = 17;
    state.seeds = { sunberry: 2, pepper: 3, moonmelon: 3 };
    state.harvest = { sunberry: 1, pepper: 4, moonmelon: 2 };
    plantAt(state, 0, "moonmelon", 5, 2);
    plantAt(state, 1, "moonmelon", 4, 2);
    plantAt(state, 2, "moonmelon", 3, 1);
    plantAt(state, 3, "pepper", 3, 2);
    plantAt(state, 4, "moonmelon", 2, 2);
    plantAt(state, 5, "sunberry", 2, 1);
    plantAt(state, 6, "moonmelon", 1, 0);
    plantAt(state, 7, "pepper", 2, 2);
    plantAt(state, 8, "moonmelon", 5, 1);
    plantAt(state, 9, "sunberry", 1, 2);
    plantAt(state, 10, "pepper", 0, 1);
    plantAt(state, 12, "moonmelon", 4, 2);
    plantAt(state, 13, "sunberry", 2, 2);
    plantAt(state, 14, "moonmelon", 3, 2);
    plantAt(state, 15, "pepper", 2, 1);
    plantAt(state, 16, "moonmelon", 5, 2);
    plantAt(state, 19, "pepper", 3, 2);
    plantAt(state, 20, "sunberry", 1, 1);
    plantAt(state, 11, "moonmelon", 5, 2);
    plantAt(state, 17, "sunberry", 2, 2);
    plantAt(state, 18, "moonmelon", 3, 1);
    plantAt(state, 21, "pepper", 1, 2);
    plantAt(state, 22, "moonmelon", 4, 2);
    state.log = ["Autumn pays +60% for moonmelons.", "Plant melons now: 5 watered nights to ripe."];
  } else if (name === "final") {
    state.day = 28;
    state.coins = 412;
    state.energy = 6;
    state.tool = "basket";
    state.seeds = { sunberry: 0, pepper: 1, moonmelon: 0 };
    state.harvest = { sunberry: 2, pepper: 3, moonmelon: 4 };
    state.stats = { planted: 57, harvested: 49, earned: 388, withered: 2 };
    plantAt(state, 0, "moonmelon", 5, 1);
    plantAt(state, 1, "pepper", 3, 2);
    plantAt(state, 2, "sunberry", 2, 2);
    plantAt(state, 3, "moonmelon", 5, 2);
    plantAt(state, 4, "pepper", 3, 1);
    plantAt(state, 6, "moonmelon", 4, 1);
    plantAt(state, 7, "sunberry", 2, 2);
    plantAt(state, 8, "pepper", 2, 2);
    plantAt(state, 5, "moonmelon", 5, 2);
    plantAt(state, 9, "sunberry", 2, 1);
    plantAt(state, 10, "pepper", 3, 2);
    plantAt(state, 11, "moonmelon", 5, 2);
    plantAt(state, 12, "sunberry", 2, 2);
    plantAt(state, 13, "pepper", 3, 1);
    plantAt(state, 14, "moonmelon", 4, 2);
    plantAt(state, 15, "sunberry", 1, 2);
    plantAt(state, 16, "pepper", 3, 2);
    plantAt(state, 17, "moonmelon", 5, 1);
    plantAt(state, 18, "sunberry", 2, 2);
    plantAt(state, 19, "pepper", 2, 2);
    plantAt(state, 20, "moonmelon", 5, 2);
    plantAt(state, 21, "sunberry", 2, 1);
    plantAt(state, 22, "pepper", 3, 2);
    endDay(state);
  }
}

function plantAt(state, index, kind, grown, moisture) {
  state.beds[index].moisture = moisture;
  state.beds[index].crop = { kind, grown, dryDays: moisture === 0 ? 1 : 0, withered: false };
}
