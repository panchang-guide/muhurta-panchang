import test from 'node:test';
import assert from 'node:assert/strict';
import { rahuKaal, yamaganda, gulika, abhijit, choghadiya, choghadiyaWindows, eighthPart } from '../src/lib/dayparts.ts';

const H = 3600e3, SR = 6 * H, SS = 18 * H; // 6:00-18:00 example day
const hm = (ms: number) => `${String(Math.floor(ms / H)).padStart(2, '0')}:${String(Math.round((ms % H) / 6e4)).padStart(2, '0')}`;
const win = (w: { startMs: number; endMs: number }) => `${hm(w.startMs)}-${hm(w.endMs)}`;

test('Rahu Kaal matches published 6-18 examples (Wikipedia)', () => {
  const exp = ['16:30-18:00', '07:30-09:00', '15:00-16:30', '12:00-13:30', '13:30-15:00', '10:30-12:00', '09:00-10:30'];
  exp.forEach((e, d) => assert.equal(win(rahuKaal(d as any, SR, SS)), e));
});
test('Yamaganda and Gulika match Gokshetra clock table', () => {
  const y = ['12:00-13:30', '10:30-12:00', '09:00-10:30', '07:30-09:00', '06:00-07:30', '15:00-16:30', '13:30-15:00'];
  const g = ['15:00-16:30', '13:30-15:00', '12:00-13:30', '10:30-12:00', '09:00-10:30', '07:30-09:00', '06:00-07:30'];
  for (let d = 0; d < 7; d++) {
    assert.equal(win(yamaganda(d as any, SR, SS)), y[d]);
    assert.equal(win(gulika(d as any, SR, SS)), g[d]);
  }
});
test('Rahu Kaal is exactly 1/8 of a non-12h day', () => {
  const sr = 5.5 * H, ss = 19.25 * H;
  const w = rahuKaal(1, sr, ss);
  assert.ok(Math.abs((w.endMs - w.startMs) - (ss - sr) / 8) < 1);
});
test('Abhijit 6-18 is 11:36-12:24', () => assert.equal(win(abhijit(SR, SS)), '11:36-12:24'));
test('Day Choghadiya starts match Drik (Sun Udveg ... Sat Kaal)', () => {
  const s = ['Udveg', 'Amrit', 'Rog', 'Labh', 'Shubh', 'Char', 'Kaal'];
  s.forEach((n, d) => assert.equal(choghadiya(d as any, false)[0], n));
});
test('Night Choghadiya equals Drik night table, all 7 weekdays', () => {
  const T: Record<number, string[]> = {
    0: ['Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh'],
    1: ['Char', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Char'],
    2: ['Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Char', 'Rog', 'Kaal'],
    3: ['Udveg', 'Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg'],
    4: ['Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit'],
    5: ['Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Char', 'Rog'],
    6: ['Labh', 'Udveg', 'Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh'],
  };
  for (let d = 0; d < 7; d++) assert.deepEqual(choghadiya(d as any, true), T[d]);
});
test('Choghadiya parts sum to the span', () => {
  const w = choghadiyaWindows(2, false, SR, SS);
  assert.equal(w.length, 8);
  assert.ok(Math.abs(w[7].endMs - w[0].startMs - (SS - SR)) < 1);
});
test('Fail closed on bad input', () => {
  assert.throws(() => rahuKaal(1, NaN, SS));
  assert.throws(() => rahuKaal(1, SS, SR));
  assert.throws(() => eighthPart(SR, SS, 9));
});
