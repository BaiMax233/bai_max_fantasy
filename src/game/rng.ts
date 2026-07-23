export type RandomSource = { next: () => number; int: (min: number, max: number) => number };

export function createRng(initialSeed: number): RandomSource {
  let seed = initialSeed >>> 0;
  const next = () => {
    seed += 0x6d2b79f5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  return { next, int: (min, max) => Math.floor(next() * (max - min + 1)) + min };
}
