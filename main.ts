// Lantern Light - hand-in program (Node 22, standard library only).
// Copies the static game (game/) and its screenshots (screenshots/) into the output directory and
// writes dossier.json there with the kit's buildDossier, which is what the judge reads.
//   local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   play it:    node serve.ts   then open http://localhost:8080
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's limits for this bounty (RULES.txt, "The gate" and "The dossier").
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

/** Replace dest with a fresh copy of src (plain files and directories only). */
function copyTree(src: string, dest: string): void {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  if (existsSync(src)) cpSync(src, dest, { recursive: true, verbatimSymlinks: true });
}

/** Problems worth naming before buildDossier stops at its first one. */
function preflight(dir: string): string[] {
  const problems: string[] = [];
  const index = join(dir, 'game', 'index.html');
  if (!existsSync(index) || !lstatSync(index).isFile()) problems.push('game/index.html is missing');
  const shotsDir = join(dir, 'screenshots');
  const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort() : [];
  if (shots.length < 3 || shots.length > caps.screenshots!.max) {
    problems.push(`screenshots/ holds ${shots.length} images; the gate wants 3 or 4 renders of the game (see shots.json)`);
  }
  for (const name of shots) {
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > caps.screenshots!.max_bytes) problems.push(`screenshots/${name} is ${size} bytes (max ${caps.screenshots!.max_bytes})`);
  }
  return problems;
}

mkdirSync(outDir, { recursive: true });
copyTree(join(repo, 'game'), join(outDir, 'game'));
copyTree(join(repo, 'screenshots'), join(outDir, 'screenshots'));

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const notes = preflight(outDir).map((p) => `  - ${p}`);
  console.error([`main.ts: dossier.json not written: ${err.message}`, ...notes].join('\n'));
  process.exitCode = 1;
}
