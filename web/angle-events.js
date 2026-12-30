// Continuous angle crossings in a half-open time interval. Callers choose
// steps short enough to avoid a 180-degree jump or two unresolved extrema.
import { delta, minimize } from "./site-time.js";

export function root(fn, left, right, precision = 100) {
  let a = fn(left);
  const b = fn(right);
  if (!a) return left;
  if (!b) return right;
  if ((a > 0) === (b > 0)) throw new Error("Expected a bracketed crossing.");
  while (right - left > precision) {
    const mid = (left + right) / 2;
    const c = fn(mid);
    if (!c) return mid;
    if ((a > 0) === (c > 0)) { a = c; left = mid; }
    else right = mid;
  }
  return (left + right) / 2;
}

export function angleEvents(offset, start, end, step, epsilon = 1e-6) {
  if (!(end > start && step > 0 && (end - start) / step <= 100000)) throw new Error("Check search bounds.");
  const value = t => delta(offset(t), 0);
  const points = [];
  for (let t = start; t < end; t += step) points.push([t, value(t)]);
  points.push([end, value(end)]);
  const nodes = [...points];
  for (let j = 1; j < points.length - 1; j++) {
    const [t, y] = points[j], [l, a] = points[j - 1], [r, b] = points[j + 1];
    if (Math.abs(y) > 90 || Math.abs(a - y) > 90 || Math.abs(b - y) > 90) continue;
    const sign = y < a && y <= b ? 1 : y > a && y >= b ? -1 : 0;
    if (!sign) continue;
    const x = minimize(k => sign * value(k), l, r, 10);
    if (x > start && x < end && x !== t) nodes.push([x, value(x)]);
  }
  nodes.sort(([a], [b]) => a - b);
  const events = [];
  function record(time) {
    const ms = Math.round(time);
    if (ms < start || ms >= end || ms - (events.at(-1)?.ms ?? -Infinity) < 1000) return;
    const before = value(ms - 1000), after = value(ms + 1000);
    const kind = before * after >= 0 ? "Touch" : after > before ? "Increasing" : "Decreasing";
    events.push({ ms, kind, residual: value(ms) });
  }
  for (let i = 1; i < nodes.length; i++) {
    const [l, a] = nodes[i - 1], [r, b] = nodes[i];
    if (Math.abs(a) <= epsilon) record(l);
    if (Math.abs(a - b) < 180 && a * b < 0 && Math.abs(a) > epsilon && Math.abs(b) > epsilon)
      record(root(value, l, r, 10));
  }
  return { points, events };
}
