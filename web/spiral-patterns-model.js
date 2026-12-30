export function turn(angle) {
  const value = (angle % 360 + 360) % 360;
  return Math.min(value, 360 - value) < 1e-9 ? 0 : value;
}

export function armHistory(wasm, v) {
  const unit = wasm.galactic_circular_myr(1, 1);
  const year = wasm.galactic_circular_myr(v.radius, v.speed);
  const omega = v.speed / v.radius;
  const relative = 360 * (omega - v.pattern) / unit;
  const width = 360 / v.arms;
  const corotation = v.pattern ? v.speed / v.pattern : null;
  const stationary = Math.abs(relative) < 1e-12;
  const crossings = [];
  if (!stationary) {
    // relative * time = phase + k * arm spacing. Always round outward
    // before the explicit window test, including crossings at either end.
    const min = Math.floor((-500 * Math.abs(relative) - v.phase) / width);
    const max = Math.ceil((500 * Math.abs(relative) - v.phase) / width);
    for (let k = min; k <= max; k++) {
      const time = (v.phase + k * width) / relative;
      if (Math.abs(time) <= 500 + 1e-10)
        crossings.push({ time, arm: 1 + ((k % v.arms) + v.arms) % v.arms, angle: turn(360 * time / year) });
    }
    crossings.sort((a, b) => a.time - b.time);
  }
  return { unit, year, omega, relative, corotation, stationary, crossings, width,
    period: stationary ? null : width / Math.abs(relative) };
}

export function nearestArm(model, phase, t) {
  const delta = model.relative * t - phase;
  return Math.abs(delta - model.width * Math.round(delta / model.width));
}

export function nodeHistory(wasm, { omega, nu }) {
  const vertical = wasm.galactic_circular_myr(1, nu);
  const at = n => {
    const diff = wasm.ascending_node_angle(omega, nu, n);
    return { n, diff, time: n * vertical, azimuth: turn(diff), orbit: turn(360 * n * omega / nu),
      height: Math.sin(2 * Math.PI * n) };
  };
  return { at, rising: [0, 1, 2, 3, 4].map(at), vertical, signedRate: omega - nu };
}
