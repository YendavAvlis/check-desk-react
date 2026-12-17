import { profile } from './dna-model.mjs';
self.onmessage = ({ data }) => {
  try {
    self.postMessage({ value: profile(data.groups, data.reports) });
  } catch {
    self.postMessage({ error: true });
  }
};
