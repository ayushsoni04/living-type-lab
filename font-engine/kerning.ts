const PAIRS: Record<string, number> = {
  AV: -80,
  AW: -70,
  FA: -40,
  LT: -35,
  LV: -55,
  LY: -40,
  PA: -30,
  Te: -25,
  To: -35,
  Va: -30,
  Wa: -35,
  Yo: -35,
  Ty: -40,
  Wo: -30,
  we: -15,
  ve: -12,
};

function key(a: string, b: string): string {
  return `${a}${b}`;
}

export function kernPair(left: string, right: string): number {
  const k = PAIRS[key(left, right)];
  if (k !== undefined) return k;
  const ku = PAIRS[key(left.toUpperCase(), right.toUpperCase())];
  return ku ?? 0;
}
