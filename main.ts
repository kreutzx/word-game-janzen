// main.ts — the hand-in program for the LETTER DECAY make.fun entry.
//
// The job, end to end:
//   1. locate: find this file's folder (the entry root) and the output
//      folder (MAKEFUN_OUTPUT_DIR when set, else /output),
//   2. stage: copy the entry's game/ tree and screenshots/ tree into the
//      output folder, byte for byte,
//   3. describe: run the vendored dossier builder over the staged output
//      and save what it writes as dossier.json,
//   4. confirm: re-read the output folder and check the three pieces the
//      gate expects are really there — the game page, at least one
//      screenshot, and the dossier — before calling the run done.
//
// The dossier builder is the only judge of sizes and caps; when it refuses,
// the run walks the staged output, prints every cap breach it can find (so
// one failure does not hide the next), and exits non-zero.

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildDossier,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The gate's caps for this bounty, passed to the dossier builder so a run
// fails here in exactly the places the scorer would fail it there.
const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

const ENTRY_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_ROOT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Stage one folder tree into another, creating folders as they are met. */
function stageTree(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  for (const name of readdirSync(sourceDir)) {
    const from = join(sourceDir, name);
    const to = join(targetDir, name);
    if (statSync(from).isDirectory()) {
      stageTree(from, to);
    } else {
      copyFileSync(from, to);
    }
  }
}

/** Stage game/ always, and screenshots/ when the entry carries any. */
function stageEntry(): void {
  stageTree(join(ENTRY_ROOT, 'game'), join(OUTPUT_ROOT, 'game'));
  const shots = join(ENTRY_ROOT, 'screenshots');
  if (existsSync(shots)) {
    stageTree(shots, join(OUTPUT_ROOT, 'screenshots'));
  } else {
    mkdirSync(join(OUTPUT_ROOT, 'screenshots'), { recursive: true });
  }
}

/** Build the dossier from the staged output and write it beside the game. */
function describeEntry(): boolean {
  let dossier: ReturnType<typeof buildDossier>;
  try {
    dossier = buildDossier(OUTPUT_ROOT, GATE_CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      explainRefusal(err);
      process.exitCode = 1;
      return false;
    }
    throw err;
  }
  writeFileSync(join(OUTPUT_ROOT, 'dossier.json'), dossier);
  return true;
}

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const SHOT_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function hasMagic(bytes: Buffer, magic: number[]): boolean {
  return bytes.length >= magic.length && magic.every((b, i) => bytes[i] === b);
}

/** List every cap breach in the staged output; used only after a refusal. */
function collectBreaches(): string[] {
  const found: string[] = [];
  const gameDir = join(OUTPUT_ROOT, 'game');
  if (!existsSync(gameDir)) {
    found.push('game/: missing from the output');
  } else {
    let entries = 0;
    let bytes = 0;
    const walk = (dir: string, rel: string): void => {
      for (const name of readdirSync(dir)) {
        const abs = join(dir, name);
        const childRel = rel === '' ? name : `${rel}/${name}`;
        entries += 1;
        if (Buffer.byteLength(childRel, 'utf8') > GATE_CAPS.game_path_max_bytes!) {
          found.push(`game/${childRel}: path over ${GATE_CAPS.game_path_max_bytes} bytes`);
        }
        if (statSync(abs).isDirectory()) walk(abs, childRel);
        else bytes += statSync(abs).size;
      }
    };
    walk(gameDir, '');
    if (entries > GATE_CAPS.game_max_files!) {
      found.push(`game/: ${entries} entries, over the ${GATE_CAPS.game_max_files} allowed`);
    }
    if (bytes > GATE_CAPS.game_max_bytes!) {
      found.push(`game/: ${bytes} bytes, over the ${GATE_CAPS.game_max_bytes} allowed`);
    }
    const indexPath = join(gameDir, 'index.html');
    if (!existsSync(indexPath)) {
      found.push('game/index.html: missing');
    } else if (statSync(indexPath).size > INDEX_HTML_MAX_BYTES) {
      found.push(`game/index.html: over the ${INDEX_HTML_MAX_BYTES}-byte page cap`);
    }
  }
  const shotsDir = join(OUTPUT_ROOT, 'screenshots');
  const shotCaps = GATE_CAPS.screenshots!;
  if (!existsSync(shotsDir)) {
    found.push('screenshots/: missing from the output');
  } else {
    const names = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
    if (names.length === 0) found.push('screenshots/: no images');
    if (names.length > shotCaps.max) {
      found.push(`screenshots/: ${names.length} images, over the ${shotCaps.max} allowed`);
    }
    for (const name of names) {
      if (!SHOT_NAME.test(name)) found.push(`screenshots/${name}: name not accepted`);
      const abs = join(shotsDir, name);
      if (statSync(abs).size > shotCaps.max_bytes) {
        found.push(`screenshots/${name}: over the ${shotCaps.max_bytes}-byte cap`);
      }
      const head = readFileSync(abs);
      if (!hasMagic(head, PNG_MAGIC) && !hasMagic(head, JPEG_MAGIC)) {
        found.push(`screenshots/${name}: neither a PNG nor a JPEG`);
      }
    }
  }
  return found;
}

/** Print the builder's refusal plus every breach the walk could find. */
function explainRefusal(cause: DossierError): void {
  console.error(`dossier refused: ${cause.message}`);
  const breaches = collectBreaches();
  if (breaches.length === 0) {
    console.error('the walk found no further breaches in the output');
  } else {
    console.error(`the walk found ${breaches.length} breach(es):`);
    for (const line of breaches) console.error(`  - ${line}`);
  }
}

/** Confirm the staged output holds the pieces the gate will look for. */
function confirmStaged(): void {
  const missing: string[] = [];
  if (!existsSync(join(OUTPUT_ROOT, 'game', 'index.html'))) {
    missing.push('game/index.html');
  }
  const shotsDir = join(OUTPUT_ROOT, 'screenshots');
  const shotCount = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).length
    : 0;
  if (shotCount === 0) missing.push('screenshots/ (empty)');
  if (!existsSync(join(OUTPUT_ROOT, 'dossier.json'))) {
    missing.push('dossier.json');
  }
  if (missing.length > 0) {
    throw new Error(`staged output is missing: ${missing.join(', ')}`);
  }
}

function handIn(): void {
  mkdirSync(OUTPUT_ROOT, { recursive: true });
  stageEntry();
  if (describeEntry()) confirmStaged();
}

handIn();
