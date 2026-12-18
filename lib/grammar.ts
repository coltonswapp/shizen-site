// Display names for grammar pattern ids used by scenes. Hand-written for the
// fixture; Phase 3's export should bring these from the Content Studio.

export const GRAMMAR_LABELS: Record<string, { pattern: string; meaning: string }> = {
  tai: { pattern: "〜たい", meaning: "want to" },
  "te-kuru": { pattern: "〜てくる", meaning: "go and do, then come back" },
  "te-te": { pattern: "〜てて", meaning: "casual 〜ていて, keep doing" },
  noni: { pattern: "〜のに", meaning: "even though" },
  deshou: { pattern: "でしょ", meaning: "right?, see?" },
};

export function grammarLabel(id: string) {
  return GRAMMAR_LABELS[id] ?? { pattern: id, meaning: "" };
}
