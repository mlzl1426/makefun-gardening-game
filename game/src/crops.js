// Crop catalogue, seasons and weather tables for the 28-day year.

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const BED_COUNT = 24;
export const ENERGY_PER_DAY = 14;

export const SEASONS = [
  { name: "SPRING", key: "spring", bonusCrop: "sunberry", note: "Sunberries pay +60% this season" },
  { name: "SUMMER", key: "summer", bonusCrop: "pepper", note: "Ember peppers pay +60% this season" },
  { name: "AUTUMN", key: "autumn", bonusCrop: "moonmelon", note: "Moonmelons pay +60% this season" },
  { name: "WINTER", key: "winter", bonusCrop: null, note: "Frost: crops grow every other day, all sales +25%" },
];

export const CROPS = {
  sunberry: {
    kind: "sunberry",
    name: "Sunberry",
    seedPrice: 4,
    sellPrice: 14,
    daysToRipe: 2,
    fruitColor: "#e0455a",
    leafColor: "#3f9e4d",
    blurb: "Fast berries, ripe in 2 watered days",
  },
  pepper: {
    kind: "pepper",
    name: "Ember Pepper",
    seedPrice: 7,
    sellPrice: 27,
    daysToRipe: 3,
    fruitColor: "#e86a17",
    leafColor: "#2e7d3c",
    blurb: "Warm peppers, ripe in 3 watered days",
  },
  moonmelon: {
    kind: "moonmelon",
    name: "Moonmelon",
    seedPrice: 12,
    sellPrice: 58,
    daysToRipe: 5,
    fruitColor: "#9fd8c9",
    leafColor: "#57b368",
    blurb: "Slow pale melons, ripe in 5 watered days",
  },
};

export const CROP_ORDER = ["sunberry", "pepper", "moonmelon"];

export function seasonOfDay(day) {
  const index = Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function stageOf(cropState) {
  if (!cropState) return "empty";
  if (cropState.withered) return "withered";
  const needed = CROPS[cropState.kind].daysToRipe;
  if (cropState.grown >= needed) return "ripe";
  if (cropState.grown >= needed - 1) return "bud";
  if (cropState.grown >= 1) return "leafy";
  return "seed";
}

export function sellValue(kind, day) {
  const crop = CROPS[kind];
  const season = seasonOfDay(day);
  let value = crop.sellPrice;
  if (season.bonusCrop === kind) value = Math.round(value * 1.6);
  if (season.key === "winter") value = Math.round(value * 1.25);
  return value;
}

export function weatherForDay(day, rng) {
  if (day <= 1) return "sun";
  const roll = rng.nextFloat();
  const season = seasonOfDay(day);
  if (season.key === "spring") return roll < 0.34 ? "rain" : roll < 0.62 ? "cloud" : "sun";
  if (season.key === "summer") return roll < 0.16 ? "rain" : roll < 0.4 ? "cloud" : "sun";
  if (season.key === "autumn") return roll < 0.28 ? "rain" : roll < 0.6 ? "cloud" : "sun";
  return roll < 0.22 ? "rain" : roll < 0.58 ? "cloud" : "sun";
}

export function weatherLabel(weather) {
  if (weather === "rain") return "RAIN — every bed drinks free";
  if (weather === "cloud") return "CLOUDY — soil dries slowly";
  return "SUNNY — soil dries by night";
}
