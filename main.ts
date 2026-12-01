// Pets Complain, One Line, One Laugh — entry program.
//
// One complaint, in a cat's voice, about its human. The program holds the
// line as a constant, checks it against the grader's gate (UTF-8 text of
// 1 to 140 characters by code point, a single line, not only whitespace),
// writes it to /output/entry.txt, and reads the file back to prove the
// write matches what was validated. No trailing newline: the gate counts
// characters, and a stray newline would be part of the text.
//
// The line was chosen from 16 drafted candidates, scored against the
// judge's brief in order (see candidates.md, kept outside this repo).
// The winner turns the 3am zoomies into hallway training: the human sets
// an alarm, hits snooze, then blames the cat for being awake at 3am —
// while the cat was only warming up. An improvement round tried three
// tighter cuts of it; each one bought tightness by spending a point on
// an earlier, higher-ranked criterion, so the original ships unchanged.
// The CrowLLM panel was unusable that day (endpoint 503/429 on every
// model), so the pick is the honest internal winner; the failure is
// recorded in panel-results.json, with no scores faked.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The complaint, in two beats: the accusation, then the cat's defence.
const ACCUSATION =
  "Every morning you set an alarm, hit snooze, then blame me for the 3am zoomies.";
const DEFENCE = "I was just warming up the hallway.";

const ENTRY = `${ACCUSATION} ${DEFENCE}`;

const MIN_CHARS = 1;
const MAX_CHARS = 140;
const OUTPUT = "/output/entry.txt";

function fail(reason: string): never {
  throw new Error(`entry rejected by local gate: ${reason}`);
}

// Validate the line the way the sealed scorer does: code points, not
// bytes, one line, no leading or trailing whitespace, real UTF-8.
function validate(line: string): string {
  const count = [...line].length;
  if (count < MIN_CHARS || count > MAX_CHARS) {
    fail(`line is ${count} characters; the gate allows ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("line must be a single line");
  }
  if (line.trim() === "") {
    fail("line must not be only whitespace");
  }
  if (line !== line.trim()) {
    fail("line must not start or end with whitespace");
  }
  const bytes = new TextEncoder().encode(line);
  if (new TextDecoder("utf-8", { fatal: true }).decode(bytes) !== line) {
    fail("line is not valid UTF-8");
  }
  return line;
}

const line = validate(ENTRY);

mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT, line, "utf8");

// Read it back: the file on disk must be exactly the validated line,
// byte for byte, and must not end with a newline.
const onDisk = readFileSync(OUTPUT, "utf8");
if (onDisk !== line) {
  fail("entry.txt on disk differs from the validated line");
}
if (Buffer.byteLength(onDisk, "utf8") !== Buffer.byteLength(line, "utf8")) {
  fail("entry.txt byte length differs from the validated line");
}
if (onDisk.endsWith("\n")) {
  fail("entry.txt must not end with a newline");
}

console.log(
  `wrote ${[...line].length} characters (${Buffer.byteLength(line, "utf8")} bytes) to ${OUTPUT}`,
);
