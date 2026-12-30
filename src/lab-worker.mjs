import { makeDeck } from './lab-model.mjs';
self.onmessage = ({ data }) => {
  try {
    self.postMessage({ cards: makeDeck(data.games, data.reports) });
  } catch {
    self.postMessage({ error: 'Could not prepare your positions. Analyze a recent game and try again.' });
  }
};
