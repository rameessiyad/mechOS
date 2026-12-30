/** A round upper bound and evenly spaced ticks for values in paise. */
export function niceScale(max: number, steps = 4): number[] {
  // With no data, still show a sensible axis up to ₹1,000.
  const top = max > 0 ? max : 100_000;
  const rough = top / steps;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((candidate) => candidate >= rough)!;
  return Array.from({ length: Math.ceil(top / step) + 1 }, (_, i) => i * step);
}
