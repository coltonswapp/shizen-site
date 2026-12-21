import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScenePage } from "@/components/scene/scene-page";
import { SiteFooter } from "@/components/site-footer";
import { getScene, listScenes, otherScenes, prepareScene } from "@/lib/scenes";
import { pageMetadata } from "@/lib/site";
import "../scene.css";

export function generateStaticParams() {
  return listScenes().map((scene) => ({ slug: scene.slug }));
}

export async function generateMetadata({ params }: PageProps<"/scenes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const scene = getScene(slug);
  if (!scene) return {};
  return pageMetadata({
    title: `${scene.title}: a ${scene.level} Japanese conversation`,
    description: `${scene.situation} Listen at full speed with a synced, tap-to-inspect transcript.`,
    path: `/scenes/${scene.slug}`,
  });
}

export default async function Page({ params }: PageProps<"/scenes/[slug]">) {
  const { slug } = await params;
  const scene = getScene(slug);
  if (!scene) notFound();

  const others = otherScenes(slug).map(({ slug, title, level, place }) => ({ slug, title, level, place }));
  return (
    <>
      <ScenePage key={scene.slug} scene={prepareScene(scene)} others={others} />
      <SiteFooter />
    </>
  );
}
