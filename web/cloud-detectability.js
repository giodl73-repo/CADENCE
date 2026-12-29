// Bounds on the largest sample average for a rectangular production pulse.
// The least favorable placement splits a short pulse at a sample boundary.
export function cloudExcess(duration, multiplier, sampleWidth) {
  const excess = multiplier - 1;
  return [excess * Math.min(1, duration / (2 * sampleWidth)),
    excess * Math.min(1, duration / sampleWidth)];
}

export function crustPulseExcess(sample, center, duration, multiplier, halfLife) {
  const { youngerKyr, olderKyr } = sample;
  const younger = Math.max(youngerKyr, center - duration / 2);
  const older = Math.min(olderKyr, center + duration / 2);
  if (older <= younger) return 0;
  const decay = Math.LN2 / halfLife;
  const integral = (a, b) => Math.exp(-decay * (a - youngerKyr)) * -Math.expm1(-decay * (b - a));
  return (multiplier - 1) * integral(younger, older) / integral(youngerKyr, olderKyr);
}

const panel = globalThis.document?.getElementById("cloud-detectability");
if (panel) {
  const duration = panel.querySelector("#cloud-duration");
  const pulse = panel.querySelector("#cloud-pulse");
  const rows = panel.querySelector("#cloud-dilution");
  const status = panel.querySelector("#cloud-dilution-status");
  const crustRows = panel.querySelector("#cloud-crust-results");
  const crustStatus = panel.querySelector("#cloud-crust-status");
  const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumSignificantDigits: 3 });
  let crust;
  const formatRange = (low, high) => percent.format(low) + "–" + percent.format(high);

  function render() {
    rows.replaceChildren();
    crustRows.replaceChildren();
    if (![duration, pulse].every(input => input.checkValidity() && Number.isFinite(input.valueAsNumber))) {
      status.textContent = "Enter a positive duration and a production multiplier from 1 to 20.";
      crustStatus.textContent = "Enter a valid exposure to calculate crust results.";
      return;
    }
    for (const width of [10, 100, 300, 500]) {
      const bounds = cloudExcess(duration.valueAsNumber, pulse.valueAsNumber, width).map(value => percent.format(value));
      const row = rows.insertRow();
      row.insertCell().textContent = width + " kyr";
      row.insertCell().textContent = bounds[0] === bounds[1] ? bounds[0] : bounds.join("–");
    }
    status.textContent = "Calculated for the entered exposure. The ranges reflect timing within the sample grid.";
    if (!crust) return;
    const durationKyr = duration.valueAsNumber;
    const multiplier = pulse.valueAsNumber;
    for (const { hole, samples } of crust.profiles) {
      const relevant = samples.filter(sample => sample.youngerKyr < 3000 + durationKyr / 2 &&
        sample.olderKyr > 2000 - durationKyr / 2);
      const strongest = Array.from({ length: 1001 }, (_, offset) => Math.max(0,
        ...relevant.map(sample => crustPulseExcess(sample, 2000 + offset, durationKyr, multiplier, crust.halfLifeKyr))));
      const errors = relevant.map(sample => sample.relativeError);
      const row = crustRows.insertRow();
      row.insertCell().textContent = hole;
      row.insertCell().textContent = formatRange(Math.min(...strongest), Math.max(...strongest));
      row.insertCell().textContent = formatRange(Math.min(...errors), Math.max(...errors));
    }
    crustStatus.textContent = "Scanned 1,001 center ages at 1-kyr intervals. The ranges show sensitivity to the chosen age.";
  }

  duration.addEventListener("input", render);
  pulse.addEventListener("input", render);
  render();
  fetch("data/cloud-crust-samples.json").then(response => {
    if (!response.ok) throw new Error();
    return response.json();
  }).then(data => {
    crust = data;
    render();
  }).catch(() => {
    crustStatus.textContent = "The crust sample geometry could not be loaded.";
  });
}
