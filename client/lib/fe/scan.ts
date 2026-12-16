import { FlagReadResult, readFlagInput } from "@/lib/fe/input";

export interface ScanMatch {
  method: "flagset" | "code";
  /** Text to put in the input field. */
  text: string;
  result: FlagReadResult;
}

// Every space-separated token of a flagset line is one or more sections: a
// section letter or "-", then subflags ("Kmain/summon", "O1:quest_forge",
// "-kit:basic"). OCR can drop the space between sections. A section always
// has a subflag, so all-caps text ("PRESS START") is not a flagset.
const SECTION = "(?:[A-Z]|-)[a-z0-9_][a-z0-9_:/,-]*";
const FLAGSET_TOKEN = new RegExp(`^(?:${SECTION})+$`);
// A wrapped line can start in the middle of a section ("summon/moon Pkey").
const CONTINUATION_TOKEN = new RegExp(
  `^[a-z0-9_][a-z0-9_:/,-]*(?:${SECTION})*$`,
);
// A flag code is "b" plus base64url, and can wrap over lines.
const CODE_PART = /^[A-Za-z0-9_-]+=*$/;

/** Fix OCR habits that the flag syntax rules out. */
function normalize(line: string): string {
  return (
    line
      .replace(/[∕⁄\\|]/g, "/")
      .replace(/[：;]/g, ":")
      .replace(/[‐‑‒–—]/g, "-")
      // OCR often puts spaces around separators.
      .replace(/\s*([/:,])\s*/g, "$1")
      // Only a section letter is uppercase, and it never follows a separator.
      .replace(
        /([/:,])([A-Z])/g,
        (_, sep: string, ch: string) => sep + ch.toLowerCase(),
      )
      .trim()
  );
}

function isFlagsetLine(line: string, continuation = false): boolean {
  const tokens = line.split(/\s+/).filter(Boolean);
  return (
    tokens.length > 0 &&
    tokens.every(
      (t, i) =>
        FLAGSET_TOKEN.test(t) ||
        (continuation && i === 0 && CONTINUATION_TOKEN.test(t)),
    )
  );
}

function findFlagset(ocrLines: string[]): ScanMatch | null {
  // A section letter is never a digit, so a "0" that starts a token is an
  // "O" (OCR reads "O1:quest_forge" as "01:quest_forge").
  const lines = ocrLines.map((line) => line.replace(/(^|\s)0/g, "$1O"));
  let best: ScanMatch | null = null;
  let fallback: string | null = null;

  // Try each run of consecutive flag-shaped lines. A game screen can wrap the
  // flagset over several lines, and can show other text above and below it.
  for (let start = 0; start < lines.length; start++) {
    if (!isFlagsetLine(lines[start])) continue;
    for (
      let end = start;
      end < lines.length && isFlagsetLine(lines[end], end > start);
      end++
    ) {
      const text = lines.slice(start, end + 1).join(" ");
      if (!fallback || text.length > fallback.length) fallback = text;
      const result = readFlagInput("flagset", text);
      // Missing sections default to vanilla, so a cut-off flagset still
      // parses. Keep the longest run that parses.
      if (result.ok && (!best || text.length > best.text.length)) {
        best = { method: "flagset", text, result };
      }
    }
  }

  if (best) return best;
  // Nothing parsed. Return the most likely text so the user can fix it.
  return fallback
    ? {
        method: "flagset",
        text: fallback,
        result: readFlagInput("flagset", fallback),
      }
    : null;
}

function findCode(lines: string[]): ScanMatch | null {
  let fallback: ScanMatch | null = null;

  for (let start = 0; start < lines.length; start++) {
    // A code has no spaces. It is the last word of its first line ("Code:
    // bBAYA...") and fills each line that continues it.
    const first = lines[start].split(/\s+/).pop() ?? "";
    if (!/^b[A-Za-z0-9_-]{4,}=*$/.test(first)) continue;
    let text = first;
    for (let next = start + 1; next < lines.length; next++) {
      if (!CODE_PART.test(lines[next])) break;
      text += lines[next];
    }
    const result = readFlagInput("code", text);
    if (result.ok) return { method: "code", text, result };
    if (!fallback || text.length > fallback.text.length) {
      fallback = { method: "code", text, result };
    }
  }
  return fallback;
}

/**
 * Find a flagset or flag code in OCR output (one string per text line).
 *
 * A flagset that parses is preferred over a code, because unknown flags show
 * OCR errors in a flagset, while a misread code can decode to wrong flags.
 * If nothing parses, the closest text is returned with its error, so the
 * user can correct it.
 */
export function findFlagsInText(rawLines: string[]): ScanMatch | null {
  const lines = rawLines.map(normalize).filter(Boolean);
  const flagset = findFlagset(lines);
  if (flagset?.result.ok) return flagset;
  const code = findCode(lines);
  if (code?.result.ok) return code;
  return flagset ?? code;
}
