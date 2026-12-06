const KATAKANA_START = 0x30a1;
const KATAKANA_END = 0x30f6;
const KATAKANA_TO_HIRAGANA = 0x60;

export function fold(value: string): string {
  const normalized = value.normalize("NFKC").toLocaleLowerCase("en");
  let folded = "";
  for (const char of normalized) {
    const code = char.charCodeAt(0);
    if (code >= KATAKANA_START && code <= KATAKANA_END) {
      folded += String.fromCharCode(code - KATAKANA_TO_HIRAGANA);
    } else {
      folded += char;
    }
  }
  return folded;
}

export function searchTerms(query: string): string[] {
  return fold(query)
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);
}

export function searchBlob(parts: readonly string[]): string {
  return fold(parts.join("\n"));
}

function charEnd(value: string, index: number): number {
  const point = value.codePointAt(index);
  if (point === undefined) return value.length;
  return index + (point > 0xffff ? 2 : 1);
}

type Range = { start: number; end: number };

function mergeRanges(ranges: Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a.start - b.start || a.end - b.end);
  const merged: Range[] = [];
  for (const range of sorted) {
    const last = merged[merged.length - 1];
    if (!last || range.start > last.end) {
      merged.push({ ...range });
    } else {
      last.end = Math.max(last.end, range.end);
    }
  }
  return merged;
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    if (char === "&") return "&amp;";
    if (char === "<") return "&lt;";
    if (char === ">") return "&gt;";
    if (char === '"') return "&quot;";
    return "&#39;";
  });
}

export function highlight(value: string, terms: readonly string[]): string {
  const needles = terms.filter(Boolean);
  if (!value || needles.length === 0) return escapeHtml(value);
  const starts: number[] = [];
  let folded = "";
  for (let index = 0; index < value.length; ) {
    const end = charEnd(value, index);
    const piece = fold(value.slice(index, end));
    for (let offset = 0; offset < piece.length; offset += 1) starts.push(index);
    folded += piece;
    index = end;
  }
  const ranges: Range[] = [];
  for (const needle of needles) {
    let from = 0;
    while (from < folded.length) {
      const at = folded.indexOf(needle, from);
      if (at < 0) break;
      const start = starts[at] ?? value.length;
      const lastFolded = at + needle.length - 1;
      const lastOriginal = starts[lastFolded];
      const end = lastOriginal === undefined ? value.length : charEnd(value, lastOriginal);
      if (end > start) ranges.push({ start, end });
      from = at + Math.max(needle.length, 1);
    }
  }
  if (ranges.length === 0) return escapeHtml(value);
  let html = "";
  let cursor = 0;
  for (const range of mergeRanges(ranges)) {
    html += escapeHtml(value.slice(cursor, range.start));
    html += `<mark class="hit">${escapeHtml(value.slice(range.start, range.end))}</mark>`;
    cursor = range.end;
  }
  html += escapeHtml(value.slice(cursor));
  return html;
}
