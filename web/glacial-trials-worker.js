import { trialStudy } from "./glacial-trials.js";

self.onmessage = ({ data: { groups, onset, options } }) => {
  try {
    const result = trialStudy(groups, onset, options, done => self.postMessage({ done }));
    self.postMessage({ result });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
