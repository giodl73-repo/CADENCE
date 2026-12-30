import { ancientSettings, monthSettings, months, lunarDisk } from "./ancient-month-model.js";

const el = id => document.getElementById("month-" + id);
const precision = n => n.toFixed(1);
const labels = {
  hours: n => n.toFixed(2) + " h",
  axis: n => n.toLocaleString("en-US") + " km",
  localDays: n => n.toFixed(1), lunations: n => n.toFixed(2),
};

export function showMonths(wasm) {
  const params = new URLSearchParams(location.search);
  const values = monthSettings(params);
  const time = el("time");
  const play = el("play");
  const names = Object.keys(ancientSettings);
  const initial = Number(params.get("elapsed"));
  let elapsed = initial >= 0 && initial <= 32 ? initial : 0;
  let anchor = params.get("end");
  let frame, previous;
  let cases = months(wasm, values);
  if (!cases.some(c => c.id === anchor)) anchor = params.has("elapsed") ? null : "joffre";

  function pause() {
    cancelAnimationFrame(frame);
    frame = previous = undefined;
    play.textContent = "Play";
  }

  const cards = cases.map(({ age, date, id }) => {
    const node = el("card").content.firstElementChild.cloneNode(true);
    node.id = "month-" + id;
    node.querySelector("h3").textContent = id === "elatina" ? "Elatina" : age;
    node.querySelector(".month-date").textContent = date;
    const jump = node.querySelector("button");
    jump.setAttribute("aria-label", "End of one phase cycle · " + age);
    jump.addEventListener("click", () => {
      pause();
      anchor = id;
      display();
    });
    el("cases").append(node);
    return node;
  });

  function display() {
    if (anchor) elapsed = cases.find(c => c.id === anchor).phase;
    time.value = elapsed;
    const reading = elapsed.toFixed(2) + " × 24 h";
    time.setAttribute("aria-valuetext", elapsed.toFixed(2) + " days of 24 hours");
    el("clock").textContent = reading;
    for (const [i, card] of cards.entries()) {
      const { id, phase } = cases[i];
      const { d, lit, turns, name } = lunarDisk(elapsed, phase);
      card.querySelector("path").setAttribute("d", d);
      card.querySelector(".month-phase").textContent = name;
      card.querySelector(".month-lit").textContent = Math.round(lit * 100) + "% lit";
      card.querySelector(".month-percent").textContent = (100 * turns).toFixed(1) + "%";
      card.querySelector("button").setAttribute("aria-pressed", id === anchor);
    }
    const query = new URLSearchParams(values);
    if (anchor) query.set("end", anchor);
    else query.set("elapsed", elapsed.toFixed(2));
    el("share").href = "lunar.html?" + query + "#ancient-month";
  }

  function calculate() {
    cases = months(wasm, values);
    for (const name of names) {
      el(name).value = values[name];
      el(name + "-out").textContent = labels[name](values[name]);
      el(name).setAttribute("aria-valuetext", el(name + "-out").textContent);
    }
    for (const [i, card] of cards.entries()) {
      const { phase, local, hours, stars, id } = cases[i];
      const digits = id === "today" ? 2 : 1;
      card.querySelector(".month-fixed").textContent = phase.toFixed(digits);
      card.querySelector(".month-local").textContent = local.toFixed(digits);
      card.querySelector(".month-hours").textContent = precision(hours);
      card.querySelector(".month-stars").textContent = stars.toFixed(digits);
    }
    const [j, e, modern] = cases;
    el("comparison").textContent = "Compared with today, one phase cycle takes about " +
      precision(modern.phase - j.phase) + " fewer 24-hour days at Joffre and " +
      precision(modern.phase - e.phase) + " fewer at Elatina. At the selected Earth rotation rates, " +
      "those cycles span " + precision(j.local) + " and " + precision(e.local) + " local days.";
    display();
  }

  function advance(now) {
    elapsed = Math.min(32, elapsed + (previous === undefined ? 0 : Math.min(100, now - previous)) / 500);
    previous = now;
    display();
    if (elapsed >= 32) pause();
    else frame = requestAnimationFrame(advance);
  }

  for (const name of names) {
    const { min, max, step, initial } = ancientSettings[name];
    Object.assign(el(name), { min, max, step });
    if (initial !== values[name]) el("choices").open = true;
    el(name).addEventListener("input", () => {
      pause();
      values[name] = el(name).valueAsNumber;
      calculate();
    });
  }
  const [shortJ, longE] = months(wasm, { ...values, axis: ancientSettings.axis.min, lunations: ancientSettings.lunations.min });
  const [longJ, shortE] = months(wasm, { ...values, axis: ancientSettings.axis.max, lunations: ancientSettings.lunations.max });
  el("range").textContent = "Across the slider limits, a phase cycle takes " + precision(shortJ.phase) + "–" +
    precision(longJ.phase) + " modern days for Joffre and " + precision(shortE.phase) + "–" +
    precision(longE.phase) + " for Elatina. Changing only the local day length or daily count leaves elapsed hours unchanged.";
  play.addEventListener("click", () => {
    if (frame !== undefined) return pause();
    anchor = null;
    if (elapsed >= 32) elapsed = 0;
    play.textContent = "Pause";
    frame = requestAnimationFrame(advance);
  });
  el("zero").addEventListener("click", () => {
    pause();
    anchor = null;
    elapsed = 0;
    display();
  });
  time.addEventListener("input", () => {
    pause();
    anchor = null;
    elapsed = time.valueAsNumber;
    display();
  });
  el("reset").addEventListener("click", () => {
    pause();
    Object.assign(values, monthSettings(new URLSearchParams()));
    calculate();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  calculate();
  el("demo").hidden = false;
  el("error").hidden = true;
  if (location.hash === "#ancient-month") document.getElementById("ancient-month").scrollIntoView();
}
