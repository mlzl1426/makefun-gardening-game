// Seeded random helpers so weather and screenshots can be reproduced.

export function makeRng(seed) {
  let state = (seed >>> 0) || 7;
  function nextFloat() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  }
  function range(min, max) {
    return min + nextFloat() * (max - min);
  }
  function pick(list) {
    return list[Math.floor(nextFloat() * list.length)];
  }
  return { nextFloat, range, pick };
}
