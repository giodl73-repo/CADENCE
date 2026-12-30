import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  leaps, utcToTT, ttToUTC, c04Rows, readC04, rotationRank, orientationEstimate, rotationShift,
} from "../web/clock-lab-model.js";

test("J2000 and the 2016 insertion agree with ERFA utctai and taitt", () => {
  assert.equal(ttToUTC(0).label, "2000-01-01T11:58:55.816Z");
  assert.equal(utcToTT("2000-01-01", "11:58:55.816"), 0);
  assert.equal(utcToTT("2016-12-31", "23:59:60"), 536500868184);
  assert.equal(ttToUTC(536500869184).label, "2017-01-01T00:00:00.000Z");
  assert.equal(ttToUTC(-883655957816).label, "1972-01-01T00:00:00.000Z");
  assert.equal(ttToUTC(852033669183).label, "2026-12-31T23:59:59.999Z");
  for (const ms of [-883655957817, 852033669184]) assert.throws(() => ttToUTC(ms), /1972/);
  assert.throws(() => utcToTT("2016-12-30", "23:59:60"), /leap/);
  assert.throws(() => utcToTT("2016-12-31", "22:59:60"), /leap/);
  assert.throws(() => utcToTT("2017-02-29", "00:00:00"), /date/);
});

test("all recorded leap boundaries round trip through the last millisecond", () => {
  assert.equal(leaps.length, 27);
  for (const [i, epoch] of leaps.entries()) {
    const date = new Date(epoch - 1000).toISOString().slice(0, 10);
    const ms = utcToTT(date, "23:59:60");
    assert.equal(ttToUTC(ms - 1).label, date + "T23:59:59.999Z");
    assert.equal(ttToUTC(ms).offset, 10 + i);
    assert.equal(ttToUTC(ms + 999).label, date + "T23:59:60.999Z");
    assert.equal(ttToUTC(ms + 1000).label, new Date(epoch).toISOString());
    assert.equal(ttToUTC(ms + 1000).offset, 11 + i);
    for (const j of [-1001, -1, 0, 1, 999, 1000]) {
      const [d, t] = ttToUTC(ms + j).label.slice(0, -1).split("T");
      assert.equal(utcToTT(d, t), ms + j);
    }
  }
});

test("the archived C04 interval has no gaps and reports overlapping uncertainty", () => {
  const data = JSON.parse(readFileSync(new URL("../web/data/earth-rotation.json", import.meta.url)));
  const rows = c04Rows(data);
  const v = { begin: "1962-01-01", finish: "2026-11-29", order: "Longest", count: 5 };
  const longest = rotationRank(rows, v);
  assert.equal(longest.missing, 0);
  assert.equal(longest.rows.length, 23709);
  assert.equal(longest.top[0].ms, Date.UTC(1972, 3, 12));
  assert.equal(longest.top[0].lod, 4.355);
  assert.equal(longest.top[0].error, .7);
  assert.equal(longest.overlaps, 2818);
  const shortest = rotationRank(rows, { ...v, order: "Shortest" });
  assert.equal(shortest.top[0].ms, Date.UTC(2024, 6, 5));
  assert.equal(shortest.top[0].lod, -1.6508);
  const j = rows.find(r => r.ms === Date.UTC(2000, 0, 1));
  assert.ok(Math.abs(orientationEstimate(j.ut1, "2000-01-01") - 99.969297421) < 1e-9);
  assert.equal(j.utError, .0000295);
});

test("C04 local imports keep internal gaps separate from the requested margins", () => {
  const head = "# YR UT1-UTC(s) LOD(s) LOD Er\n";
  const a = "2000 1 1 0 51544 0 0 .3554724 0 0 0 0 .0009394 0 0 .0000295 0 0 0 0 .0000274";
  const b = a.replace("1 1 0 51544", "1 3 0 51546");
  const local = readC04(head + a + "\n" + b);
  const v = { begin: "1999-12-31", finish: "2000-01-03", order: "Longest", count: 2 };
  const r = rotationRank(local, v);
  assert.equal(r.missing, 1);
  assert.equal(r.outside, 1);
  assert.equal(r.top[0].ms, local[0].ms);
  assert.throws(() => rotationRank(local, { ...v, finish: v.begin }), /No estimates/);
  assert.throws(() => readC04(head + a + "\n" + a), /date order/);
  assert.throws(() => readC04(head + a.replace("51544", "51542")), /date order/);
  assert.throws(() => readC04(head + a.replace("0 51544", "12 51544.5")), /midnight/);
  assert.throws(() => readC04(a), /header/);
});

test("Earth rotation sensitivity changes sign and scales with latitude", () => {
  assert.ok(Math.abs(rotationShift(60, 45).distance - 19.71049) < .00001);
  assert.ok(Math.abs(rotationShift(-60, 60).distance * 2 + rotationShift(60, 0).distance) < 1e-12);
});
