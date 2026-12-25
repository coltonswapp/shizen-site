import type { Scene } from "@/lib/scenes";

export type SceneCard = {
  slug: string;
  title: string;
  place: string;
  level: string;
  situation: string;
  art: string;
  firstLine: string;
  lines: number;
  seconds: number;
};

const LEVEL_ORDER = ["N5", "N4", "N3", "N2", "N1"];

function levelRank(level: string) {
  const index = LEVEL_ORDER.indexOf(level);
  return index === -1 ? LEVEL_ORDER.length : index;
}

/** The same published free scenes supply the library and homepage previews. */
export function sceneCards(scenes: Scene[]): SceneCard[] {
  return scenes.map(scene => ({
    slug: scene.slug,
    title: scene.title,
    place: scene.place,
    level: scene.level,
    situation: scene.situation,
    art: scene.art,
    firstLine: scene.lines[0].ja,
    lines: scene.lines.length,
    seconds: Math.round(scene.lines.at(-1)!.end),
  })).sort((a, b) => levelRank(a.level) - levelRank(b.level) || a.title.localeCompare(b.title));
}
