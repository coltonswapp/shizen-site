import { HomeJsonLd } from "@/components/json-ld";
import { HomePage } from "@/components/home-page";
import { getFeedClips } from "@/lib/feed-clips";
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
  absoluteTitle: HOME_TITLE,
});

export default async function Page() {
  const clips = await getFeedClips();

  return (
    <>
      <HomeJsonLd />
      <HomePage clips={clips} />
    </>
  );
}
