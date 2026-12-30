// Model windows and monthly declination extrema in UT, using the atlas ephemeris.
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { strict as assert } from "node:assert";
const a = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
const day = 86400000;
const start = Date.UTC(1900, 0, 1) / day;
const end = Date.UTC(2101, 0, 1) / day;
const round = n => +n.toFixed(5);
const date = d => new Date(d * day);

function declination(d) {
  const t = date(d);
  return a.EquatorFromVector(a.RotateVector(a.Rotation_EQJ_EQD(t), a.GeoMoon(t))).dec;
}

function turns(step) {
  const output = [];
  let prev = declination(start - 2 * step);
  let mid = declination(start - step);
  for (let d = start; d <= end + step; d += step) {
    const next = declination(d);
    if ((mid - prev) * (next - mid) <= 0) {
      const sign = mid > prev ? 1 : -1;
      let lo = d - 2 * step, hi = d;
      while (hi - lo > 0.0001) {
        const third = (hi - lo) / 3;
        if (sign * (declination(lo + third) - declination(hi - third)) > 0) hi -= third;
        else lo += third;
      }
      const t = (hi + lo) / 2;
      if (t >= start && t < end) output.push([round(t), round(declination(t))]);
    }
    prev = mid;
    mid = next;
  }
  return output;
}

// Positive where the instantaneous lunar orbital plane can intersect the
// umbral cone expanded by one lunar radius at the current Moon distance.
function margin(d) {
  const t = date(d);
  const { x, y, z, vx, vy, vz } = a.GeoMoonState(t);
  const h = [y * vz - z * vy, z * vx - x * vz, x * vy - y * vx];
  const sun = a.GeoVector("Sun", t, true);
  const sine = (sun.x * h[0] + sun.y * h[1] + sun.z * h[2]) /
    (Math.hypot(...h) * sun.Length());
  const au = 149597870.7, earth = 6378.1 * 86 / 85;
  const halfAngle = Math.asin((695700 - earth) / (sun.Length() * au));
  const limit = Math.asin((earth + 1737.4) / (Math.hypot(x, y, z) * au)) - halfAngle;
  return limit - Math.asin(Math.abs(sine));
}

function windows(step) {
  const output = [];
  let open = null;
  for (let d = start - 45; d < end + 45; d += step) {
    const inside = margin(d) >= 0;
    if (inside === (open !== null)) continue;
    let lo = d - step, hi = d;
    while (hi - lo > 0.00001) {
      const mid = (lo + hi) / 2;
      if ((margin(mid) >= 0) === inside) hi = mid;
      else lo = mid;
    }
    const edge = round((hi + lo) / 2);
    if (inside) open = edge;
    else {
      if ((open + edge) / 2 >= start && (open + edge) / 2 < end) output.push([open, edge]);
      open = null;
    }
  }
  return output;
}

const extrema = turns(1);
const seasons = windows(0.5);
if (process.argv.includes("--verify")) {
  for (const [original, other] of [[extrema, turns(0.5)], [seasons, windows(0.25)]]) {
    assert.equal(original.length, other.length);
    const max = Math.max(...original.flatMap((r, i) => r.map((v, j) => Math.abs(v - other[i][j]))));
    console.log(original.length, "rows, largest change at half step", max);
    assert(max < 0.001);
  }
}
let eclipse = a.SearchLunarEclipse(date(start - 45));
let peaks = 0;
const exceptions = [];
while (eclipse.peak.date < date(end + 45)) {
  const t = eclipse.peak.date.getTime() / day;
  if (eclipse.kind !== "penumbral" && t >= seasons[0][0] && t <= seasons.at(-1)[1]) {
    const window = seasons.find(([lo, hi]) => t >= lo && t <= hi);
    if (window) {
      assert.equal(window.length, 2);
      window.push(round(t), eclipse.kind);
      peaks++;
    } else {
      // Preserve grazing disagreements between shadow prescriptions.
      const arcsec = margin(t) * 180 * 3600 / Math.PI;
      assert(eclipse.kind === "partial" && arcsec >= -60, "Check the shadow model");
      exceptions.push([round(t), round(arcsec), round(eclipse.obscuration)]);
    }
  }
  eclipse = a.NextLunarEclipse(eclipse.peak);
}
const spans = seasons.map(([lo, hi]) => hi - lo).sort((x, y) => x - y);
console.log("Turns, windows, umbral peaks", extrema.length, spans.length, peaks);
console.log("Window days", spans[0], spans[Math.floor(spans.length / 2)], spans.at(-1));
console.log("Excluded partials [UT days, margin arcsec, obscuration]", exceptions);
writeFileSync(new URL("../web/data/lunar-windows.json", import.meta.url), JSON.stringify({
  source: "Astronomy Engine 2.1.19", epoch: "1970-01-01T00:00:00Z",
  units: "UT days from epoch, degrees", turns: ["day", "declination"],
  windows: ["opening", "closing", "optional peak", "optional type"], extrema, seasons,
  outside: ["peak", "margin arcsec", "obscuration fraction"], exceptions,
}) + "\n");
