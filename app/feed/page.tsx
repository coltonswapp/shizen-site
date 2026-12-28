import { FeedShowcase } from "@/components/feed-showcase";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getFeedClips } from "@/lib/feed-clips";
import { pageMetadata } from "@/lib/site";
import "@/app/home.css";
import styles from "./feed-page.module.css";

export const metadata = pageMetadata({
  title: "The Shizen Feed",
  description: "Watch three short Japanese clips, follow the synced transcripts, and tap words to understand them in context.",
  path: "/feed",
});

export default async function Page() {
  const clips = await getFeedClips();
  return (
    <div className={`home ${styles.page}`}>
      <SiteHeader current="/feed" />
      <main className={styles.main}>
        <FeedShowcase clips={clips} standalone />
      </main>
      <SiteFooter />
    </div>
  );
}
