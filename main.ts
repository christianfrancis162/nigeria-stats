// NaijaStats hand-in program (Node 22, standard library only).
//
// v2: the site now has a tile map of Nigeria's 36 states + FCT (app/map.js,
// loaded only on the States page), an inflation calculator and a naira
// converter (app/tools.js, loaded only on the Tools page), and a small
// first load — app/main.js fetches the views, data and charts by dynamic
// import() after it, so the dossier's first-load line holds only the page,
// its stylesheet and this router.
//
// It assembles the entry the grader reads: it copies the site (app/) and
// the screenshots (screenshots/) from this repository into the output
// directory, then writes dossier.json there — the summary the judge reads
// (the screenshots, the first load's files and bytes, and the site's own
// source), built with the vendored make.fun library. The library file
// vendor/makefun-frontend.ts is the kit's copy and is left unchanged, so
// the dossier the grader rebuilds from the same library matches byte for
// byte.
//
// Run it locally like this:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader, MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The repository root is the directory holding this file.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function handIn() {
  // Start from an empty output directory so stale files never leak in.
  // Clear the directory's CONTENTS, never the directory itself: the
  // grader mounts /output as a volume, and removing the mount point
  // itself throws EBUSY and fails the run with exit code 1 — that is
  // what got the v1 entry rejected. (HomeLedger v1 failed the same way.)
  mkdirSync(outputDir, { recursive: true });
  for (const entry of readdirSync(outputDir)) {
    rmSync(join(outputDir, entry), { recursive: true, force: true });
  }

  // The site itself, plain static files.
  const site = join(repoRoot, "app");
  if (!existsSync(site)) {
    throw new Error(`site directory missing: ${site}`);
  }
  cpSync(site, join(outputDir, "app"), { recursive: true });

  // The screenshots, when they exist.
  const shots = join(repoRoot, "screenshots");
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, "screenshots"), { recursive: true });
  }

  // The dossier, with the scorer's caps: at most 160 KiB of source text,
  // at most 4 screenshots of at most 256 KiB each (overview, states map,
  // tools, overview on a phone), app/ at most 993 files
  // and directories and 16 MiB in all.
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
}

handIn();
