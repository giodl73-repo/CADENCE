import assert from "node:assert/strict";
import { test } from "node:test";
import { cloudExcess, crustPulseExcess } from "../web/cloud-detectability.js";

test("sample timing can split a brief exposure between adjacent layers", () => {
  assert.deepEqual(cloudExcess(10, 9, 10), [4, 8]);
  assert.deepEqual(cloudExcess(10, 9, 100), [0.4, 0.8]);
});

test("an exposure lasting two sample widths fully covers a layer at any alignment", () => {
  assert.deepEqual(cloudExcess(200, 9, 100), [8, 8]);
  assert.deepEqual(cloudExcess(10, 1, 100), [0, 0]);
});

test("decay-weighted slices preserve an enduring pulse and omit uncovered ages", () => {
  const sample = { youngerKyr: 2000, olderKyr: 2400 };
  assert.equal(crustPulseExcess(sample, 2200, 400, 9, 1390), 8);
  assert.equal(crustPulseExcess(sample, 2500, 100, 9, 1390), 0);
  assert.ok(crustPulseExcess(sample, 2005, 10, 9, 1390) >
    crustPulseExcess(sample, 2395, 10, 9, 1390));
});
