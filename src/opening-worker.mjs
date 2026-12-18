import { describeGames } from './opening-performance.mjs';
self.onmessage = ({ data }) => {
  try {
    self.postMessage(describeGames(data.games, data.repertoire));
  } catch {
    self.postMessage({ error: 'Could not read this game library.' });
  }
};
