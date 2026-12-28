import { grammarLabel } from "@/lib/grammar";
import { listScenes, prepareScene, type PreparedLine, type Scene } from "@/lib/scenes";

export const MIN_GRAMMAR_EXAMPLES = 3;

type ExampleReference = {
  sceneSlugs: string[];
  text: string;
  note: string;
};

type GrammarLesson = {
  id: string;
  slug: string;
  title: string;
  description: string;
  explanation: string[];
  forms: { label: string; form: string; meaning: string }[];
  references: ExampleReference[];
  // The topics are approved. The article copy awaits the SHZ-51 content review.
  reviewedAt: string | null;
};

const TAKOYAKI = ["festival-day-takoyaki-booth", "takoyaki-booth"];
const CONBINI = ["morning-walk-at-the-conbini"];

/** Draft lesson copy and exact matches from the approved SHZ-47 Studio research. */
const LESSONS: GrammarLesson[] = [
  {
    id: "te-shimau",
    slug: "te-shimau",
    title: "Japanese 〜てしまう and 〜ちゃう",
    description: "Learn how 〜てしまう expresses a completed action or regret, and hear its casual contracted forms in Japanese conversation.",
    explanation: [
      "Attach しまう to a verb in its て-form to describe an action as completed. Depending on the context, the speaker may also be reacting to an unintended, regrettable or surprising outcome.",
      "In casual speech, 〜てしまう often becomes 〜ちゃう and 〜でしまう becomes 〜じゃう. Listen for these shorter endings when speakers describe something that has already happened.",
    ],
    forms: [
      { label: "Plain", form: "〜てしまう / 〜でしまう", meaning: "Complete an action or end up doing it" },
      { label: "Past", form: "〜てしまった / 〜でしまった", meaning: "The action happened or was completed" },
      { label: "Casual", form: "〜ちゃう / 〜じゃう", meaning: "Contracted plain form" },
      { label: "Casual past", form: "〜ちゃった / 〜じゃった", meaning: "Contracted past form" },
      { label: "Polite", form: "〜てしまいます / 〜でしまいます", meaning: "Polite form" },
    ],
    references: [
      { sceneSlugs: ["english-conversation-class-in-class-katakana-eigo"], text: "って言っちゃった。", note: "The speaker explains something they accidentally said." },
      { sceneSlugs: ["around-the-block-point-card"], text: "固まっちゃって", note: "The contracted form describes how the speaker froze up." },
      { sceneSlugs: ["the-photo-box-calling-grandma"], text: "忘れちゃったのかと思って", note: "The contracted past form conveys worry about a possible outcome." },
    ],
    reviewedAt: null,
  },
  {
    id: "wa-vs-ga",
    slug: "wa-vs-ga",
    title: "は vs が in Japanese",
    description: "Understand how は introduces a topic and が marks a subject, with examples from everyday Japanese conversation.",
    explanation: [
      "は (pronounced wa when used as a particle) establishes what the speaker is talking about, and can also draw a contrast. が marks the grammatical subject and can help identify who or what the speaker is referring to.",
      "Context matters. Japanese often leaves known subjects and topics unstated, so listen to the preceding question and the information the speaker is introducing or emphasizing.",
    ],
    forms: [
      { label: "Topic", form: "名詞 + は", meaning: "Establish the subject of discussion or a contrast" },
      { label: "Subject", form: "名詞 + が", meaning: "Identify the grammatical subject" },
      { label: "Question / answer", form: "誰が / 何が", meaning: "Ask who or what fills the subject role" },
    ],
    references: [
      { sceneSlugs: CONBINI, text: "おにぎりはどこですか？", note: "は introduces the rice balls as the thing being asked about." },
      { sceneSlugs: CONBINI, text: "お茶は、これでいい？", note: "The speaker establishes tea as the topic." },
      { sceneSlugs: CONBINI, text: "これがいいです", note: "が identifies the specific choice in the answer." },
      { sceneSlugs: TAKOYAKI, text: "僕が買ってくるよ", note: "が identifies the person who will go and buy the food." },
    ],
    reviewedAt: null,
  },
  {
    id: "tai",
    slug: "tai-form",
    title: "Japanese 〜たい form",
    description: "Learn how to say what you want to do in Japanese, with plain, polite and negative forms and real conversation audio.",
    explanation: [
      "〜たい expresses a desire to perform an action. Take the stem of a verb (the part before ます) and add たい. The resulting expression conjugates like an い-adjective.",
      "Use 〜たい to express your own wishes or ask about another person's wishes. The negative form 〜たくない can also appear in a question that invites agreement.",
    ],
    forms: [
      { label: "Plain", form: "ます-stem + たい", meaning: "Want to do an action" },
      { label: "Polite", form: "ます-stem + たいです", meaning: "Express the desire politely" },
      { label: "Negative", form: "ます-stem + たくない", meaning: "Do not want to do the action" },
      { label: "Past", form: "ます-stem + たかった", meaning: "Wanted to do the action" },
    ],
    references: [
      { sceneSlugs: TAKOYAKI, text: "食べたくない？", note: "The negative question invites the other speaker to agree that they want some food." },
      { sceneSlugs: TAKOYAKI, text: "めっちゃ食べたい", note: "たい expresses the speaker's desire to eat, intensified by めっちゃ." },
      { sceneSlugs: CONBINI, text: "お茶が飲みたいです", note: "たいです expresses the wish politely." },
    ],
    reviewedAt: null,
  },
];

