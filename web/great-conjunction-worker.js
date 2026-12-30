importScripts("vendor/astronomy-engine-2.1.19.js");

self.onmessage = async ({ data: { firstYear, lastYear } }) => {
  try {
    const { greatConjunctionEvents } = await import("./great-conjunction.js");
    self.postMessage({ events: greatConjunctionEvents(self.Astronomy, firstYear, lastYear) });
  } catch (error) {
    self.postMessage({ error: error.message ?? String(error) });
  }
};
