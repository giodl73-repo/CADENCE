const radians = Math.PI / 180;
const polynomial = (terms, t) => terms.reduceRight((sum, value) => sum * t + value, 0);

export function poleAt(model, year) {
  const t = (year - 2000) / 100;
  let ra = polynomial(model.ra, t);
  let dec = polynomial(model.dec, t);
  for (const term of model.periodic) {
    const phase = polynomial(term.phase, t) * radians;
    ra += term.sinRa * Math.sin(phase);
    dec += term.cosDec * Math.cos(phase);
  }
  if (dec > 90 || dec < -90) {
    dec = Math.sign(dec) * 180 - dec;
    ra += 180;
  }
  return { ra: ((ra % 360) + 360) % 360, dec };
}

export function thresholdWindows(samples, limit, measure) {
  const windows = [];
  let start = samples[0][1] <= limit ? samples[0][0] : undefined;
  for (let index = 1; index < samples.length; index++) {
    const [before, leftValue] = samples[index - 1];
    const [after, rightValue] = samples[index];
    const wasInside = leftValue <= limit;
    if (wasInside === (rightValue <= limit)) continue;
    let left = before;
    let right = after;
    for (let step = 0; step < 22; step++) {
      const middle = (left + right) / 2;
      if ((measure(middle) <= limit) === wasInside) left = middle;
      else right = middle;
    }
    if (wasInside) {
      windows.push([start, left]);
      start = undefined;
    } else {
      start = right;
    }
  }
  if (start !== undefined) windows.push([start, samples.at(-1)[0]]);
  return windows;
}
