// Tidebound Duel hand-in program (Node 22+, standard library only).
// Copies the static game in game/ plus screenshots/ beside this file into
// the output directory (/output in the grader, MAKEFUN_OUTPUT_DIR locally)
// and writes dossier.json there using the kit library in vendor/.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(rootDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(rootDir, 'screenshots'))) {
  cpSync(join(rootDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer: dossier text budget, screenshot count/size,
// and the game tree file-count, total-size and path-length limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  // Byte count is in UTF-8 bytes, matching how the scorer measures the cap.
  const byteCount = Buffer.byteLength(dossier, 'utf8');
  console.log(`tidebound-duel: dossier.json written (${byteCount} bytes, game + screenshots copied)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`tidebound-duel: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
