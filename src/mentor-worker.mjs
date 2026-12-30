import { summarize } from './mentor-insights.mjs';
self.onmessage = ({ data }) => {
  try {
    self.postMessage(summarize(data.games, data.reports, data.repertoire));
  } catch {
    self.postMessage({ error: 'Unable to read this set of games. Try a smaller sample.' });
  }
};
