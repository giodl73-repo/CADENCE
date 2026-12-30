import { bindData, loadModel, tableRows } from "./field-tools.js";
import { parents, parentNodes } from "./history-model.js";

bindData(document.getElementById("parent-form"), loadModel(), (model, { parent, turn }) => {
  const rows = parentNodes(model, parent, turn);
  const p = parents[parent];
  document.getElementById("orbit-reference").textContent = p.name + " · JPL solution " + p.solution +
    " · epoch JD " + p.jd + " TDB · a = " + p.a.toFixed(5) + " AU · e = " + p.e.toFixed(6) +
    " · ω = " + rows[0].omega.toFixed(4) + "°" + (turn ? " (hypothetical rotation)." : ".");
  tableRows(document.getElementById("node-rows"), rows.map(row => [
    row.kind, row.longitude.toFixed(3) + "°", row.radius.toFixed(4), (row.radius - 1).toFixed(4),
  ]));
});
