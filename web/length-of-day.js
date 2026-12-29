const bands = [
  { label: "Fortnightly", first: 13, last: 15 },
  { label: "Monthly", first: 26, last: 30 },
];

export function lengthOfDaySpectrum(records) {
  const center = (records.length - 1) / 2;
  const mean = records.reduce((sum, row) => sum + row[3], 0) / records.length;
  const slope = records.reduce((sum, row, i) => sum + (i - center) * (row[3] - mean), 0) /
    (records.length * (records.length ** 2 - 1) / 12);
  const tapered = records.map((row, i) => {
    const time = i - center;
    return (row[3] - mean - slope * time) * (1 + Math.cos(Math.PI * time / center)) / 2;
  });

  return bands.map(({ label, first, last }) => {
    const points = Array.from({ length: (last - first) * 100 + 1 }, (_, index) => {
      const period = first + index / 100;
      const rate = 2 * Math.PI / period;
      let real = 0, imaginary = 0;
      for (let i = 0; i < tapered.length; i++) {
        const phase = rate * (i - center);
        real += tapered[i] * Math.cos(phase);
        imaginary += tapered[i] * Math.sin(phase);
      }
      return { period, power: real ** 2 + imaginary ** 2 };
    });
    const peak = points.reduce((strongest, point) => point.power > strongest.power ? point : strongest);
    return { label, first, last, points, peak };
  });
}

export function renderLengthOfDay(records) {
  const status = document.getElementById("lod-status");
  const canvas = document.getElementById("lod-spectrum");
  canvas.hidden = true;
  if (records.length < 366 || records.some(row => !Number.isFinite(row[3]))) {
    status.textContent = "Load at least one year of daily IERS 20 C04 data with a length-of-day column.";
    return;
  }
  const spectra = lengthOfDaySpectrum(records);
  const maxPower = Math.max(...spectra.map(band => band.peak.power));
  if (!maxPower) {
    status.textContent = "The selected interval has no resolved length-of-day variation.";
    return;
  }
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  spectra.forEach(({ label, first, last, points, peak }, index) => {
    const left = index * 420 + 45;
    const x = period => left + (period - first) / (last - first) * 360;
    const y = power => 232 - 170 * power / maxPower;
    ctx.font = "18px system-ui";
    ctx.fillStyle = "#e7edee";
    ctx.fillText(label, left, 35);
    for (let period = first; period <= last; period++) ctx.fillText(`${period} d`, x(period) - 15, 265);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#93e4d2";
    ctx.beginPath();
    points.forEach(({ period, power }, i) => {
      if (i) ctx.lineTo(x(period), y(power));
      else ctx.moveTo(x(period), y(power));
    });
    ctx.stroke();
    ctx.fillStyle = "#f5cc91";
    ctx.beginPath();
    ctx.arc(x(peak.period), y(peak.power), 5, 0, 2 * Math.PI);
    ctx.fill();
  });
  status.textContent = spectra.map(({ label, peak }) => `${label} peak ${peak.period.toFixed(2)} days.`).join(" ");
  canvas.hidden = false;
}
