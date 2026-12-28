import { shuffleBaseline } from "./transit-period-validation.js";

self.onmessage = async ({ data }) => {
  try {
    const response = await fetch("cadence.wasm");
    if (!response.ok) throw new Error("The timing calculator could not load.");
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
    self.postMessage(shuffleBaseline(data.observations, data.settings, instance.exports.timing_period_power));
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
