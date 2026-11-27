// main.ts — the hand-in program for the Marlowe Family Budget entry.
//
// The site lives in app/ as plain static files (index.html plus its CSS and
// ES modules, no build step, nothing fetched from the network), and its
// screenshots live in screenshots/. This program copies both folders into
// the output directory and writes dossier.json there with the vendored
// make.fun library, which is the summary the judge reads: the screenshots,
// the first load's files and bytes, and the site's source.
//
// It runs on Node 22 with the standard library only. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The caps are the scorer's own (see the kit's gate): the text cap shapes
// the dossier bytes; the rest refuse an entry the scorer would refuse
// (more than 4 screenshots or one over 256 KiB; app/ past 993 files and
// directories or 16 MiB — app/ shares /output's 1000-entry cap with its
// screenshots/ and dossier.json, so both stay well inside it).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
