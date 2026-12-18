import type { Metadata } from "next";
import { SceneIndex, type SceneCard } from "@/components/scenes-index/scene-index";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listScenes } from "@/lib/scenes";
import { pageMetadata } from "@/lib/site";
import "./index.css";

export const metadata: Metadata = pageMetadata({
  title: "Free Japanese listening scenes",
  description:
    "Short Japanese conversations at full speed, with a synced transcript, furigana and every word explained. Free, N5 to N3.",
  path: "/scenes",
});

/** Easiest first. */
const LEVEL_ORDER = ["N5", "N4", "N3", "N2", "N1"];

function levelRank(level: string) {
  const i = LEVEL_ORDER.indexOf(level);
  return i === -1 ? LEVEL_ORDER.length : i;
}

export default function ScenesPage() {
  const cards: SceneCard[] = listScenes()
    .map((scene) => ({
      slug: scene.slug,
      title: scene.title,
      place: scene.place,
      level: scene.level,
      situation: scene.situation,
      art: scene.art,
      firstLine: scene.lines[0].ja,
      lines: scene.lines.length,
      seconds: Math.round(scene.lines.at(-1)!.end),
    }))
    .sort((a, b) => levelRank(a.level) - levelRank(b.level) || a.title.localeCompare(b.title));

  return (
    <>
      <SiteHeader />
      <main className="scene-index">
        <header className="scene-index-head">
          <p className="kicker">Free scenes</p>
          <h1>Real Japanese conversations, word by word</h1>
          <p className="lede">
            Each scene is a short voiced conversation at natural speed. Follow the transcript as it plays, and
            tap any word for its reading and meaning.
          </p>
        </header>
        <SceneIndex cards={cards} />
      </main>
      <SiteFooter />
    </>
  );
}
