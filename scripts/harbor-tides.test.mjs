import assert from 'node:assert/strict';
import test from 'node:test';
import { hour, phaseWindow, tidalRanges } from '../web/harbor-tides-model.js';

test('uses complete centered spans and excludes missing hourly samples', () => {
  const heights = Array.from({ length: 30 }, (_, i) => i * 100);
  heights[1] = null;
  const ranges = tidalRanges(heights, 0);
  assert.equal(ranges[12].range, null);
  assert.equal(ranges[13].range, null);
  assert.equal(ranges[14].range, 2.4);
  assert.equal(ranges[18].range, null);
  const window = phaseWindow(ranges, 15.5 * hour);
  assert.equal(window.peak.time, 14 * hour);
  assert.equal(window.ties, 4);
  assert.equal(window.coverage, 4);
});
