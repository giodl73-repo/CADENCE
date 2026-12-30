import { ageQuery } from "./deep-time-data.js";
import { bandText, isModel } from "./deep-time-search.js";
import { omitOne, omissionRows, omissionCsv } from "./deep-time-omissions.js";
import { isOnset } from "./glacial-chronology.js";

const el = id => document.getElementById("deep-omit-" + id);
const number = n => n.toLocaleString("en-US");
const label = (row, i) => (i + 1) + ". " + row.label;
const item = (tag, content) => {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
};

export function omissionPanel(params, download, apply) {
  const panel = document.getElementById("deep-omissions");
  const picker = el("target");
  let current, pending, tests, snapshot, replay, preferred = params.get("hold");

  function display() {
    if (!tests || !current) return;
    const { series, settings, variants, options } = current;
    const target = picker.value;
    const rows = omissionRows(current, tests, target);
    const first = rows[0];
    const others = rows.slice(1);
    const best = Math.max(...others.map(row => row.extra.length));
    const changed = others.filter(row => row.extra.length === best).map(row => row.omitted.label);
    el("summary").textContent = picker.selectedOptions[0].text + " — " +
      (!first.eligible ? "No eligible records. Try a different target or age range." :
        first.matched + " of " + first.eligible + " fit all conditions. " +
        (best ? "The largest increase is " + best + " when omitting " + changed.join(" or ") + "." :
          "No single omission adds a record. The minimum span or exact timing can still change."));
    const share = el("share");
    const publicData = !replay && !series.some(row => row.id.startsWith("custom:"));
    share.hidden = !publicData;
    if (publicData) {
      const query = ageQuery(series.map(row => row.id), options, snapshot);
      query.set("hold", target);
      share.href = "deep-time.html?" + query + "#deep-omissions";
    } else share.removeAttribute("href");
    el("model").hidden = !variants.length;
    el("width").textContent = number(settings.width) + " years";
    el("rows").replaceChildren(...rows.map(row => {
      const { omitted, matched, eligible, minimum, extra } = row;
      const box = document.createElement("li");
      const name = omitted ? label(omitted, series.indexOf(omitted)) : "All conditions";
      const title = item("div", name);
      title.className = "omit-label";
      const result = item("div", matched + " of " + eligible);
      const span = item("div", minimum === null ? "No possible span" : number(minimum) + " yr");
      result.className = "omit-count";
      span.className = "omit-min";
      if (extra.length) {
        result.append(item("strong", " (+" + extra.length + ")"));
        box.className = "omit-added";
      }
      box.append(title, result, span);
      if (omitted && !replay) {
        const button = item("button", "Try without");
        button.type = "button";
        button.setAttribute("aria-label", "Try without " + omitted.label);
        button.addEventListener("click", () => apply(series.filter(group => group !== omitted).map(row => row.id)));
        box.append(button);
      }
      if (extra.length) {
        const detail = document.createElement("details");
        detail.append(item("summary", extra.length === 1 ? "1 additional record" : extra.length + " additional records"));
        const list = document.createElement("ul");
        for (const entry of extra) {
          list.append(item("li", entry.position + ". " + entry.name + " · " +
            bandText(entry.older, entry.younger) + " Ma"));
        }
        detail.append(list);
        box.append(detail);
      }
      return box;
    }));
    el("csv").onclick = () => download(new Blob([omissionCsv(current, rows, target, snapshot)],
      { type: "text/csv;charset=utf-8" }), "cadence-conditions.csv");
    el("results").hidden = false;
  }

  // Reuse all subsets when only the target changes. Yield between expensive
  // subsets so a changed selection can cancel a large custom search.
  function run() {
    if (!current || panel.hidden || !panel.open || tests || pending) return;
    const task = omitOne(current);
    pending = task;
    const results = [];
    const next = () => {
      if (pending !== task) return;
      const start = performance.now();
      do {
        const step = task.next();
        if (step.done) {
          tests = results;
          pending = undefined;
          display();
          return;
        }
        results.push(step.value);
      } while (performance.now() - start < 25);
      el("summary").textContent = "Checking conditions… " + results.length + " comparisons complete.";
      requestAnimationFrame(next);
    };
    next();
  }

  panel.addEventListener("toggle", () => {
    if (panel.open) run();
    else pending = undefined;
  });
  picker.addEventListener("change", () => {
    preferred = picker.value;
    display();
  });
  return (comparison, version, replaying) => {
    current = comparison;
    snapshot = version;
    replay = replaying;
    pending = tests = undefined;
    el("results").hidden = true;
    const series = comparison?.series ?? [];
    const fixed = series.filter(row => !isModel(row.id));
    panel.hidden = series.length < 3 || !fixed.length;
    if (panel.hidden) return;
    picker.replaceChildren(...fixed.map(row => new Option(label(row, series.indexOf(row)), row.id)));
    picker.value = (fixed.find(row => row.id === preferred) ?? fixed.find(row => isOnset(row.id)) ?? fixed.at(-1)).id;
    el("summary").textContent = "Checking conditions…";
    run();
  };
}
