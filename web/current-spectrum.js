// One-sided Welch density, in (m/s)^2 per cycle/day. Each FFT has a power-of-two length.
function fftPower(values) {
  const n = values.length;
  const re = Float64Array.from(values), im = new Float64Array(n);
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [re[i], re[j]] = [re[j], re[i]];
  }
  for (let length = 2; length <= n; length *= 2) {
    for (let j = 0; j < length / 2; j++) {
      const angle = -2 * Math.PI * j / length;
      const c = Math.cos(angle), s = Math.sin(angle);
      for (let i = j; i < n; i += length) {
        const k = i + length / 2;
        const x = re[k] * c - im[k] * s;
        const y = re[k] * s + im[k] * c;
        re[k] = re[i] - x;
        im[k] = im[i] - y;
        re[i] += x;
        im[i] += y;
      }
    }
  }
  return re.slice(0, 1 + n / 2).map((r, i) => r * r + im[i] * im[i]);
}

export function currentSpectrum({ hours, values }, size) {
  if (![128, 256, 512, 1024, 2048, 4096].includes(size) || size > values.length ||
      !(hours > 0) || !values.every(row => row.length === 2 && row.every(Number.isFinite))) {
    throw new Error("Choose a complete two-component series and a shorter FFT length.");
  }
  const rate = 24 / hours, df = rate / size;
  const window = Array.from({ length: size }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / size));
  const weight = window.reduce((s, w) => s + w * w, 0);
  const bins = Array.from({ length: 1 + size / 2 }, (_, i) => ({ f: i * df, u: 0, v: 0 }));
  let count = 0;
  for (let start = 0; start + size <= values.length; start += size / 2) {
    for (const [column, key] of ["u", "v"].entries()) {
      const raw = window.map((_, i) => values[start + i][column] / 100);
      const mean = raw.reduce((s, v) => s + v, 0) / size;
      const power = fftPower(window.map((w, i) => w * (raw[i] - mean)));
      for (const [i, value] of power.entries()) {
        const sides = i === 0 || i === size / 2 ? 1 : 2;
        bins[i][key] += sides * value / (rate * weight);
      }
    }
    count++;
  }
  for (const b of bins) {
    b.u /= count;
    b.v /= count;
    b.ke = (b.u + b.v) / 2;
  }
  return { bins, count, df, nyquist: rate / 2 };
}

export function spectralBand(spectrum, low, high) {
  if (!(high > low && low >= 0 && high <= spectrum.nyquist)) {
    throw new Error("Choose increasing limits inside the sampled frequency range.");
  }
  const bins = spectrum.bins.filter(b => b.f >= low && b.f <= high);
  if (!bins.length) throw new Error("No bin centers in the band. Widen it or increase FFT length.");
  const integrate = rows => rows.reduce((sum, b) => sum + b.ke * spectrum.df, 0);
  return {
    bins, energy: integrate(bins), total: integrate(spectrum.bins),
    peak: bins.reduce((best, b) => b.ke > best.ke ? b : best),
  };
}
