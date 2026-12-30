// Compare two fresh, planar integrations at the same initial New Moon.
// The true anomalies are initial angles measured from the corresponding
// periapsis. All distances, masses and step sizes live in src/lunation.rs.
const angle = Math.PI / 180;

export function monthGrid(wasm, e, lunar, coupled) {
  const rows = [];
  let lowest, highest;
  for (let g = 0; g < (lunar ? 360 : 1); g += 15) {
    const base = wasm.lunation_days(0, 0, lunar, g * angle, coupled);
    const row = [];
    for (let f = 0; f < 360; f += 5) {
      const trial = wasm.lunation_days(e, f * angle, lunar, g * angle, coupled);
      if (![base, trial].every(t => t > 20 && t < 36)) throw Error("No valid phase return.");
      const cell = { f, g, trial, base, minutes: (trial - base) * 1440 };
      if (!lowest || cell.minutes < lowest.minutes) lowest = cell;
      if (!highest || cell.minutes > highest.minutes) highest = cell;
      row.push(cell);
    }
    rows.push(row);
  }
  return { rows, e, lunar, coupled, lowest, highest };
}

export function gridCsv({ rows, e, lunar, coupled }) {
  const lines = [["annual_e", "lunar_e", "coupled", "annual_true_anomaly_deg", "lunar_true_anomaly_deg",
    "trial_days", "circular_reference_days", "change_minutes"]];
  for (const row of rows) {
    for (const { f, g, trial, base, minutes } of row) {
      lines.push([e, lunar, Number(coupled), f, g, trial, base, minutes]);
    }
  }
  return lines.map(line => line.join(",")).join("\r\n") + "\r\n";
}
