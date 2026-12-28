import type { Metadata } from "next";
import Link from "next/link";
import { SceneIndex } from "@/components/scenes-index/scene-index";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { GRAMMAR_PATH } from "@/lib/grammar";
import { sceneCards } from "@/lib/scene-cards";
import { listScenes } from "@/lib/scenes";
import { pageMetadata } from "@/lib/site";
import "./index.css";

export const metadata: Metadata = pageMetadata({
  title: "Free Japanese listening scenes",
  description:
    "Short Japanese conversations at full speed, with a synced transcript, furigana and every word explained. Free, N5 to N3.",
  path: "/scenes",
});

export default async function ScenesPage() {
  const cards = sceneCards(await listScenes());

  return (
    <>
      <SiteHeader current="/scenes" />
      <main className="scene-index">
        <header className="scene-index-head">
          <p className="kicker">Free scenes</p>
          <h1>Real Japanese conversations</h1>
          <p className="lede">
            Choose a scene for your level. Listen at natural speed, follow the transcript, and tap any word for its meaning.
          </p>
          <Link className="scene-index-grammar" href={GRAMMAR_PATH}>Explore Japanese grammar</Link>
        </header>
        <SceneIndex cards={cards} />
      </main>
      <SiteFooter />
    </>
  );
}
