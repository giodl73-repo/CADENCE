import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { greatConjunctionEvents, latestGreatConjunctionMatch } from "../web/great-conjunction.js";

const astronomy = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");

test("the great conjunction falls within nine hours of the 2020 solstice", () => {
  const events = greatConjunctionEvents(astronomy, 2020, 2020);
  assert.equal(events.length, 3);
  assert.deepEqual(latestGreatConjunctionMatch(events, 8), []);
  const match = latestGreatConjunctionMatch(events, 9);
  assert.deepEqual(match.map(item => new Date(item.time).toISOString().slice(0, 16)), [
    "2020-12-21T10:02", "2020-12-21T18:26",
  ]);
  assert.throws(() => greatConjunctionEvents(astronomy, 2020, 1900));
  assert.throws(() => latestGreatConjunctionMatch(events, 721));
});

test("retrograde loops retain all three longitude crossings and discard the opposition wrap", () => {
  const dates = greatConjunctionEvents(astronomy, 1980, 1981)
    .filter(item => item.event !== "Solstice")
    .map(item => new Date(item.time).toISOString().slice(0, 10));
  assert.deepEqual(dates, ["1980-12-31", "1981-03-04", "1981-07-24"]);
  const wrapped = { ...astronomy, PairLongitude: (_one, _two, date) => date.getUTCDate() % 2 ? 179 : 181 };
  assert.equal(greatConjunctionEvents(wrapped, 2020, 2020).length, 2);
});
