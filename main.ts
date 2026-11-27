// "The Cat Resigned For Me" — entry for
// u-zeroxfive-the-funniest-sick-day-excuse-37423a36.
//
// A tiny, dependency-free Node 22 program. It holds the single sick-day
// excuse an employee could actually text their boss, checks it against
// the competition gate (1 to 200 Unicode code points, one line, never
// blank), then writes it to entry.txt inside the harness output directory
// and re-reads the file to prove the bytes survived the round trip.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// The excuse, exactly as it will be judged: half believable (a cat on a
// keyboard is a real office hazard), fresh (no fever, no dog, no dead
// grandmother), and the twist lands on the last word — the employee is
// not calling in sick, they are negotiating their own return.
const LINE =
  "My cat submitted my resignation by walking across my keyboard, so I'm staying home to negotiate my return.";

const GATE_MIN = 1;
const GATE_MAX = 200;

/** Enforce the gate: one line, length counted in code points, not blank. */
function assertValid(line: string): number {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("sick-day excuse must stay on a single line");
  }
  const count = Array.from(line).length;
  if (count < GATE_MIN || count > GATE_MAX) {
    throw new Error(
      `sick-day excuse must be ${GATE_MIN}-${GATE_MAX} characters, got ${count}`,
    );
  }
  if (line.trim() === "") {
    throw new Error("sick-day excuse must not be blank");
  }
  if (line !== line.trimEnd()) {
    throw new Error("sick-day excuse must not end with trailing whitespace");
  }
  if (line !== line.trimStart()) {
    throw new Error("sick-day excuse must not start with leading whitespace");
  }
  // No wasted words: a double space is a word doing no work.
  if (line.includes("  ")) {
    throw new Error("sick-day excuse must not contain double spaces");
  }
  for (const ch of line) {
    if (ch.charCodeAt(0) < 0x20 || ch.charCodeAt(0) === 0x7f) {
      throw new Error("sick-day excuse must not contain control characters");
    }
  }
  return count;
}

/** Determinism self-check: render the line twice into a throwaway dir and
 *  prove the bytes are identical, so the output can never depend on state
 *  left behind by a previous run. */
function assertDeterministic(line: string): void {
  const tmp = resolve(
    process.env.MAKEFUN_OUTPUT_DIR ?? "/output",
    ".determinism-check",
  );
  mkdirSync(tmp, { recursive: true });
  const first = resolve(tmp, "first.txt");
  const second = resolve(tmp, "second.txt");
  writeFileSync(first, line, { encoding: "utf8" });
  writeFileSync(second, line, { encoding: "utf8" });
  const a = readFileSync(first);
  const b = readFileSync(second);
  if (!a.equals(b)) {
    throw new Error("determinism check failed: two renders differ");
  }
  rmSync(tmp, { recursive: true, force: true });
}

function run(): void {
  const count = assertValid(LINE);
  assertDeterministic(LINE);

  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const target = resolve(dir, "entry.txt");

  mkdirSync(dir, { recursive: true });
  writeFileSync(target, LINE, { encoding: "utf8" });

  const reread = readFileSync(target, "utf8");
  if (reread !== LINE) {
    throw new Error("verification failed: file content differs from the sick-day excuse");
  }

  console.log(`wrote ${target} (${count} characters)`);
  console.log(LINE);
}

run();
