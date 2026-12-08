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
  "0-2s",
  "06:00",
  "02:00",
  "03:30",
  "05:00",
  "Cap:",
  "Ep+:",
];

// Gen-3 champion formula (280 pure ASCII bytes; verified across two-order pairwise judge runs)
const FORMULA_LINES: ShortsFormulaLines = {
  hookLock:
    '<=60s 0-2s:06:00 alarm,+4tETH bal;"My AI farmed overnight-what cost 1tETH?"',
  captionLock: "Cap:1-word white Anton Y62%,#FFD400 verbs/nums=muted",
  retentionMap:
    '2s 02:00 swap;8s[RH1]03:30 stake;13s 05:00 mint;18s[RH2]gas bug;24s 4tETH,"Mainnet?"->0s',
  stackAndSeries:
    "Flux9:16,ElevenLabs1.1x,CapCut(cap,2s,-14LUFS)|Ep+:06:00,cap,Q",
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
