// main.ts — the hand-in program for Emberwick (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ beside it into /output
// (or MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts. It runs twice and writes
// the same bytes both times: it copies files and builds the dossier from
// them, and does nothing time- or order-dependent.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: the dossier text cap shapes the bytes; the rest
// refuse an entry the scorer would refuse, so a local run fails loudly
// instead of a silent 0 on the gate.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, 'game'))) fail('game/ is missing beside main.ts');
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at the first refusal; list every one we can find so
  // the local run explains the whole problem, then print its own words.
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry:`);
  for (const line of listRefusals(out)) console.error(`  ${line}`);
  console.error(`(buildDossier stopped at the first it met: ${err.message})`);
  process.exit(1);
}

console.log(
  `main.ts: wrote ${out}/dossier.json (${readFileSync(join(out, 'dossier.json')).length} bytes) ` +
  `from ${countFiles(join(out, 'game'))} game files and ${countFiles(join(out, 'screenshots'))} screenshots`,
);

/** Count the plain files under a directory, recursively. */
function countFiles(dir: string): number {
  let count = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (entry.isDirectory()) stack.push(join(current, entry.name));
      else if (entry.isFile()) count += 1;
    }
  }
  return count;
}

/**
 * Every refusal buildDossier would make of the copied tree, one line each:
 * a cap with the path over it, or a rule a file breaks. Walks game/ the way
 * buildDossier does (plain files and directories only, caps on count, bytes
 * and path length, index.html present and under 1 MiB) and screenshots/ the
 * same way (3-4 images, each a whole PNG or JPEG under 256 KiB).
 */
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let totalBytes = 0;
  let indexBytes: number | null = null;
  const stack: string[] = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    let listing;
    try {
      listing = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
    } catch {
      found.push(`dossier: game/${rel === '' ? '' : rel + '/'} cannot be read`);
      continue;
    }
    for (const e of listing) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      entries += 1;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) {
        found.push(`dossier cap: game/${path} is a path of ${Buffer.byteLength(path)} bytes (max ${caps.game_path_max_bytes})`);
      }
      const st = lstatSync(join(gameDir, path));
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) {
        totalBytes += st.size;
        if (path === 'index.html') indexBytes = st.size;
      } else {
        found.push(`dossier: game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
  }
  if (entries > caps.game_max_files) found.push(`dossier cap: game/ has ${entries} files and directories (max ${caps.game_max_files})`);
  if (totalBytes > caps.game_max_bytes) found.push(`dossier cap: game/'s files come to ${totalBytes} bytes (max ${caps.game_max_bytes})`);
  if (indexBytes === null) found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  else if (indexBytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${indexBytes} bytes (max ${INDEX_HTML_MAX_BYTES})`);

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${maxShots})`);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const path = join(shotsDir, name);
    const bytes = lstatSync(path).size;
    if (bytes > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${bytes} bytes (max ${maxShotBytes})`);
    const head = readFileSync(path).subarray(0, 8);
    if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
      found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return found;
}