export type GrammarExample = {
  sceneSlug: string;
  sceneTitle: string;
  sceneLevel: string;
  audio: string;
  line: Pick<PreparedLine, "id" | "ja" | "en" | "speaker" | "start" | "end" | "segments">;
  note: string;
};

export type GrammarPage = Omit<GrammarLesson, "references"> & {
  pattern: string;
  examples: GrammarExample[];
};

// Only resolve examples from the site's free Studio export. Match the actual
// line text, not an inferred grammar tag or an invented example sentence.
function resolveExamples(references: ExampleReference[], scenes: Scene[]): GrammarExample[] {
  const examples: GrammarExample[] = [];
  const seen = new Set<string>();
  const prepared = new Map<string, ReturnType<typeof prepareScene>>();
  for (const reference of references) {
    const scene = reference.sceneSlugs.map((slug) => scenes.find((item) => item.slug === slug)).find(Boolean);
    if (!scene || !scene.audio.startsWith("https://")) continue;

    let ready = prepared.get(scene.slug);
    if (!ready) {
      ready = prepareScene(scene);
      prepared.set(scene.slug, ready);
    }
    const line = ready.lines.find((item) => item.ja.includes(reference.text));
    if (!line || !line.en.trim() || line.start < 0 || line.end <= line.start || !Number.isFinite(line.start) || !Number.isFinite(line.end)) continue;

    const key = `${scene.slug}/${line.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const { id, ja, en, speaker, start, end, segments } = line;
    examples.push({
      sceneSlug: scene.slug,
      sceneTitle: scene.title,
      sceneLevel: scene.level,
      audio: scene.audio,
      line: { id, ja, en, speaker, start, end, segments },
      note: reference.note,
    });
  }
  return examples;
}

function grammarPagesFor(scenes: Scene[]): GrammarPage[] {
  return LESSONS.map((lesson) => {
    const { references, ...details } = lesson;
    return { ...details, pattern: grammarLabel(lesson.id).pattern, examples: resolveExamples(references, scenes) };
  });
}

/** Every guide, with examples from the scenes that are free right now. */
export async function listGrammarPages(): Promise<GrammarPage[]> {
  return grammarPagesFor(await listScenes());
}

export function isGrammarIndexable(page: GrammarPage): page is GrammarPage & { reviewedAt: string } {
  return page.reviewedAt !== null && Number.isFinite(Date.parse(page.reviewedAt)) && page.examples.length >= MIN_GRAMMAR_EXAMPLES;
}

export function grammarIdsForScene(scene: Scene) {
  return grammarPagesFor([scene]).filter((page) => page.examples.length > 0).map((page) => page.id);
}
