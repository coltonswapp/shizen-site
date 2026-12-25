import { HomeJsonLd } from "@/components/json-ld";
import { HomePage } from "@/components/home-page";
import { getFeedClips } from "@/lib/feed-clips";
import { demoScene, featuredScene, listScenes, sceneForPlace } from "@/lib/scenes";
import { sceneCards } from "@/lib/scene-cards";
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
  absoluteTitle: HOME_TITLE,
});

/** Place tags the homepage's four place cards link to, once a free scene with that tag exists. */
const HOME_PLACES = ["station", "directions", "store", "library"];

export default async function Page() {
  const [clips, freeScenes] = await Promise.all([getFeedClips(), listScenes()]);
  const featured = featuredScene(freeScenes);
  const demo = demoScene(freeScenes);
  const previews = sceneCards(freeScenes).sort((a, b) =>
    Number(b.slug === featured?.slug) - Number(a.slug === featured?.slug)
  ).slice(0, 3);
  const scenes = {
    previews,
    demo: demo ? `/scenes/${demo.slug}` : null,
    places: Object.fromEntries(
      HOME_PLACES.map((place) => [place, sceneForPlace(freeScenes, place)?.slug]).filter(([, slug]) => slug)
    ) as Record<string, string>,
  };

  return (
    <>
      <HomeJsonLd />
      <HomePage clips={clips} scenes={scenes} />
    </>
  );
}
