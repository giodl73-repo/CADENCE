import assert from "node:assert/strict";
import { test } from "node:test";
import { alignmentWindows, direction, elements, gap, maximumYear, minimumYear, obliquity,
  orbitalVector, vectorCoordinates, vectorGap } from "../web/planet-precession-model.js";

test("Mercury and Saturn reach the same fitted perihelion longitude", () => {
  const angles = [elements.Mercury.apsis, elements.Saturn.apsis];
  const [[first, last]] = alignmentWindows(angles, 360, 0, minimumYear, maximumYear);
  assert.equal(first, last);
  assert.ok(first > -2030 && first < -2025);
  assert.ok(gap(...angles.map(angle => direction(angle, first)), 360) < 1e-9);
});

test("opposite apsides match as axes and directed nodes wrap at 360 degrees", () => {
  assert.deepEqual(alignmentWindows([[0, 0], [180, 0]], 180, 0, 1990, 2010), [[1990, 2010]]);
  assert.deepEqual(alignmentWindows([[0, 0], [180, 0]], 360, 0, 1990, 2010), []);
  assert.deepEqual(alignmentWindows([[359, 0], [1, 0]], 360, 2, 1990, 2010), [[1990, 2010]]);
});

test("three-way alignment needs a single epoch that satisfies every pair", () => {
  assert.deepEqual(alignmentWindows([[0, 1], [0, 0], [1, 0]], 360, 0.5, 1900, 2100), []);
  const [window] = alignmentWindows([[0, 1], [0, 0], [1, 0]], 360, 1, 1900, 2100);
  assert.deepEqual(window.map(Math.round), [2000, 2100]);
});

test("aligned nodes can have differently inclined planes", () => {
  const [[year]] = alignmentWindows([elements.Mercury.node, elements.Mars.node], 360, 0, minimumYear, maximumYear);
  const normalA = orbitalVector(elements.Mercury, year, true);
  const normalB = orbitalVector(elements.Mars, year, true);
  const tiltDifference = Math.abs(direction(elements.Mercury.inclination, year) - direction(elements.Mars.inclination, year));
  assert.ok(tiltDifference > 5.16 && tiltDifference < 5.17);
  assert.ok(Math.abs(vectorGap(normalA, normalB) - tiltDifference) < 1e-10);
});

test("the 3D perihelion vector is in the orbital plane and recovers the longitude at zero tilt", () => {
  const orbit = { apsis: [70, 0], node: [35, 0], inclination: [22, 0] };
  const normal = orbitalVector(orbit, 2000, true);
  const ray = orbitalVector(orbit, 2000, false);
  assert.ok(Math.abs(vectorGap(normal, ray) - 90) < 1e-10);
  const flat = vectorCoordinates(orbitalVector({ ...orbit, inclination: [0, 0] }, 2000, false));
  assert.ok(Math.abs(flat.longitude - 70) < 1e-10);
  assert.equal(flat.latitude, 0);
});

test("the obliquity rotation handles Earth J2000 and the retrograde pole sign", () => {
  const pole = { ra: 0, dec: 90 };
  const eclipticNormal = [0, 0, 1];
  assert.ok(Math.abs(obliquity(eclipticNormal, pole) - 23.43928) < 1e-10);
  assert.ok(Math.abs(obliquity(eclipticNormal, pole, true) - 156.56072) < 1e-10);
});
