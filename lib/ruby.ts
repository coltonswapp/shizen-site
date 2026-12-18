import type { RubyPart } from "@/lib/scenes";

const KANJI = /[\u3400-\u9fff\u3005]/;

function toHiragana(text: string) {
  return text.replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

/** Splits a token into ruby parts: kana that matches the reading is left bare. */
export function rubyParts(surface: string, reading: string): RubyPart[] {
  if (!KANJI.test(surface)) return [{ text: surface }];
  const s = toHiragana(surface);
  const r = toHiragana(reading);
  let head = 0;
  while (head < s.length && head < r.length && s[head] === r[head] && !KANJI.test(surface[head])) head++;
  let tail = 0;
  while (
    tail < s.length - head &&
    tail < r.length - head &&
    s[s.length - 1 - tail] === r[r.length - 1 - tail] &&
    !KANJI.test(surface[surface.length - 1 - tail])
  ) {
    tail++;
  }
  const parts: RubyPart[] = [];
  if (head) parts.push({ text: surface.slice(0, head) });
  parts.push({ text: surface.slice(head, surface.length - tail), rt: reading.slice(head, reading.length - tail) });
  if (tail) parts.push({ text: surface.slice(surface.length - tail) });
  return parts;
}
