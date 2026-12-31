import { collectDeck } from './lab-model.mjs';
const seen = new Set();
self.onmessage = ({ data }) => {
  try {
    self.postMessage(collectDeck(data.games, data.reports, seen));
  } catch {
    self.postMessage({ error: 'Could not prepare your positions. Analyze a recent game and try again.' });
  }
};
