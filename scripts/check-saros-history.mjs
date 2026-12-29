import { readFileSync } from "node:fs";
import { dayMs, longitudeChange, selectComparison } from "../web/saros-map-model.js";

const source = new URL("../web/data/saros-map.json", import.meta.url);
const { families } = JSON.parse(readFileSync(source, "utf8"));
const lastDate = "2024-12-31";
const report = [];

for (const [family, { rows }] of Object.entries(families)) {
  const historical = rows.filter(row => row.tdDate <= lastDate);
  for (const step of [1, 3]) {
    const pairs = historical.map(row => selectComparison(historical, row.id, step))
      .filter(pair => pair.length === 2);
    const longitudes = pairs.map(([first, next]) => longitudeChange(first.lon, next.lon));
    const days = pairs.map(([first, next]) => (Date.parse(next.utc) - Date.parse(first.utc)) / dayMs);
    report.push({
      family, Saros: step, pairs: pairs.length,
      "min days": Math.min(...days).toFixed(3), "max days": Math.max(...days).toFixed(3),
      "min longitude shift": Math.min(...longitudes).toFixed(1),
      "max longitude shift": Math.max(...longitudes).toFixed(1),
    });
  }
}
console.log(`NASA catalog entries through ${lastDate}`);
console.table(report);
