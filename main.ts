// LOAM AND LANTERN hand-in program.
// Mirrors game/ and screenshots/ into the output directory and writes the
// dossier with the kit library, byte for byte as the scorer rebuilds it.

import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const gardenRoot = fileURLToPath(new URL(".", import.meta.url));
const handInDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

function mirrorFolder(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  for (const name of readdirSync(sourceDir).sort()) {
    const sourcePath = join(sourceDir, name);
    const targetPath = join(targetDir, name);
    if (statSync(sourcePath).isDirectory()) {
      mirrorFolder(sourcePath, targetPath);
    } else {
      copyFileSync(sourcePath, targetPath);
    }
  }
}

function handInGarden(): void {
  mkdirSync(handInDir, { recursive: true });
  mirrorFolder(join(gardenRoot, "game"), join(handInDir, "game"));
  mirrorFolder(join(gardenRoot, "screenshots"), join(handInDir, "screenshots"));
  const dossierBytes = buildDossier(handInDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(handInDir, "dossier.json"), dossierBytes);
}

handInGarden();
