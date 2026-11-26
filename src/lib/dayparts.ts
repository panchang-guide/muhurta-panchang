/**
 * Pure day-part rules from docs/methodology.md sections 2.1-2.3.
 * Inputs are UTC instants (ms). No astronomy here: sunrise/sunset come from the engine.
 * Fail closed: invalid input throws; it never returns a guessed time.
 */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export interface Window { startMs: number; endMs: number }

// Part number (1-8) counted from sunrise, indexed by weekday (Sun..Sat).
export const RAHU_PART: readonly number[] = [8, 2, 7, 5, 6, 4, 3];
export const YAMA_PART: readonly number[] = [5, 4, 3, 2, 1, 7, 6];
export const GULIKA_PART: readonly number[] = [7, 6, 5, 4, 3, 2, 1];

function check(sunriseMs: number, sunsetMs: number): void {
  if (!Number.isFinite(sunriseMs) || !Number.isFinite(sunsetMs)) throw new Error('Sunrise/sunset unavailable');
  if (sunsetMs <= sunriseMs) throw new Error('Invalid day: sunset is not after sunrise');
}

export function eighthPart(sunriseMs: number, sunsetMs: number, n: number): Window {
  check(sunriseMs, sunsetMs);
  if (!Number.isInteger(n) || n < 1 || n > 8) throw new Error('Part must be 1-8');
  const len = (sunsetMs - sunriseMs) / 8;
  return { startMs: sunriseMs + (n - 1) * len, endMs: sunriseMs + n * len };
}

export const rahuKaal = (w: Weekday, sr: number, ss: number) => eighthPart(sr, ss, RAHU_PART[w]);
export const yamaganda = (w: Weekday, sr: number, ss: number) => eighthPart(sr, ss, YAMA_PART[w]);
export const gulika = (w: Weekday, sr: number, ss: number) => eighthPart(sr, ss, GULIKA_PART[w]);

/** Abhijit: 8th of 15 equal daytime muhurtas. Wednesday: caller must mark it not suitable. */
export function abhijit(sr: number, ss: number): Window & { notSuitable?: boolean } {
  check(sr, ss);
  const m = (ss - sr) / 15;
  return { startMs: sr + 7 * m, endMs: sr + 8 * m };
}
export const abhijitNotSuitable = (w: Weekday) => w === 3;

// Choghadiya
export const CHOG_CYCLE = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'] as const; // Sun, Ven, Mer, Moon, Sat, Jup, Mar
// Weekday lord index in the cycle: Sun0 Mon(Moon)3 Tue(Mars)6 Wed(Mer)2 Thu(Jup)5 Fri(Ven)1 Sat(Sat)4
export const LORD_IDX: readonly number[] = [0, 3, 6, 2, 5, 1, 4];

export function choghadiya(w: Weekday, night: boolean): string[] {
  // Day: consecutive in the cycle (step 1). Night: first part is lord+5, and each next part steps +5
  // (derived from, and tested against, the published Drik Panchang night table).
  const start = (LORD_IDX[w] + (night ? 5 : 0)) % 7;
  const step = night ? 5 : 1;
  return Array.from({ length: 8 }, (_, i) => CHOG_CYCLE[(start + step * i) % 7]);
}

export function choghadiyaWindows(w: Weekday, night: boolean, startMs: number, endMs: number) {
  check(startMs, endMs);
  const len = (endMs - startMs) / 8;
  return choghadiya(w, night).map((name, i) => ({ name, startMs: startMs + i * len, endMs: startMs + (i + 1) * len }));
}
