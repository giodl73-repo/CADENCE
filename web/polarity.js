import { bindComparison, tableRows } from "./field-tools.js";
import { reversalHistory } from "./history-model.js";

const get = id => document.getElementById(id);
bindComparison(get("polarity"), ({ lookback }) => {
  const limit = Number(lookback);
  const data = reversalHistory(limit);
  get("gap-stats").textContent = data.ages.length + " reversal ages · " + data.gaps.length +
    " complete gaps. Range " + data.smallest + "–" + data.largest + " kyr, median " + data.median + " kyr.";
  const ctx = get("polarity-strip").getContext("2d");
  ctx.clearRect(0, 0, 900, 158);
  const x = age => 25 + Math.round(850 * age / limit);
  for (const b of data.bands) {
    ctx.fillStyle = b.normal ? "#93e4d2" : "#f5cc91";
    ctx.fillRect(x(b.younger), 18, x(b.older) - x(b.younger), 74);
  }
  ctx.fillStyle = "#c2d5dd";
  ctx.font = "17px system-ui";
  ctx.textAlign = "center";
  for (let age = 0; age <= limit; age += 1000) {
    ctx.fillText(age / 1000, x(age), 116);
  }
  ctx.fillText("Millions of years before present", 450, 145);
  tableRows(get("polarity-rows"), data.bands.map(b => [
    b.normal ? "Normal" : "Reversed", b.younger, b.older,
    (b.older - b.younger) + (b.clipped ? " (clipped)" : ""),
  ]));
});
