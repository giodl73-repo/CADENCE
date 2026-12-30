import { bindComparison, bindData, loadModel, plot, tableRows } from "./field-tools.js";
import { boundaries, compareAges, seasonalFlux } from "./climate-lab-model.js";

const get = id => document.getElementById(id);

function chart(rows) {
  const ymax = 100 * Math.max(1, Math.ceil(Math.max(...rows[0].flux, ...rows[1].flux) / 100));
  plot(get("flux-chart"), (ctx, { width, left, right, bottom, x, y }) => {
    ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const h = y(i / 4);
      ctx.fillStyle = "#c2d5dd";
      ctx.fillText(i * ymax / 4, left - 7, h + 5);
      ctx.fillStyle = "#385161";
      ctx.fillRect(left, h, right - left, 1);
    }
    ctx.textAlign = "center";
    for (const [i, month] of ["Mar", "Jun", "Sep", "Dec", ""].entries()) {
      ctx.fillStyle = "#c2d5dd";
      const degrees = (i * 90) + "°";
      if (width < 550) {
        ctx.fillText(degrees, x(i / 4), bottom + 19);
        ctx.fillText(month, x(i / 4), bottom + 37);
      } else {
        ctx.fillText((degrees + " " + month).trim(), x(i / 4), bottom + 30);
      }
    }
    for (const [i, color] of ["#93e4d2", "#f5cc91"].entries()) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = width < 550 ? 2 : 3;
      ctx.setLineDash(i ? [8, 5] : []);
      rows[i].flux.forEach((value, j) => ctx.lineTo(x(j / 360), y(value / ymax)));
      ctx.stroke();
    }
  });
}

bindData(get("flux"), loadModel(), (model, values) => {
  const rows = seasonalFlux(model, values);
  const change = rows[1].flux[90] - rows[0].flux[90];
  get("flux-count").textContent = "Moving perihelion half an orbit changes June-solstice sunlight from " +
    rows[0].flux[90].toFixed(1) + " to " + rows[1].flux[90].toFixed(1) + " W/m² (" +
    (change >= 0.05 ? "+" : "") + (Math.abs(change) < 0.05 ? 0 : change).toFixed(1) + ").";
  chart(rows);
  tableRows(get("flux-rows"), rows.map(row => [
    row.label, row.obliquity + "°", ...[0, 90, 180, 270].map(i => row.flux[i].toFixed(1)),
    row.summer.toFixed(1),
  ]));
});

bindComparison(get("ages"), values => {
  const rows = compareAges(values);
  const label = ({ age, error }) => age + (values.errors === "counting" ? " ± " + error : "");
  get("age-summary").textContent = "Greenland onset " + label(boundaries.onset) + " years BP. End " +
    label(boundaries.end) + " years BP. Your interval · " + rows.at(-1).crossing + ".";
  tableRows(get("age-rows"), rows.map(row => [
    row.label, row.hi + "–" + row.lo, row.crossing, row.onset, row.end,
  ]));
});
