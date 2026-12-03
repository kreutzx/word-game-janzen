// Entrypoint for the WORDVAULT 5 make.fun entry.
//
// What this program does, in order:
//   1. figures out where it lives on disk (the folder holding this file),
//   2. picks the output folder (MAKEFUN_OUTPUT_DIR, or /output),
//   3. mirrors the entry's game/ tree and screenshots/ tree into it,
//   4. asks the vendored dossier builder to describe the result and saves
//      that description as dossier.json in the output folder.
//
// When the dossier builder refuses the output, this program does not just
// relay the refusal: it walks the output itself, lists every cap breach it
// can find, prints that list to stderr and exits non-zero, so a failing run
// tells the whole story instead of only the first problem.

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

// The gate's limits for this bounty, handed to the dossier builder so this
// program fails in exactly the places the scorer would fail it.
const CAPS: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

// Where this entry's own files sit, and where the build product goes.
const ENTRY_DIR = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Copy a whole folder tree, creating folders as needed. */
function mirrorTree(fromDir: string, toDir: string): void {
  mkdirSync(toDir, { recursive: true });
  for (const name of readdirSync(fromDir)) {
    const fromPath = join(fromDir, name);
    const toPath = join(toDir, name);
    if (statSync(fromPath).isDirectory()) {
      mirrorTree(fromPath, toPath);
    } else {
      copyFileSync(fromPath, toPath);
    }
  }
}

// ---------------------------------------------------------------------------
// Self-audit, used only when the dossier builder refuses the output. Each
// helper appends human-readable findings to a shared list; nothing here
// throws, so one bad file cannot hide the rest of the report.
// ---------------------------------------------------------------------------

/** Screenshot names the dossier accepts: word char first, then word chars, dots and dashes. */
const SHOT_NAME_OK = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

const PNG_HEADER = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_HEADER = [0xff, 0xd8, 0xff];

/** True when `bytes` starts with every byte of `header`, in order. */
function startsWithBytes(bytes: Buffer, header: number[]): boolean {
  return bytes.length >= header.length && header.every((b, i) => bytes[i] === b);
}

/** Audit <out>/game: entry count, byte total, path lengths, and the index page. */
function auditGame(outDir: string, findings: string[]): void {
  const gameDir = join(outDir, 'game');
  if (!existsSync(gameDir)) {
    findings.push('game/: missing from the output');
    return;
  }
  let entries = 0;
  let bytesTotal = 0;
  const pending: Array<{ abs: string; rel: string }> = [{ abs: gameDir, rel: '' }];
  while (pending.length > 0) {
    const { abs, rel } = pending.pop()!;
    for (const name of readdirSync(abs)) {
      const childAbs = join(abs, name);
      const childRel = rel === '' ? name : `${rel}/${name}`;
      entries += 1;
      const pathBytes = Buffer.byteLength(childRel, 'utf8');
      if (pathBytes > (CAPS.game_path_max_bytes ?? Infinity)) {
        findings.push(
          `game/${childRel}: path is ${pathBytes} bytes, over the ${CAPS.game_path_max_bytes} allowed`,
        );
      }
      const info = statSync(childAbs);
      if (info.isDirectory()) {
        pending.push({ abs: childAbs, rel: childRel });
      } else {
        bytesTotal += info.size;
      }
    }
  }
  if (entries > (CAPS.game_max_files ?? Infinity)) {
    findings.push(`game/: ${entries} entries, over the ${CAPS.game_max_files} allowed`);
  }
  if (bytesTotal > (CAPS.game_max_bytes ?? Infinity)) {
    findings.push(`game/: files total ${bytesTotal} bytes, over the ${CAPS.game_max_bytes} allowed`);
  }
  const indexPath = join(gameDir, 'index.html');
  if (!existsSync(indexPath)) {
    findings.push('game/index.html: missing (every game needs its page at the root of game/)');
  } else {
    const indexBytes = statSync(indexPath).size;
    if (indexBytes > INDEX_HTML_MAX_BYTES) {
      findings.push(`game/index.html: ${indexBytes} bytes, over the ${INDEX_HTML_MAX_BYTES} a page may be`);
    }
  }
}

/** Audit <out>/screenshots: how many there are, their sizes, names and formats. */
function auditScreenshots(outDir: string, findings: string[]): void {
  const shotsDir = join(outDir, 'screenshots');
  if (!existsSync(shotsDir)) {
    findings.push('screenshots/: missing from the output');
    return;
  }
  const shotCaps = CAPS.screenshots!;
  const names = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
  if (names.length === 0) {
    findings.push('screenshots/: holds no image at all');
  }
  if (names.length > shotCaps.max) {
    findings.push(`screenshots/: ${names.length} images, over the ${shotCaps.max} allowed`);
  }
  for (const name of names) {
    const abs = join(shotsDir, name);
    if (!SHOT_NAME_OK.test(name)) {
      findings.push(`screenshots/${name}: not a name the dossier accepts`);
    }
    const size = statSync(abs).size;
    if (size > shotCaps.max_bytes) {
      findings.push(`screenshots/${name}: ${size} bytes, over the ${shotCaps.max_bytes} allowed`);
    }
    const head = readFileSync(abs);
    if (!startsWithBytes(head, PNG_HEADER) && !startsWithBytes(head, JPEG_HEADER)) {
      findings.push(`screenshots/${name}: starts with neither the PNG nor the JPEG signature`);
    }
  }
}

/** Print every breach found in the output, then mark the run failed. */
function reportRefusal(outDir: string, cause: DossierError): void {
  const findings: string[] = [];
  auditGame(outDir, findings);
  auditScreenshots(outDir, findings);
  console.error(`dossier refused: ${cause.message}`);
  if (findings.length === 0) {
    console.error('self-audit found no further breaches in the output');
  } else {
    console.error(`self-audit found ${findings.length} breach(es):`);
    for (const line of findings) console.error(`  - ${line}`);
  }
  process.exitCode = 1;
}

// ---------------------------------------------------------------------------
// The build itself.
// ---------------------------------------------------------------------------

function build(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });

  // The playable game goes over whole; screenshots only when the entry has any.
  mirrorTree(join(ENTRY_DIR, 'game'), join(OUTPUT_DIR, 'game'));
  const shotsSource = join(ENTRY_DIR, 'screenshots');
  if (existsSync(shotsSource)) {
    mirrorTree(shotsSource, join(OUTPUT_DIR, 'screenshots'));
  } else {
    mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  }

  let dossier: ReturnType<typeof buildDossier>;
  try {
    dossier = buildDossier(OUTPUT_DIR, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      reportRefusal(OUTPUT_DIR, err);
      return;
    }
    throw err;
  }
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
}

build();
