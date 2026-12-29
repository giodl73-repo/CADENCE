import assert from 'node:assert/strict';
import test from 'node:test';
import { fitPolarPhase, polarPeaks, polarSpectrum, readC04, summarizeResiduals } from '../web/polar-motion.js';

test('summarizes separation magnitudes over the full interval', () => {
  assert.deepEqual(summarizeResiduals([4, 1, 2, 0.5]),
    { median: 1.5, rms: Math.sqrt(21.25 / 4) });
});

test('recovers phase alignment dates with nonzero phases and drift', () => {
  const annual = 365, chandler = 433;
  const rate = 2 * Math.PI * (1 / annual - 1 / chandler);
  const rows = Array.from({ length: 7305 }, (_, day) => {
    const a = 2 * Math.PI * day / annual + 0.8 - rate * 100;
    const c = 2 * Math.PI * day / chandler + 0.8;
    return [51544 + day, Math.cos(a) + 2 * Math.cos(c) + day / 7305,
      Math.sin(a) + 2 * Math.sin(c) - 0.5];
  });
  const { dates, amplitudes, predict } = fitPolarPhase(rows, annual, chandler);
  assert.deepEqual(dates,
    [0, 1, 2, 3].map(turn => 51644 + Math.round(turn * 2 * Math.PI / rate)));
  assert.ok(Math.abs(amplitudes[0] - 1) < 1e-10);
  assert.ok(Math.abs(amplitudes[1] - 2) < 1e-10);
  const reversed = fitPolarPhase(rows.map(([day, x, y]) => [day, x, -y]), annual, chandler, -1);
  assert.deepEqual(reversed.dates, dates);
  assert.deepEqual(reversed.amplitudes, amplitudes);
  const [day, x, y] = rows.at(-1);
  const [fitX, fitY] = predict(day);
  assert.ok(Math.hypot(fitX - x, fitY - y) < 1e-10);
});

test('separates annual and Chandler signals in both pole coordinates', () => {
  const rows = Array.from({ length: 11000 }, (_, day) => {
    const annual = 2 * Math.PI * day / 365.2422;
    const chandler = 2 * Math.PI * day / 433;
    return [51544 + day, 0.1 * Math.cos(annual) + 0.2 * Math.cos(chandler) + day * 2e-6,
      0.1 * Math.sin(annual) + 0.2 * Math.sin(chandler) + 0.3];
  });
  const [[annual], [chandler]] = polarPeaks(polarSpectrum(rows));
  assert.ok(Math.abs(annual - 365.2422) < 0.5);
  assert.ok(Math.abs(chandler - 433) < 0.5);
});

test('reads midnight pole coordinates and detects gaps', () => {
  const first = '2000 1 1 0 51544.00 0.1 0.2';
  assert.deepEqual(readC04(`# header\n${first}\n2000 1 2 0 51545.00 0.3 0.4`),
    [[51544, 0.1, 0.2], [51545, 0.3, 0.4]]);
  assert.throws(() => readC04(`${first}\n2000 1 3 0 51546.00 0.3 0.4`), /contiguous/);
});
