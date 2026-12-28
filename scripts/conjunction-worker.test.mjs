import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";

const web = new URL("../web/", import.meta.url);
const wasm = readFileSync(new URL("../dist/cadence.wasm", import.meta.url));
const context = createContext({ fetch: async () => ({ ok: true, arrayBuffer: async () => wasm }) });
context.self = context;
context.importScripts = path => runInContext(readFileSync(new URL(path, web), "utf8"), context);
runInContext(readFileSync(new URL("conjunction-worker.js", web), "utf8"), context);

function search(limit, trace) {
  return new Promise((resolve, reject) => {
    context.postMessage = data => data.error ? reject(new Error(data.error)) : resolve(data.trace ?? data.matches);
    context.onmessage({ data: {
      bodies: ["Moon", "Mercury", "Venus"], start: Date.parse("2020-05-22"), end: Date.parse("2020-05-26") - 1,
      latitude: 37.77, longitude: -122.42, minAltitude: 5, limit, visibleOnly: false, trace,
    } });
  });
}

test("an angular triple checks all three pairs at the same time", async () => {
  const matches = await search(6);
  assert.equal(matches.length, 1);
  const [match] = matches;
  assert.match(match.time, /^2020-05-24T06:/);
  assert.equal(match.pairs.length, 3);
  assert.ok(match.widest > 4.4 && match.widest < 4.45);
  assert.ok(match.pairs.some(pair => pair.degrees < 4));
  assert.equal(match.widest, Math.max(...match.pairs.map(pair => pair.degrees)));
  assert.ok(match.opportunity.visible);
  assert.equal((await search(4)).length, 0);
});

test("the angular trace includes the exact closest and visible samples", async () => {
  const [match] = await search(6);
  const trace = await search(6, { center: match.time, opportunity: match.opportunity.time, hours: 12 });
  assert.equal(trace.length, 145);
  assert.ok(trace.every((entry, index) => !index || entry.time > trace[index - 1].time));
  assert.equal(trace.find(entry => entry.time === match.time).widest, match.widest);
  assert.equal(trace.find(entry => entry.time === match.time).visible, false);
  assert.equal(trace.find(entry => entry.time === match.opportunity.time).visible, true);
  assert.ok(trace.some(entry => entry.widest > 6));
});
