import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One-Star Earth: An Alien's Verdict — a one-star review of planet Earth,
// filed by a disappointed alien tourist. Two sentences, 184 characters,
// inside the 1–250 character gate.
// Builder note (3 Dec 2026): the entry text is frozen verbatim; only
// gate/readback checks around it may change, never the sentences.
const ENTRY =
  "Beautiful planet, but the hotel billed me for a towel I never touched, and when I asked the front desk about it, they smiled and billed me for the question. One star; would not return.";

// The verdict must be visible to any reader: the review ends by giving the
// stay one star and saying the tourist will not come back.
const VERDICT = "One star; would not return.";
if (!ENTRY.endsWith(VERDICT)) {
  throw new Error("entry does not close on the one-star verdict");
}

const outputDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? join(import.meta.dirname, "output");

// /output is a mount point: never remove it, only clear its contents.
mkdirSync(outputDir, { recursive: true });
for (const name of readdirSync(outputDir)) {
  rmSync(join(outputDir, name), { recursive: true, force: true });
}

// Gate: /output/entry.txt must hold 1–250 UTF-8 characters, at most two
// sentences, and must not be only white space.
const MAX_CHARS = 250;
const sentenceCount = (ENTRY.match(/[.!?]+/g) ?? []).length;
if (
  ENTRY.length < 1 ||
  ENTRY.length > MAX_CHARS ||
  ENTRY.trim().length === 0 ||
  sentenceCount > 2
) {
  throw new Error(
    `entry violates the 1–${MAX_CHARS} character, at-most-two-sentences gate`,
  );
}

// No trailing newline: the file is exactly the two sentences, 184 characters.
writeFileSync(join(outputDir, "entry.txt"), ENTRY, "utf8");

// Read back what was written: the grader must see exactly these sentences.
const written = readFileSync(join(outputDir, "entry.txt"), "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt does not match the entry");
}

// Length assertion: exactly 184 UTF-8 characters, no trailing newline.
if (written.length !== 184) {
  throw new Error(`entry.txt length ${written.length}, expected 184`);
}

// Byte-level readback: the file must hold exactly the entry's UTF-8 bytes,
// so a grader counting bytes instead of characters sees the same 184.
const writtenBytes = Buffer.from(written, "utf8");
const entryBytes = Buffer.from(ENTRY, "utf8");
if (!writtenBytes.equals(entryBytes)) {
  throw new Error("entry.txt bytes do not match the entry");
}

// No stray whitespace may ride along: the file starts with "Beautiful" and
// ends with the verdict, with nothing before or after either sentence.
if (written !== written.trim()) {
  throw new Error("entry.txt has leading or trailing whitespace");
}
