// Half-open UTC intervals in milliseconds. Geometric centers with light
// time, parallax and aberration set by the vendored Astronomy Engine.
import { dayMs, horizontal } from "./site-time.js";

export function firstAt(A, body, site, start, end, direction, level) {
  const event = A.SearchAltitude(body, site, direction, new Date(start), (end - start) / dayMs, level);
  const t = event?.date.getTime();
  return t >= start && t < end ? t : null;
}
export function above(A, body, site, start, end, level) {
  if (end <= start) return [];
  const spans = [];
  let open = horizontal(A, site, start, body).altitude >= level ? start : null;
  let scan = start;
  while (scan < end) {
    const t = firstAt(A, body, site, scan, end, open === null ? 1 : -1, level);
    if (t === null) break;
    if (open === null) open = t;
    else {
      if (t > open) spans.push([open, t]);
      open = null;
    }
    scan = t + 1000;
  }
  if (open !== null && end > open) spans.push([open, end]);
  return spans;
}
export function union(spans) {
  const result = [];
  for (const [start, end] of spans.slice().sort(([a], [b]) => a - b)) {
    if (end <= start) continue;
    if (result.length && start <= result.at(-1)[1]) {
      result.at(-1)[1] = Math.max(end, result.at(-1)[1]);
    } else result.push([start, end]);
  }
  return result;
}
export const duration = spans => spans.reduce((n, [a, b]) => n + b - a, 0);
