import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PIECE_CODES } from '../src/board-prefs.mjs';
import { CATALOG, REV, GIF_REV } from '../src/piece-catalog.mjs';
import { ninjaSvg } from './ninja-pieces.mjs';
import { medievalSvg } from './medieval-pieces.mjs';

import { barbarianSvg } from './barbarian-pieces.mjs';

const localDrawings = new Map([['barbarian', barbarianSvg], ['ninja', ninjaSvg], ['medieval', medievalSvg]]);
export { REV, GIF_REV };
export const LICENSE_DOWNLOADS = [
  [
    'CC0-1.0.txt',
    'https://creativecommons.org/publicdomain/zero/1.0/legalcode.txt',
    (t) => t.includes('CC0 1.0 Universal') && t.length > 3000,
  ],
  [
    'CC-BY-4.0.txt',
    'https://creativecommons.org/licenses/by/4.0/legalcode.txt',
    (t) => t.includes('Attribution 4.0 International') && t.length > 3000,
  ],
  [
    'CC-BY-SA-4.0.txt',
    'https://creativecommons.org/licenses/by-sa/4.0/legalcode.txt',
    (t) =>
      t.includes('Attribution-ShareAlike 4.0 International') && t.length > 3000,
  ],
  [
    'CC-BY-NC-SA-4.0.txt',
    'https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.txt',
    (t) =>
      t.includes('Attribution-NonCommercial-ShareAlike 4.0 International') &&
      t.length > 3000,
  ],
  [
    'AGPL-3.0.txt',
    `https://raw.githubusercontent.com/lichess-org/lila/${REV}/LICENSE`,
    (t) => t.includes('GNU AFFERO GENERAL PUBLIC LICENSE') && t.length > 10000,
  ],
];
export function validSvg(text) {
  return (
    /^\s*(?:<\?xml[^>]*>\s*)?<svg\b/i.test(text) &&
    /<\/svg>\s*$/i.test(text) &&
    !/<(?:script|foreignObject)\b/i.test(text) &&
    !/\son[a-z]+\s*=/i.test(text)
  );
}
// The pinned Minimal Warmth files contain this exact empty Illustrator fallback.
// Remove only that marker, only in this set; all other foreign content is rejected.
const ILLUSTRATOR_MARKER =
  '<foreignObject width="1" height="1" x="0" y="0" requiredExtensions="http://ns.adobe.com/AdobeIllustrator/10.0/"/>';
export function normalizeArtwork(text, setId) {
  return setId === 'minimal-warmth'
    ? text.replaceAll(ILLUSTRATOR_MARKER, '')
    : text;
}

// Keep the source archive out of public/ so only the individual files ship in the PWA.
const DEFAULT_BUNDLE = new URL('./piece-assets.json.gz', import.meta.url);
const BUNDLE_SHA256 =
  'de8895eca966fae759441d69cfe1e91a199a101643a81cdd9c71332fced85520';

async function readAssets(bundle) {
  const packed = await readFile(bundle).catch((cause) => {
    throw new Error(
      'Cannot read scripts/piece-assets.json.gz. Include the archive from this release in your checkout.',
      { cause },
    );
  });
  if (createHash('sha256').update(packed).digest('hex') !== BUNDLE_SHA256) {
    throw new Error(
      'Damaged or mismatched scripts/piece-assets.json.gz. Restore the archive from this release.',
    );
  }
  const data = JSON.parse(gunzipSync(packed).toString('utf8'));
  if (data.REV !== REV || data.GIF_REV !== GIF_REV)
    throw new Error('Artwork source revisions differ from the piece catalog.');
  // Validate the entire set before writing. Only catalog paths may be extracted.
  const assets = new Map();
  for (const { id } of CATALOG) {
    for (const code of PIECE_CODES) {
      const path = `pieces/${id}/${code}.svg`;
      const draw = localDrawings.get(id);
      const svg = draw ? draw(code) : normalizeArtwork(data.files[path] ?? '', id);
      if (!validSvg(svg))
        throw new Error('Missing or invalid artwork: ' + path);
      assets.set(path, svg);
    }
  }
  for (const [file, , validate] of LICENSE_DOWNLOADS) {
    const path = 'piece-licenses/' + file;
    const text = data.files[path];
    if (!text || !validate(text))
      throw new Error('Missing or invalid license: ' + path);
    assets.set(path, text);
  }
  return assets;
}

export async function prepare({
  outputRoot = 'public',
  bundle = DEFAULT_BUNDLE,
} = {}) {
  const assets = await readAssets(bundle);
  const folders = new Set([...assets.keys()].map(dirname));
  for (const folder of folders)
    await mkdir(join(outputRoot, folder), { recursive: true });
  for (const [path, text] of assets) {
    const file = join(outputRoot, path);
    const old = await readFile(file, 'utf8').catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (old !== text) await writeFile(file, text);
  }
  console.log(
    `Prepared ${CATALOG.length * PIECE_CODES.length} SVG pieces and artwork licenses locally.`,
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await prepare();
