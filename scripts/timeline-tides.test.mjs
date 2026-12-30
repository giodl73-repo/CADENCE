import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { example, timeline, atYear, publishedTimeline, closestSpan } from "../web/climate-timeline-model.js";
import { readAges } from "../web/deep-time-data.js";
import { channel } from "../web/tidal-motion-model.js";

const near = (v, goal, err = 1e-8) => assert.ok(Math.abs(v - goal) < err, v + " vs " + goal);

test("Q249/280 · preserve precision and gaps across a round trip", () => {
  const data = timeline(example, 35);
  assert.deepEqual(data.groups.map(g => g.segments.length), [1, 0, 0]);
  assert.deepEqual(atYear(data.records, 8020, 0).map(r => r.precision), ["JJA", "range", "range"]);
  assert.equal(atYear(data.records, 8000, 0)[0].value, null);
  assert.equal(atYear(data.records, 7999, 0).length, 0);
  assert.deepEqual(timeline(data.input, 35), data);
  assert.equal([...readAges(data.ages).values()].flatMap(g => g.entries).length, 7);
  assert.match(data.ages, /0\.008010\t0\.008030/);
  for (const [before, after] of [["8020", "8020.5"], ["8010", "8050"], ["JJA", "range"],
    ["demo A", "other"], ["Lake", "=link"], ["Pollen", ""], ["27", "1e900"], ["NA", "+fn()"]])
    assert.throws(() => timeline(example.replace(before, after), 0));
});
test("Q280 · published source subset keeps all brackets, units and ages", () => {
  const json = name => JSON.parse(readFileSync(new URL("../web/data/" + name + ".json", import.meta.url)));
  const data = timeline(publishedTimeline(json("cave-ages"), json("glacial-onsets")), 1e6);
  assert.deepEqual(data.groups.map(g => g.samples.length), [26, 14, 6]);
  assert.ok(data.records.slice(0, 40).every(r => Number.isFinite(r.value) && r.unit === "‰ VPDB"));
  assert.ok(data.records.slice(40).every(r => r.value === null));
  const triples = data.groups.reduce((lists, g) => lists.flatMap(list =>
    g.samples.map(r => [...list, r])), [[]]);
  assert.equal(triples.length, 2184);
  for (const whole of [false, true]) {
    const best = closestSpan(data.records, whole);
    assert.deepEqual([best.lo, best.hi, best.years], whole ? [330139, 342400, 12261] : [334071, 338700, 4629]);
    const spans = triples.map(set => whole ?
      Math.max(...set.map(r => r.hi)) - Math.min(...set.map(r => r.lo)) :
      Math.max(0, Math.max(...set.map(r => r.lo)) - Math.min(...set.map(r => r.hi))));
    assert.equal(Math.min(...spans), best.years);
    assert.equal(spans.filter(s => s === best.years).length, 1);
    assert.deepEqual(best.chosen.map(i => data.records[i]), triples[spans.indexOf(best.years)]);
  }
});

test("Closest spans agree with exhaustive integer windows across nested ranges, ties and duplicate rows", () => {
  let seed = 17;
  const random = n => (seed = seed * 16807 % 2147483647) % n;
  assert.equal(closestSpan([]), null);
  assert.equal(closestSpan([{ name: "single", lo: 2, hi: 4 }]), null);
  for (let i = 0; i < 250; i++) {
    const groups = Array.from({ length: 2 + random(11) }, (_, name) =>
      Array.from({ length: 1 + random(5) }, () => {
        const lo = random(10);
        return { name, lo, hi: lo + random(15 - lo) };
      }));
    const rows = groups.flat();
    rows.push(rows[0]);
    for (const whole of [false, true]) {
      const best = closestSpan(rows, whole);
      let expected;
      for (let width = 0; !expected && width <= 14; width++) {
        for (let lo = 0; !expected && lo + width <= 14; lo++) {
          const hi = lo + width;
          const picks = groups.map(g => g.find(r => whole ? r.lo >= lo && r.hi <= hi : r.lo <= hi && r.hi >= lo));
          if (picks.every(Boolean)) expected = { lo, hi, years: width, chosen: picks.map(r => rows.indexOf(r)) };
        }
      }
      assert.deepEqual(best, expected);
    }
  }
});
const settings = { depth: 100, width: 600, lat: 45, west: .8, solar: .45 };
test("Q217 · pure wave, hemispheres and opposing stationary limits", () => {
  for (const sign of [1, -1]) {
    const m = channel({ ...settings, lat: sign * 45, west: 0, solar: 0 });
    const y = sign > 0 ? 0 : m.breadth;
    const [moon, sun, sum] = m.site(0, y, 0);
    near(moon.speed, Math.sqrt(981)); near(moon.current, m.speed / 100);
    near(sum.heading, 90); near(sum.height, 1); assert.equal(sun.speed, null);
    near(m.site(m.length / 4, y, 0)[2].height, 0);
    near(m.site(m.length, y, 0)[2].height, 1);
  }
  const still = channel({ ...settings, west: 1, solar: 0 });
  for (const x of [0, still.length / 4]) assert.equal(still.site(x, still.breadth / 2, 0)[2].speed, null);
});
test("Q217 · phase gradients, beat, plotted values and water velocity agree", () => {
  const m = channel(settings);
  near(m.beatHours, 354.367, .001);
  const station = m.site(0, 330000, 0)[2];
  near(station.speed * 3.6, 8813, .02);
  near(station.current, .00387, .00001);
  const grid = m.grid(24, 13, 177.25);
  const point = (x, y, t) => m.site(x, y, t)[2];
  const x = m.length / 3, y = m.breadth * 4 / 13, t = 177.25;
  const here = point(x, y, t);
  near(grid[4][8][0], here.height); near(grid[4][8][1], here.q);
  const phase = (...args) => { const z = point(...args); return Math.atan2(z.q, z.height); };
  const dx = phase(x + 1, y, t) - phase(x - 1, y, t);
  const dy = phase(x, y + 1, t) - phase(x, y - 1, t);
  const dt = phase(x, y, t + 1 / 3600) - phase(x, y, t - 1 / 3600);
  near(here.speed, Math.abs(dt) / Math.hypot(dx, dy), .0001);
});
