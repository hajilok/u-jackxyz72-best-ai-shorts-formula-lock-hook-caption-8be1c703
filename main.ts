import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface ShortsFormulaLines {
  readonly hookLock: string;
  readonly captionLock: string;
  readonly retentionMap: string;
  readonly stackAndSeries: string;
}

const MAX_GATE_CHARS = 280;
const PURE_ASCII_PATTERN = /^[\x0A\x20-\x7E]+$/;
const REQUIRED_BEATS: readonly string[] = [
  "30s",
  "0-2s[Shot+VO+Loop]",
  "wallet",
  "06:00",
  "02:00",
  "03:30",
  "05:00",
  "Cap:",
  "Rehook:",
  "2s cut",
  "-14LUFS",
];
const BANNED_JARGON: readonly string[] = [
  "=muted",
  "[RH1]",
  "[RH2]",
  "Ep+",
  "Y62%",
  "CapCut(cap",
];

// Round-2 undefeated Gen-3.0 Apex champion X1 (280 pure ASCII bytes; zero cryptic jargon)
const FORMULA_LINES: ShortsFormulaLines = {
  hookLock:
    '30s 0-2s[Shot+VO+Loop]:06:00 alarm,wallet +4tETH;"My AI farmed 5-what cost 1?"',
  captionLock: "Cap:1-word white Anton center,gold verbs/nums cue stakes",
  retentionMap:
    '2s 02:00 swap;8s Rehook:03:30 stake;14s 05:00 mint;19s Rehook:gas bug;25s 4tETH,"Mainnet?"->0s',
  stackAndSeries:
    "Flux9:16,ElevenLabs1.1x,CapCut pop,2s cut,-14LUFS",
};

function renderFormula(lines: ShortsFormulaLines): string {
  return [
    lines.hookLock,
    lines.captionLock,
    lines.retentionMap,
    lines.stackAndSeries,
  ].join("\n");
}

function assertValidGateArtifact(text: string): void {
  const codePointCount = Array.from(text).length;
  const utf8ByteCount = Buffer.byteLength(text, "utf8");

  if (text.trim().length === 0) {
    throw new Error("Gate violation: artifact cannot be whitespace-only");
  }
  if (codePointCount < 1 || codePointCount > MAX_GATE_CHARS) {
    throw new Error(
      `Gate violation: expected 1..${MAX_GATE_CHARS} chars, got ${codePointCount}`,
    );
  }
  if (!PURE_ASCII_PATTERN.test(text) || utf8ByteCount !== codePointCount) {
    throw new Error(
      `Encoding violation: expected pure ASCII (${codePointCount} chars == ${utf8ByteCount} bytes)`,
    );
  }
  if (text.endsWith("\n") || text.endsWith(" ")) {
    throw new Error("Format violation: trailing whitespace wastes gate budget");
  }
  for (const token of REQUIRED_BEATS) {
    if (!text.includes(token)) {
      throw new Error(`Rubric violation: missing required beat token "${token}"`);
    }
  }
  for (const jargon of BANNED_JARGON) {
    if (text.includes(jargon)) {
      throw new Error(`Clarity violation: banned shorthand "${jargon}" detected`);
    }
  }
}

function resolveOutputDir(): string {
  const configured = process.env.MAKEFUN_OUTPUT_DIR;
  return configured && configured.trim().length > 0 ? configured : "/output";
}

function main(): void {
  const entryText = renderFormula(FORMULA_LINES);
  assertValidGateArtifact(entryText);

  const outputDir = resolveOutputDir();
  const outputPath = join(outputDir, "entry.txt");
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, entryText, { encoding: "utf8" });
}

main();
