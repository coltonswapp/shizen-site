import { HomeJsonLd } from "@/components/json-ld";
import { HomePage } from "@/components/home-page";
import { getFeedClips } from "@/lib/feed-clips";
import { DEMO_SCENE_SLUG, featuredScene, getScene, sceneForPlace } from "@/lib/scenes";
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
  const clips = await getFeedClips();
  const featured = featuredScene();
  const scenes = {
    featured: featured ? `/scenes/${featured.slug}` : "/scenes",
    demo: getScene(DEMO_SCENE_SLUG) ? `/scenes/${DEMO_SCENE_SLUG}` : null,
    places: Object.fromEntries(
      HOME_PLACES.map((place) => [place, sceneForPlace(place)?.slug]).filter(([, slug]) => slug)
    ) as Record<string, string>,
  };

  return (
    <>
      <HomeJsonLd />
      <HomePage clips={clips} scenes={scenes} />
    </>
  );
}
