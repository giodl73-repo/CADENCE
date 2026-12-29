import { renderLengthOfDay } from "./length-of-day.js";

const mjd2000 = 51544;
const date = day => new Date((day - 40587) * 86400000).toISOString().slice(0, 10);

export function readC04(text, includeLod = false) {
  const hasLod = includeLod && /^#.*\bxrt\b.*\byrt\b.*\bLOD\(s\)/m.test(text);
  const records = text.split(/\r?\n/).filter(line => /^\s*\d{4}\s+\d/.test(line)).map(line => {
    const values = line.trim().split(/\s+/).map(Number);
    const [, , , hour, day, x, y] = values;
    if (hour !== 0 || !Number.isInteger(day) || !Number.isFinite(x) || !Number.isFinite(y)) {
      throw new Error("Use a daily 0h UTC C04 release with MJD, x and y columns.");
    }
    return hasLod ? [day, x, y, values[12]] : [day, x, y];
  });
  if (records.length < 2 || records.some(([day], i) => i && day !== records[i - 1][0] + 1)) {
    throw new Error("Expected a contiguous daily IERS C04 series.");
  }
  return records;
}

export function polarSpectrum(records) {
  const center = (records[0][0] + records.at(-1)[0]) / 2;
  const halfSpan = records.at(-1)[0] - center;
  if (halfSpan < 365.25 * 5) throw new Error("Use at least 10 years to separate the nearby peaks.");
  const sampled = records.filter((_, i) => i % 7 === 0);
  const fits = [1, 2].map(index => {
    const mean = sampled.reduce((sum, row) => sum + row[index], 0) / sampled.length;
    const timeMean = sampled.reduce((sum, [day]) => sum + day - center, 0) / sampled.length;
    const slope = sampled.reduce((sum, row) => sum + (row[0] - center - timeMean) * row[index], 0) /
      sampled.reduce((sum, [day]) => sum + (day - center - timeMean) ** 2, 0);
    return [mean - slope * timeMean, slope];
  });
  const prepared = sampled.map(([day, x, y]) => {
    const time = day - center;
    const weight = (1 + Math.cos(Math.PI * time / halfSpan)) / 2;
    return [time, (x - fits[0][0] - fits[0][1] * time) * weight,
      (y - fits[1][0] - fits[1][1] * time) * weight];
  });
  return Array.from({ length: 601 }, (_, i) => {
    const period = 330 + i / 4;
    let xc = 0, xs = 0, yc = 0, ys = 0;
    for (const [time, x, y] of prepared) {
      const phase = 2 * Math.PI * time / period;
      const c = Math.cos(phase), s = Math.sin(phase);
      xc += x * c;
      xs += x * s;
      yc += y * c;
      ys += y * s;
    }
    return [period, xc * xc + xs * xs + yc * yc + ys * ys];
  });
}

export function polarPeaks(spectrum) {
  return [[350, 380], [400, 455]].map(([low, high]) => spectrum
    .filter(([period]) => period >= low && period <= high)
    .reduce((best, point) => point[1] > best[1] ? point : best));
}

export function fitPolarPhase(records, annual, chandler, direction = 1) {
  const start = records[0][0];
  const duration = records.at(-1)[0] - start;
  const frequencies = [2 * Math.PI / annual, 2 * Math.PI / chandler];
  // Fit both periods, the mean and the linear drift simultaneously in x and y.
  function basis(day) {
    const time = day - start;
    return [1, time / duration - 0.5,
      ...frequencies.flatMap(rate => [Math.cos(rate * time), Math.sin(rate * time)])];
  }
  const fit = Array.from({ length: 6 }, () => Array(8).fill(0));
  for (const [day, x, y] of records) {
    const terms = basis(day);
    terms.forEach((term, i) => {
      terms.forEach((other, j) => { fit[i][j] += term * other; });
      fit[i][6] += term * x;
      fit[i][7] += term * y;
    });
  }
  for (let i = 0; i < fit.length; i++) {
    const pivot = fit[i][i];
    fit[i] = fit[i].map(value => value / pivot);
    fit.forEach((row, j) => {
      if (j !== i) fit[j] = row.map((value, k) => value - row[i] * fit[i][k]);
    });
  }
  function predict(day) {
    const terms = basis(day);
    return [6, 7].map(column => terms.reduce((sum, term, i) => sum + term * fit[i][column], 0));
  }
  const components = [2, 4].map(i => [fit[i][6] + direction * fit[i + 1][7],
    direction * fit[i][7] - fit[i + 1][6]]);
  const amplitudes = components.map(([x, y]) => Math.hypot(x, y) / 2);
  const dates = [];
  if (amplitudes.some(value => value < 5e-10)) return { dates, amplitudes, predict };
  const [annualPhase, chandlerPhase] = components.map(([x, y]) => Math.atan2(y, x));
  const rate = frequencies[0] - frequencies[1];
  const phase = annualPhase - chandlerPhase;
  for (let turn = Math.ceil(phase / (2 * Math.PI)); turn <= (phase + rate * duration) / (2 * Math.PI); turn++) {
    dates.push(Math.round((turn * 2 * Math.PI - phase) / rate) + start);
  }
  return { dates, amplitudes, predict };
}

