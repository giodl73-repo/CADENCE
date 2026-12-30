importScripts("./vendor/astronomy-engine-2.1.19.js");

const modules = {
  pulseSearch: "./signal-lab-model.js",
  configuration: "./return-search-model.js",
  redStar: "./disk-events-model.js",
  behindSun: "./disk-events-model.js",
  transitOverlap: "./disk-events-model.js",
  lunarDays: "./lunar-paths-model.js",
  totality: "./lunar-paths-model.js",
  meridianRises: "./lunar-paths-model.js",
  lunarMonth: "./lunar-paths-model.js",
  lunarLongitudes: "./lunar-paths-model.js",
  emptyNights: "./evening-sky-model.js",
  constellationTracks: "./historical-sky-model.js",
  sunMatches: "./sky-calendar-model.js",
  moonTable: "./sky-calendar-model.js",
  skyYear: "./sky-calendar-model.js",
  lineup: "./planet-groups-model.js",
  contacts: "./planet-groups-model.js",
};
self.onmessage = async ({ data: { task, values } }) => {
  try {
    if (!Object.hasOwn(modules, task)) throw new Error("Unrecognized calculation.");
    const model = await import(modules[task]);
    self.postMessage({ output: model[task](self.Astronomy, values) });
  } catch (error) {
    self.postMessage({ error: error.message || String(error) });
  }
};
