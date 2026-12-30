// Integer milliseconds since 2000-01-01 12:00:00 TT. Date is used only
// for proleptic Gregorian label arithmetic. JavaScript cannot label :60.
const day = 86400000;
const noon = Date.UTC(2000, 0, 1, 12);
const ttTai = 32184;
// Effective UTC dates after the initial TAI−UTC of 10 s. All steps
// through IERS Bulletin C 72 are positive. USNO ser7/tai-utc.dat.
export const leaps = [
  "1972-07", "1973-01", "1974-01", "1975-01", "1976-01", "1977-01", "1978-01",
  "1979-01", "1980-01", "1981-07", "1982-07", "1983-07", "1985-07", "1988-01",
  "1990-01", "1991-01", "1992-07", "1993-07", "1994-07", "1996-01", "1997-07",
  "1999-01", "2006-01", "2009-01", "2012-07", "2015-07", "2017-01",
].map(month => Date.parse(month + "-01T00:00Z"));
const first = Date.UTC(1972, 0, 1), limit = Date.UTC(2027, 0, 1);

function checkUTC(ms) {
  if (!(ms >= first && ms < limit)) throw new Error("Use UTC dates in 1972–2026, the scope of this leap table.");
}
function midnight(date) {
  const ms = Date.parse(date + "T00:00Z");
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== date)
    throw new Error("Check the calendar date.");
  return ms;
}

export function utcToTT(date, label) {
  const match = /^(\d\d):(\d\d):(\d\d)(?:\.(\d{1,3}))?$/.exec(label);
  if (!match) throw new Error("Use HH:MM:SS or HH:MM:SS.sss for the UTC time.");
  const h = +match[1], m = +match[2], s = +match[3], dt = +(match[4] || "").padEnd(3, "0");
  const start = midnight(date);
  checkUTC(start);
  if (h > 23 || m > 59 || s > 60) throw new Error("Check hours, minutes and seconds.");
  if (s === 60 && (h !== 23 || m !== 59 || !leaps.includes(start + day)))
    throw new Error("This UTC label does not fall on an inserted leap second.");
  const offset = 10 + leaps.filter(t => t <= start).length;
  return start - noon + ttTai + (h * 3600 + m * 60 + s + offset) * 1000 + dt;
}

export function ttToUTC(ms) {
  if (!Number.isSafeInteger(ms)) throw new Error("Use a whole number of milliseconds.");
  let offset = 10, label, inserted = false;
  for (const epoch of leaps) {
    const step = epoch - noon + ttTai + offset * 1000;
    if (ms < step) break;
    if (ms < step + 1000) {
      inserted = true;
      label = new Date(epoch - 1000 + (ms - step)).toISOString().replace(":59.", ":60.");
      break;
    }
    offset++;
  }
  if (!inserted) {
    const t = ms + noon - ttTai - offset * 1000;
    checkUTC(t);
    label = new Date(t).toISOString();
  }
  return { label, inserted, ms, offset, tt: new Date(ms + noon).toISOString().slice(0, -1) };
}

export function c04Rows(data) {
  const start = midnight(data.start);
  return data.days.flatMap((d, i) => d ? [{
    ms: start + i * day, lod: d[0] / 1e4, error: d[1] / 1e4,
    ut1: d[2] / 1e7, utError: d[3] / 1e7,
  }] : []);
}

// Optional import of the same daily C04 format used by refresh-rotation.py.
export function readC04(text) {
  const rows = [];
  if (!/^#.*UT1-UTC\(s\).*LOD\(s\).*LOD Er/m.test(text))
    throw new Error("Expected the IERS C04 midnight text header including LOD(s) and LOD Er.");
  for (const [i, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const nums = line.split(/\s+/).map(Number);
    const [year, month, date, hour, mjd] = nums;
    const ms = Date.UTC(year, month - 1, date);
    const d = new Date(ms);
    if (nums.length !== 21 || !nums.every(Number.isFinite) || hour !== 0 ||
        year < 1962 || year > 2100 || d.getUTCFullYear() !== year || d.getUTCMonth() + 1 !== month ||
        d.getUTCDate() !== date || mjd !== ms / day + 40587 || nums[20] < 0 || nums[15] < 0 ||
        Math.abs(nums[12]) >= 1 || nums[20] >= 1 || Math.abs(nums[7]) >= 10 || nums[15] >= 10 ||
        (rows.length && rows.at(-1).ms >= ms))
      throw new Error("Check the 21 values, midnight epoch and date order on line " + (i + 1) + ".");
    rows.push({ ms, lod: nums[12] * 1000, error: nums[20] * 1000, ut1: nums[7], utError: nums[15] });
  }
  if (!rows.length) throw new Error("No daily records in this file.");
  return rows;
}

export function rotationRank(all, { begin, finish, order, count }) {
  const a = midnight(begin), b = midnight(finish);
  if (a > b) throw new Error("The start must be on or before the end.");
  const rows = all.filter(r => r.ms >= a && r.ms <= b);
  if (!rows.length) throw new Error("No estimates in those dates. Check the series coverage.");
  const direction = order === "Longest" ? -1 : 1;
  const top = rows.slice().sort((x, y) => direction * (x.lod - y.lod) || x.ms - y.ms).slice(0, count);
  const missing = (rows.at(-1).ms - rows[0].ms) / day + 1 - rows.length;
  const outside = (b - a) / day + 1 - rows.length - missing;
  const overlaps = rows.filter(r => Math.abs(r.lod - top[0].lod) <= r.error + top[0].error).length - 1;
  return { rows, top, missing, outside, overlaps };
}

export function orientationEstimate(dut1, date) {
  const u = (midnight(date) - noon) / day + dut1 / 86400;
  const angle = (0.7790572732640 + 1.00273781191135448 * u) % 1;
  return ((angle + 1) % 1) * 360;
}

export function rotationShift(seconds, latitude) {
  const degrees = seconds * 360 * 1.00273781191135448 / 86400;
  const distance = degrees * Math.PI / 180 * 6371 * Math.cos(latitude * Math.PI / 180);
  return { degrees, distance };
}
