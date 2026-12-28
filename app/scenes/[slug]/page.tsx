import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SceneJsonLd } from "@/components/json-ld";
import { ScenePage } from "@/components/scene/scene-page";
import { SiteFooter } from "@/components/site-footer";
import { grammarIdsForScene } from "@/lib/grammar-pages";
import { findScene, listScenes, otherScenes, prepareScene } from "@/lib/scenes";
import { pageMetadata } from "@/lib/site";
import "../scene.css";

// A slug the build didn't know waits for its finished page, so a new scene
// opens without a deploy and an unknown one gets a real 404 status.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const scenes = await listScenes();
  // Next.js needs at least one entry; with no free scenes this one is a 404.
  return scenes.length ? scenes.map((scene) => ({ slug: scene.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/scenes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const scene = findScene(await listScenes(), slug);
  if (!scene) return {};
  return pageMetadata({
    title: `${scene.title} | ${scene.level} Japanese listening practice`,
    description: `${scene.situation} Practice Japanese listening with natural-speed audio, furigana, English translations and vocabulary.`,
    path: `/scenes/${scene.slug}`,
    image: { url: scene.art, alt: scene.title },
    openGraphType: "article",
  });
}

export default async function Page({ params }: PageProps<"/scenes/[slug]">) {
  const { slug } = await params;
  const scenes = await listScenes();
  const scene = findScene(scenes, slug);
  if (!scene) notFound();

  const others = otherScenes(scenes, slug).map(({ slug, title, level, place }) => ({ slug, title, level, place }));
  const grammar = [...new Set([...scene.grammar, ...grammarIdsForScene(scene)])];
  return (
    <>
      <SceneJsonLd scene={scene} />
      <ScenePage key={scene.slug} scene={prepareScene({ ...scene, grammar })} others={others} />
      <SiteFooter />
    </>
  );
}
