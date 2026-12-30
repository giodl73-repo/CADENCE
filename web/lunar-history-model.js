// File layout and radius follow the AstroGeo22 README. A raw file is
// supplied locally. No data download is triggered by opening the atlas.
export const digest = "a16c34c90617d9535a3502358183b67853bf6307eb73d4076846c9d1a2c4918c";
const radius = 6378.1366;
const precession = rate => 1296000 / rate;
export const historyFields = {
  phase: ["Phase month", "modern days", 2],
  sidereal: ["Sidereal month", "modern days", 2],
  spin: ["Solar day", "hours", 2],
  axis: ["Lunar semimajor axis", "km", 0],
  tilt: ["Obliquity", "degrees", 2],
  period: ["Lunisolar precession", "years per turn", 1],
  rate: ["Precession rate", "arcsec/year", 2],
};

function range(row, column, convert = x => x) {
  const [value, a, b] = row.slice(column, column + 3).map(convert);
  // Reciprocal periods reverse ordering. The 0.001 Ga input also has
  // several labeled min/max pairs in descending numerical order.
  return [value, Math.min(a, b), Math.max(a, b)];
}

export function historyRow(row, wasm) {
  const axis = range(row, 1, r => r * radius);
  const spin = range(row, 4);
  const sidereal = axis.map(km => wasm.lunar_sidereal_days(km));
  const phase = sidereal.map(days => wasm.synodic_days(365.25, days));
  return { ma: Math.round(row[0] * 1000), axis, spin, sidereal, phase,
    localPhase: phase[0] * 24 / spin[0], localOrbit: sidereal[0] * 24 / spin[0],
    tilt: range(row, 7), rate: range(row, 10), period: range(row, 10, precession) };
}

export async function readHistory(raw, wasm) {
  const input = raw.replaceAll("\r\n", "\n");
  if (!globalThis.crypto?.subtle) throw Error("File verification needs HTTPS or localhost.");
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  const hex = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
  if (hex !== digest) throw Error("This file differs from the checked AstroGeo22.txt. Use the linked original file.");
  const rows = input.trimEnd().split("\n").slice(1);
  if (rows.length !== 4430) throw Error("Expected 4,430 samples from AstroGeo22.");
  return rows.map((line, i) => {
    const record = line.trim().split(/\s+/).map(Number);
    if (record.length !== 13 || record[0] !== i / 1000 || record.slice(1).some(n => !Number.isFinite(n) || n <= 0)) {
      throw Error("Check the sample at " + i + " Ma.");
    }
    return historyRow(record, wasm);
  });
}
