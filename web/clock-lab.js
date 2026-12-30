import { bindComparison, loadData, tableRows } from "./field-tools.js";
import { byId, tell, csv, lines, tint, saveDates } from "./observatory.js";
import {
  utcToTT, ttToUTC, c04Rows, readC04, rotationRank, orientationEstimate, rotationShift,
} from "./clock-lab-model.js";

const date = ms => new Date(ms).toISOString().slice(0, 10);
const put = (id, rows) => tableRows(byId(id), rows);
const signed = (x, n) => (x > 0 ? "+" : "") + x.toFixed(n);
const daily = loadData("earth-rotation.json").then(c04Rows);
const file = byId("c04"), form = byId("rotation-form");
byId("reset-c04").addEventListener("click", () => {
  file.value = "";
  form.requestSubmit();
});

bindComparison(form, async v => {
  const local = file.files[0];
  if (local?.size > 12 * 1024 * 1024) throw new Error("Use a C04 text file under 12 MiB.");
  const all = local ? readC04(await local.text()) : await daily;
  const source = local ? "Local C04 file" : "IERS C04 snapshot";
  const { rows, top, missing, outside, overlaps } = rotationRank(all, v);
  const values = r => [date(r.ms), signed(r.lod, 4), r.error.toFixed(4), signed(r.ut1, 7),
    r.utError.toFixed(7), orientationEstimate(r.ut1, date(r.ms)).toFixed(6)];
  const points = [];
  rows.forEach((r, i) => {
    if (i && r.ms - rows[i - 1].ms > 86400000) points.push([r.ms, null]);
    points.push([r.ms, r.lod]);
  });
  return () => {
    tell("rotation-summary", source + " · " + rows.length.toLocaleString("en-US") + " estimates from " +
      date(rows[0].ms) + " to " + date(rows.at(-1).ms) + " · " + missing + " missing dates inside this span · " +
      outside + " requested dates beyond these endpoints.");
    tell("history-note", date(top[0].ms) + " ranks first at " + signed(top[0].lod, 4) + " ± " +
      top[0].error.toFixed(4) + " ms. Other estimates with overlapping error bars in this selection: " + overlaps + ".");
    put("ranks", top.map(values));
    const long = rows.at(-1).ms - rows[0].ms > 365 * 86400000 * 3;
    lines("history", [{ points }, { points: top.map(r => [r.ms, r.lod]), color: tint[1], size: 4, dots: true }],
      { formatX: t => long ? date(t).slice(0, 4) : date(t), marks: [{ level: 0 }],
        xlabel: "UTC date · excess over 86,400 s (ms)" });
    csv("rank-csv", "length-of-day", ["date_utc", "lod_ms", "lod_error_ms", "ut1_minus_utc_s",
      "ut1_error_s", "earth_rotation_deg", "source"], rows.map(r => [...values(r), source]));
    saveDates("rank-tsv", "rotation-ranks", top.map(r => [v.order + " · " + signed(r.lod, 4) + " ms",
      r.ms, r.ms, source + " · 0h UTC · " + v.begin + " to " + v.finish + " · error " + r.error.toFixed(4) + " ms"]));
  };
});

bindComparison(byId("epoch-form"), v => {
  const ms = v.direction === "UTC" ? utcToTT(v.utcDate, v.utcClock) : Math.round(v.seconds * 1000);
  const now = ttToUTC(ms);
  tell("epoch-summary", (now.ms / 1000).toFixed(3) + " s · " + now.tt.replace("T", " ") + " TT = " +
    now.label.replace("T", " ").replace("Z", " UTC") + (now.inserted ? " · inserted second." : "."));
  const rows = [];
  for (const offset of [-1000, 0, 1000]) {
    let s;
    try { s = ttToUTC(ms + offset); }
    catch { continue; } // The first or last neighbor can be outside the table.
    rows.push([(s.ms / 1000).toFixed(3), s.label, s.offset, (s.offset + 32.184).toFixed(3)]);
  }
  put("labels", rows);
  csv("clock-csv", "tt-utc", ["tt_sec_j2000", "utc", "tai_minus_utc_s", "tt_minus_utc_s"], rows);
});

bindComparison(byId("shift-form"), ({ delta, latitude }) => {
  const r = rotationShift(delta, latitude);
  tell("shift-summary", "At " + latitude + "° the change is " + Math.abs(r.distance).toFixed(2) + " km" +
    (delta && Math.abs(latitude) < 90 ? (delta > 0 ? " eastward." : " westward.") : ".") +
    " This is a sensitivity calculation. It assigns no probability to that change.");
  put("shifts", [...new Set([0, latitude, 60])].map(lat => {
    const x = rotationShift(delta, lat);
    return [lat + "°", Math.abs(lat) < 90 ? signed(x.degrees, 5) + "°" : "Pole", signed(x.distance, 2)];
  }));
});
