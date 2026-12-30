import { ageQuery } from "./deep-time-data.js";
import { choiceLabel, closestLag, matchesChoice, trialChoices, trialCsv, trialInputs } from "./glacial-trials.js";

const get = id => document.getElementById(id);
const number = value => value.toLocaleString("en-US");
const pct = (n, total) => n > 0 && n / total < .00005 ? "<0.01%" :
  n < total && n / total > .99995 ? ">99.99%" : (100 * n / total).toFixed(2) + "%";

function timing(lags) {
  if (lags.length === 21) return "All offsets";
  if (lags.length > 1) return lags.length + " offsets" + (lags.some(v => Math.abs(v) === 10000) ? " incl. edge" : "");
  const lag = lags[0];
  if (!lag) return "Together";
  return Math.abs(lag) / 1000 + " kyr " + (lag < 0 ? "earlier" : "later") +
    (Math.abs(lag) === 10000 ? " · edge" : "");
}

export function trialPanel(live, choose, download) {
  const panel = get("deep-trials");
  const status = get("deep-trial-status");
  const display = get("deep-trial-results");
  const mode = get("deep-trial-mode");
  const retry = get("deep-trial-retry");
  const body = get("deep-trial-rows");
  const snapshot = live.catalog?.snapshot;
  const both = get("deep-trial-events");
  let active, result, worker, key;
  if (new URLSearchParams(location.search).get("timing") === "zero") mode.value = "zero";

  function show() {
    const { accepted, total, scanSize, rows, onset, options } = result;
    const method = mode.value;
    const ordered = [...rows].sort((a, b) => a[method].asGood - b[method].asGood);
    const selected = ordered.find(row => matchesChoice(row.ids, active.ids));
    const current = selected[method];
    const first = ordered[0][method];
    const tie = ordered.filter(row => row[method].asGood === first.asGood);
    const other = onset === "terminationFull" ? "terminationAll" : "terminationFull";
    const n = onset === "terminationFull" ? "Six full onsets" : "All nine onsets";
    status.textContent = n + " · " + number(scanSize) + " eligible estimates per choice · " +
      number(accepted) + " of " + number(total) + " rotations usable.";
    get("deep-trial-caption").textContent = "36 choices ranked by the share of rotations doing as well";
    get("deep-trial-current").textContent = "Selected · " + choiceLabel(selected.ids) + ". " +
      number(current.asGood) + " of " + number(accepted) + " rotations (" + pct(current.asGood, accepted) +
      ") match or beat its count. Across all 36 choices, " + number(current.any) +
      " rotations (" + pct(current.any, accepted) + ") reach an equally rare rank or better.";
    get("deep-trial-top").textContent = (tie.length > 1 ? tie.length + " choices tie for first" :
      "First by rank · " + choiceLabel(ordered[0].ids)) +
      (method === "best" && tie.length === 1 ? " · " + timing(ordered[0].lags) : "") +
      ". Across all choices, " + pct(first.any, accepted) + " of rotations do as well.";
    both.textContent = other === "terminationAll" ? "Include the three starred events" : "Use six full terminations";
    both.hidden = !live.groups.has(other);
    both.onclick = () => choose([...selected.ids, other], true);
    const columns = ["Fits", "Onset timing", "One choice", "Any of 36"];
    body.replaceChildren(...ordered.map(row => {
      const tr = document.createElement("tr");
      if (row === selected) tr.setAttribute("aria-current", "true");
      const header = document.createElement("th");
      header.scope = "row";
      const button = document.createElement("button");
      button.textContent = choiceLabel(row.ids);
      button.type = "button";
      button.onclick = () => choose([...row.ids, onset], false, method === "zero" ? 0 : closestLag(row.lags) / 1000);
      header.append(button);
      tr.append(header);
      const { fits, asGood, any } = row[method];
      const lag = method === "zero" ? "Together" : timing(row.lags);
      [number(fits), lag, pct(asGood, accepted), pct(any, accepted)].forEach((text, i) => {
        const cell = tr.insertCell();
        cell.textContent = text;
        cell.dataset.field = columns[i];
        if (i === 1 && lag.includes("edge")) cell.className = "edge";
        if (i >= 2) cell.title = number(i === 2 ? asGood : any) + " of " + number(accepted);
      });
      return tr;
    }));
    const query = ageQuery([...selected.ids, onset], options, snapshot);
    if (method === "zero") query.set("timing", "zero");
    get("deep-trial-share").href = "deep-time.html?" + query + "#deep-trials";
    display.hidden = false;
  }

  function stop() {
    worker?.terminate();
    worker = null;
  }

  function fail(message) {
    stop();
    status.textContent = "The 36-choice calculation could not finish. " + message;
    retry.hidden = false;
  }

  function run() {
    if (!active || !panel.open || panel.hidden || worker) return;
    if (result) return show();
    retry.hidden = true;
    status.textContent = "Testing the same timing shifts for all 36 choices…";
    try {
      const task = new Worker(new URL("./glacial-trials-worker.js", import.meta.url), { type: "module" });
      worker = task;
      task.onmessage = ({ data }) => {
        if (worker !== task) return;
        if (data.error) return fail(data.error);
        if (data.result) {
          result = data.result;
          stop();
          show();
        } else if (data.done % 6 === 0) {
          status.textContent = "Testing the timing shifts · " + data.done + " of 36 choices.";
        }
      };
      task.onerror = event => {
        if (task !== worker) return;
        event.preventDefault();
        fail("Reload the model files or try again.");
      };
      // Send only the fixed, documented groups. Local imports are outside this search.
      const groups = new Map(trialInputs.map(id => [id, live.groups.get(id)]));
      task.postMessage({ groups, onset: live.groups.get(active.onset), options: active.options });
    } catch {
      fail("This calculation needs browser support for module workers.");
    }
  }

  mode.onchange = () => { if (result) show(); };
  retry.onclick = run;
  panel.addEventListener("toggle", () => panel.open ? run() : stop());
  get("deep-trial-download").onclick = () => {
    if (result) download(new Blob([trialCsv(result, snapshot)], { type: "text/csv;charset=utf-8" }),
      "cadence-glacial-choices.csv");
  };
  return (comparison, study) => {
    const ids = new Set(comparison?.series.map(row => row.id));
    if (!study?.control || !trialChoices.some(x => matchesChoice(x, ids)) ||
        !trialInputs.every(id => live.groups.has(id))) {
      stop();
      panel.hidden = true;
      active = null;
      return;
    }
    panel.hidden = false;
    active = { ids, onset: study.id, options: comparison.options };
    const next = JSON.stringify([study.id, comparison.options]);
    if (next !== key) {
      key = next;
      result = null;
      display.hidden = true;
      stop();
    }
    run();
  };
}
