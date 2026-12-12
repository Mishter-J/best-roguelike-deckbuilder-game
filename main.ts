// Emberfall Atlas — hand-in program.
// Copies the static game and its screenshots to the output directory and
// writes dossier.json with the kit's buildDossier, byte for byte the way
// the gate rebuilds it. Deterministic: no clock, no randomness, sorted walks.

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The competition's caps, from its rules: 160 KiB of source text in the
// dossier, at most 4 screenshots of 256 KiB, game/ within 993 entries,
// 48 MiB in all and 1,000 UTF-8 bytes per path.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  // Start from an empty output so two runs write exactly the same bytes.
  rmSync(join(outputDir, "game"), { recursive: true, force: true });
  rmSync(join(outputDir, "screenshots"), { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

  // buildDossier returns the dossier's exact bytes; write them untouched,
  // because the gate rebuilds the dossier and compares byte for byte.
  const dossier = buildDossier(repoRoot, CAPS);
  const bytes = dossier instanceof Uint8Array ? dossier : Buffer.from(String(dossier), "utf8");
  writeFileSync(join(outputDir, "dossier.json"), bytes);
  console.log(`Emberfall Atlas handed in: game/, screenshots/, dossier.json (${bytes.length} bytes) -> ${outputDir}`);
}

handIn();