export function comparePhaseWindows(records, annual, chandler, direction) {
  return [10, 15, 20].flatMap(years => {
    const days = Math.round(years * 365.2422);
    if (days >= records.length) return [];
    const window = records.slice(-days);
    const { dates, amplitudes } = fitPolarPhase(window, annual, chandler, direction);
    return [{ years, start: window[0][0], latest: dates.at(-1), amplitudes }];
  });
}

export function summarizeResiduals(residuals) {
  const sorted = residuals.toSorted((a, b) => a - b);
  const middle = (sorted.length - 1) / 2;
  return {
    median: (sorted[Math.floor(middle)] + sorted[Math.ceil(middle)]) / 2,
    rms: Math.sqrt(sorted.reduce((sum, residual) => sum + residual ** 2, 0) / sorted.length),
  };
}

const file = globalThis.document?.getElementById("polar-motion-file");
if (file) {
  const span = document.getElementById("polar-motion-span");
  const status = document.getElementById("polar-motion-status");
  const canvas = document.getElementById("polar-motion-spectrum");
  const ctx = canvas.getContext("2d");
  const beat = document.getElementById("polar-motion-beat");
  const track = document.getElementById("polar-motion-track");
  const day = document.getElementById("polar-motion-day");
  const position = document.getElementById("polar-motion-position");
  const path = document.getElementById("polar-motion-path");
  const alignments = document.getElementById("polar-motion-alignments");
  const exportButton = document.getElementById("polar-motion-export");
  const overlapButton = document.getElementById("polar-motion-overlap-export");
  const compareButton = document.getElementById("polar-motion-compare");
  const transferStatus = document.getElementById("polar-motion-transfer-status");
  const rotation = document.getElementById("polar-motion-rotation");
  const windowFits = document.getElementById("polar-motion-window-fits");
  const fitSummary = document.getElementById("polar-motion-fit-summary");
  const alignmentSummary = document.getElementById("polar-motion-alignment-summary");
  const pen = path.getContext("2d");
  let records = [];
  let trackRows = [];
  let extent = 0;
  let fittedPositions = [];
  let residuals = [];
  let alignmentCsv = "";
  let overlapTsv = "";
  let overlapQuery;
  let lastLodRecords;
  let lastLodSpan;

  function drawPath() {
    const end = Number(day.value);
    const [mjd, poleX, poleY] = trackRows[end];
    const [fitX, fitY] = fittedPositions[end];
    const center = path.width / 2;
    const scale = (center - 44) / extent;
    const x = value => center + scale * value;
    const y = value => center - scale * value;
    pen.clearRect(0, 0, path.width, path.height);
    pen.strokeStyle = "#627784";
    pen.lineWidth = 1;
    pen.beginPath();
    pen.moveTo(25, center);
    pen.lineTo(path.width - 25, center);
    pen.moveTo(center, 25);
    pen.lineTo(center, path.height - 25);
    pen.stroke();
    pen.fillStyle = "#e7edee";
    pen.font = "19px system-ui";
    pen.fillText(`x +${extent.toFixed(2)}″`, path.width - 115, center + 24);
    pen.fillText(`y +${extent.toFixed(2)}″`, center + 8, 40);
    pen.strokeStyle = "#93e4d2";
    pen.lineWidth = 2;
    pen.beginPath();
    trackRows.slice(Math.max(0, end - 364), end + 1).forEach(([, px, py], index) => {
      if (index) pen.lineTo(x(px), y(py));
      else pen.moveTo(x(px), y(py));
    });
    pen.stroke();
    pen.fillStyle = "#f5cc91";
    pen.beginPath();
    pen.arc(x(poleX), y(poleY), 5, 0, 2 * Math.PI);
    pen.fill();
    pen.strokeStyle = "#bcb5fa";
    pen.beginPath();
    pen.moveTo(x(poleX), y(poleY));
    pen.lineTo(x(fitX), y(fitY));
    pen.stroke();
    pen.beginPath();
    pen.arc(x(fitX), y(fitY), 7, 0, 2 * Math.PI);
    pen.stroke();
    day.setAttribute("aria-valuetext", date(mjd));
    const residual = residuals[end];
    const share = 100 * residuals.filter(value => value <= residual).length / residuals.length;
    position.textContent = `${date(mjd)} · measured x ${poleX.toFixed(3)}″, y ${poleY.toFixed(3)}″ · fit separation ${residual.toFixed(1)} mas`;
    position.textContent += `. ${share.toFixed(0)}% of days in this interval have a separation at or below this value.`;
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    beat.textContent = "";
    track.hidden = true;
    alignments.replaceChildren();
    exportButton.disabled = true;
    overlapButton.disabled = true;
    compareButton.disabled = true;
    transferStatus.textContent = "";
    const rows = records.filter(([age]) => span.value === "all" ||
      (span.value === "early" ? age < mjd2000 : age >= mjd2000));
    if (lastLodRecords !== records || lastLodSpan !== span.value) {
      renderLengthOfDay(rows);
      lastLodRecords = records;
      lastLodSpan = span.value;
    }
    if (!records.length) return;
    try {
      if (!rows.length) throw new Error("No uploaded data in this interval.");
      const spectrum = polarSpectrum(rows);
      const peaks = polarPeaks(spectrum);
      const maxPower = Math.max(...spectrum.map(([, power]) => power));
      if (maxPower <= 0) throw new Error("This interval contains no measurable variation.");
      const x = period => 48 + (period - 330) / 150 * 790;
      const y = power => 245 - 195 * power / maxPower;
      ctx.strokeStyle = "#93e4d2";
      ctx.lineWidth = 2;
      ctx.beginPath();
      spectrum.forEach(([period, power], i) => i ? ctx.lineTo(x(period), y(power)) : ctx.moveTo(x(period), y(power)));
      ctx.stroke();
      ctx.fillStyle = "#e7edee";
      ctx.font = "17px system-ui";
      for (let period = 330; period <= 480; period += 30) ctx.fillText(period, x(period) - 12, 266);
      ctx.fillText("Period (days)", 380, 291);
      ctx.fillStyle = "#f5cc91";
      for (const [period, power] of peaks) {
        ctx.beginPath();
        ctx.arc(x(period), y(power), 5, 0, 2 * Math.PI);
        ctx.fill();
      }
      status.textContent = `${date(rows[0][0])} through ${date(rows.at(-1)[0])}. Annual-band peak ${peaks[0][0].toFixed(1)} days. Chandler-band peak ${peaks[1][0].toFixed(1)} days.`;
      const beatYears = 1 / (365.2422 * Math.abs(1 / peaks[0][0] - 1 / peaks[1][0]));
      beat.textContent = `If the two fitted periods stayed fixed, their relative phase would repeat about every ${beatYears.toFixed(1)} years.`;
      trackRows = rows;
      day.max = rows.length - 1;
      day.value = day.max;
      const [annual, chandler] = peaks.map(([period]) => period);
      const direction = Number(rotation.value);
      const { dates, amplitudes, predict } = fitPolarPhase(rows, annual, chandler, direction);
      fittedPositions = rows.map(([mjd]) => predict(mjd));
      residuals = rows.map(([, px, py], i) => {
        const [fx, fy] = fittedPositions[i];
        return 1000 * Math.hypot(px - fx, py - fy);
      });
      const { median, rms } = summarizeResiduals(residuals);
      fitSummary.textContent = `Across ${rows.length.toLocaleString()} days, the median fit separation is ${median.toFixed(1)} mas and the root mean square is ${rms.toFixed(1)} mas.`;
      alignmentSummary.textContent = "No fitted alignments in this interval.";
      if (dates.length) {
        const alignmentResiduals = dates.map(mjd => residuals[mjd - rows[0][0]]);
        const alignmentDays = new Set(dates);
        const remainingResiduals = residuals.filter((_, i) => !alignmentDays.has(rows[i][0]));
        const alignmentMedian = summarizeResiduals(alignmentResiduals).median;
        const remainingMedian = summarizeResiduals(remainingResiduals).median;
        alignmentSummary.textContent = `Median separation on ${dates.length} fitted alignment ${dates.length === 1 ? "day" : "days"}: ${alignmentMedian.toFixed(1)} mas. Median on all other days: ${remainingMedian.toFixed(1)} mas.`;
        const header = "alignment_date_utc,alignment_mjd_utc,fit_start_utc,fit_end_utc,rotation_x_toward_y,annual_period_days,chandler_period_days,annual_radius_mas,chandler_radius_mas,observed_x_arcsec,observed_y_arcsec,fitted_x_arcsec,fitted_y_arcsec,separation_mas";
        const firstDay = rows[0][0];
        const lastDay = rows.at(-1)[0];
        const csvRows = dates.map(mjd => {
          const index = mjd - firstDay;
          const [, x, y] = rows[index];
          const [fx, fy] = fittedPositions[index];
          return [date(mjd), mjd, date(firstDay), date(lastDay), direction, annual, chandler,
            ...amplitudes.map(radius => (1000 * radius).toFixed(3)), x, y, fx.toFixed(6), fy.toFixed(6),
            residuals[index].toFixed(3)].join(",");
        });
        alignmentCsv = [header, ...csvRows, ""].join("\r\n");
        const directionLabel = direction === 1 ? "x toward +y" : "x toward −y";
        const event = `Fitted annual–Chandler alignment (${directionLabel}; ${date(firstDay)} to ${date(lastDay)})`;
        const source = `IERS 20 C04 fit at ${annual} and ${chandler} days; rounded to nearest UTC day`;
        overlapTsv = ["event\tdate\tsource", ...dates.map(mjd => [event, date(mjd), source].join("\t")), ""].join("\n");
        overlapQuery = new URLSearchParams({ transfer: "polar", modeled: "1", after: date(firstDay),
          before: date(lastDay), days: "7" });
        overlapQuery.append("event", event);
        overlapQuery.append("event", "New Moon (ephemeris)");
        exportButton.disabled = false;
        overlapButton.disabled = false;
        compareButton.disabled = false;
      }
      extent = rows.reduce((max, [, px, py], i) => {
        const [fx, fy] = fittedPositions[i];
        return Math.max(max, Math.abs(px), Math.abs(py), Math.abs(fx), Math.abs(fy));
      }, 0);
      windowFits.replaceChildren();
      const fits = [{ start: rows[0][0], latest: dates.at(-1), amplitudes },
        ...comparePhaseWindows(rows, annual, chandler, direction)];
      for (const { years, start, latest, amplitudes: radii } of fits) {
        const row = windowFits.insertRow();
        row.insertCell().textContent = years ? `Last ${years} years` : "Selected interval";
        row.insertCell().textContent = date(start);
        row.insertCell().textContent = latest === undefined ? "No alignment in interval" : date(latest);
        for (const radius of radii) row.insertCell().textContent = (1000 * radius).toFixed(1);
      }
      for (const mjd of dates.reverse()) {
        alignments.add(new Option(date(mjd), mjd - rows[0][0]));
      }
      alignments.insertBefore(new Option("Select a fitted alignment", ""), alignments.firstChild);
      alignments.disabled = alignments.options.length < 2;
      drawPath();
      track.hidden = false;
    } catch (error) {
      status.textContent = error.message;
    }
  }
  file.addEventListener("change", async () => {
    if (!file.files.length) return;
    try {
      records = readC04(await file.files[0].text(), true);
      render();
    } catch (error) {
      records = [];
      render();
      status.textContent = error.message;
    }
  });
  span.addEventListener("change", render);
  rotation.addEventListener("change", render);
  function download(content, filename, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  exportButton.addEventListener("click", () => download(alignmentCsv,
    "cadence-polar-alignments.csv", "text/csv;charset=utf-8"));
  overlapButton.addEventListener("click", () => download(overlapTsv,
    "cadence-polar-events.tsv", "text/tab-separated-values;charset=utf-8"));
  compareButton.addEventListener("click", () => {
    try {
      sessionStorage.setItem("cadence-polar-events.tsv", overlapTsv);
      location.href = `overlap.html?${overlapQuery}#event-result-title`;
    } catch {
      transferStatus.textContent = "This browser blocked local transfer. Download and import the TSV instead.";
    }
  });
  day.addEventListener("input", () => {
    alignments.value = "";
    drawPath();
  });
  alignments.addEventListener("change", () => {
    if (!alignments.value) return;
    day.value = alignments.value;
    drawPath();
  });
}
