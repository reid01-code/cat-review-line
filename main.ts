// cat-review-line — one-line review, written by the cat.
// Reads the line, validates it against the bounty gate, writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt, then reads it back and verifies it
// byte-for-byte before printing it.

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Two stars. Lovely lap, dreadful hours — you vanish at dawn, return smelling of strangers, then act shocked the bowl is empty, as if I run on air and admiration.";

// Gate: /output/entry.txt must be UTF-8 text of 1..199 chars, not only
// whitespace. We keep the line itself at most 198 chars so that the line
// plus its trailing newline still fits inside the 199-char cap.
if (LINE.length < 1 || LINE.length > 198) {
  console.error(`line must be 1..198 chars, got ${LINE.length}`);
  process.exit(1);
}
// Single line: no newline characters inside the review.
if (/\r|\n/.test(LINE)) {
  console.error("line must be a single line");
  process.exit(1);
}
// No leading/trailing whitespace and no double spaces — every word earns
// its place, and stray spaces would waste the character budget.
if (LINE !== LINE.trim()) {
  console.error("line must not have leading or trailing whitespace");
  process.exit(1);
}
if (/  /.test(LINE)) {
  console.error("line must not contain double spaces");
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  console.error("MAKEFUN_OUTPUT_DIR is not set");
  process.exit(1);
}

const outPath = join(outDir, "entry.txt");
const contents = LINE + "\n";
// Create the output directory first: the runner's /output may not exist yet.
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, contents, "utf8");

// Read back and verify the file is exactly what we intended.
const back = readFileSync(outPath, "utf8");
if (back !== contents) {
  console.error("verification failed: entry.txt does not match the line");
  process.exit(1);
}

console.log(`line (${LINE.length} chars): ${LINE}`);
