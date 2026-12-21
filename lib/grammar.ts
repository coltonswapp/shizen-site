// Display names for grammar pattern ids used by scenes. Hand-written for the
// fixture; Phase 3's export should bring these from the Content Studio.

export const GRAMMAR_PATH = "/learn/grammar";

export function grammarPagePath(slug: string) {
  return `${GRAMMAR_PATH}/${slug}`;
}

export const GRAMMAR_LABELS: Record<string, { pattern: string; meaning: string; lessonSlug?: string }> = {
  tai: { pattern: "〜たい", meaning: "want to", lessonSlug: "tai-form" },
  "te-shimau": { pattern: "〜てしまう", meaning: "completion or regret", lessonSlug: "te-shimau" },
  "wa-vs-ga": { pattern: "は / が", meaning: "topic and subject", lessonSlug: "wa-vs-ga" },
  "te-kuru": { pattern: "〜てくる", meaning: "go and do, then come back" },
  "te-te": { pattern: "〜てて", meaning: "casual 〜ていて, keep doing" },
  noni: { pattern: "〜のに", meaning: "even though" },
  deshou: { pattern: "でしょ", meaning: "right?, see?" },
};

export function grammarLabel(id: string): { pattern: string; meaning: string; lessonSlug?: string } {
  return GRAMMAR_LABELS[id] ?? { pattern: id, meaning: "" };
}
