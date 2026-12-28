import Link from "next/link";
import { Cta } from "@/components/cta";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StickerCarousel } from "@/components/sticker-carousel";
import { APP_STATS } from "@/lib/app-stats";
import { demoScene, listScenes } from "@/lib/scenes";
import styles from "./immersion-home.module.css";
import { EditableSticker, StickerEditor } from "./sticker-editor";
import { RotatingKeywords } from "./rotating-keywords";
import { HomeNavigation } from "./home-navigation";
import { BreakdownDemo } from "./breakdown-demo";

const [conversations, spokenLines] = APP_STATS;
const homeStats = [
  conversations,
  spokenLines,
  // Studio snapshot, Dec 24, 2026: 944 active clips tokenized, aligned, and
  // translated. Their clip ranges add up to 42,098.6 seconds (11.69 hours).
  { value: "940+", label: "Clips processed" },
  { value: "~12 hrs", label: "Total clip runtime" },
];

function KanaCollage({ characters }: { characters: string }) {
  return (
    <div className={styles.kanaCollage} lang="ja" aria-hidden="true">
      {Array.from(characters, (character) => <span key={character}>{character}</span>)}
    </div>
  );
}

export async function ImmersionHome({ editable = false }: { editable?: boolean }) {
  const scene = demoScene(await listScenes());
  const sceneHref = scene ? `/scenes/${scene.slug}` : "/scenes";

  const content = (
    <>
      <SiteHeader brandHref={editable ? "/homepage-preview" : "/"} trackView={!editable} brandIcon={
        <img className={styles.appIcon} src="/assets/shizen-app-icon.png" width="32" height="32" alt="" />
      } navigation={<HomeNavigation />} />

      <main>
        <section className={styles.hero} id="pitch" aria-labelledby="home-heading">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span /> Coming to iPhone</p>
            <h1 id="home-heading">
              <span className={styles.heroPrompt}>Immerse yourself in</span>{" "}
              <span className="sr-only">Japanese</span>
              <RotatingKeywords />
            </h1>
            <p className={styles.description}>Step into everyday life in Japan through guided conversations and short videos. Hear Japanese the way it’s actually spoken.</p>
            <div className={styles.actions}>
              <Cta placement="hero" trackView={!editable} />
              <Link href="/scenes" className={styles.textLink}>Try a free scene <span aria-hidden="true">↗</span></Link>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.heroHalo} aria-hidden="true" />
            <div className={styles.heroPhones}>
              <img src="/assets/screens/lesson-path.webp" width="780" height="1571" alt="Shizen’s lesson path, with one lesson completed and Partners by Default in progress." />
              <img src="/assets/screens/lesson-detail.webp" width="780" height="1571" alt="The Partners by Default lesson, showing its five scenes and the learner’s progress." fetchPriority="high" />
            </div>
            <EditableSticker id="travel" />
          </div>
        </section>

        <section className={styles.method} id="method" aria-labelledby="method-heading">
          <span className={styles.sectionAnchor} id="stage" aria-hidden="true" />
          <span className={styles.sectionAnchor} id="places-title" aria-hidden="true" />
          <div className={styles.methodVisual}>
            <KanaCollage characters="あのらふゆ" />
            <div className={styles.dialogueDevice}>
              <img className={styles.dialoguePhone} src="/assets/screens/dialogue-underlay.webp" width="1300" height="1857" alt="Shizen’s Setup & planning dialogue. Mika says, ‘Seriously?! I want to go!’" loading="lazy" />
              <img className={styles.dialogueReply} src="/assets/screens/dialogue-overlay.webp" width="1300" height="453" alt="カイト：だよね？ 一緒にどう？" lang="ja" loading="lazy" />
              <div className={`${styles.dialogueTranscript} ${styles.mikaReply}`}>
                <span>Mika</span>
                <p lang="ja">あ…、でも<ruby>金曜<rt>きんよう</rt></ruby>、<ruby>友達<rt>ともだち</rt></ruby>とご<ruby>飯<rt>はん</rt></ruby><br /><ruby>行<rt>い</rt></ruby>く<ruby>約束<rt>やくそく</rt></ruby>してたかも。</p>
              </div>
              <div className={`${styles.dialogueTranscript} ${styles.kaitoReply}`}>
                <span>Kaito</span>
                <p lang="ja">あー、それなら<ruby>仕方<rt>しかた</rt></ruby>ないか。</p>
              </div>
            </div>
            <EditableSticker id="study" />
          </div>
          <div className={styles.featureCopy}>
            <p className={styles.sectionLabel}>Guided immersion</p>
            <h2 id="method-heading">Curated dialogue for everyday Japanese.</h2>
            <p>Follow characters as they order at a festival, make plans with friends, and go about their day. Tap a phrase when you need help, then get back to the conversation.</p>
            <Link href={sceneHref} className={styles.textLink}>Explore the dialogue <span aria-hidden="true">↗</span></Link>
          </div>
        </section>

        <section className={styles.lessons} id="lessons" aria-labelledby="lessons-heading">
          <span className={styles.sectionAnchor} id="in-the-app" aria-hidden="true" />
          <div className={styles.featureCopy}>
            <h2 id="lessons-heading">What’s in the app.</h2>
            <p>A library of guided conversations and short videos for everyday immersion.</p>
          </div>
          <dl className={styles.stats}>
            {homeStats.map(({ value, label }) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </section>

        <section className={styles.feed} id="feed" aria-labelledby="feed-heading">
          <div className={styles.feedVisual}>
            <KanaCollage characters="はみこそね" />
            <div className={styles.feedDevice}>
              <img className={styles.feedPhone} src="/assets/screens/feed-image-underlay.webp" width="1000" height="2014" alt="Shizen’s video feed showing a subtitled conversation with a shop clerk." loading="lazy" />
              <img className={styles.feedBubbles} src="/assets/screens/bubbles-feed-overlay.webp" width="1000" height="602" alt="かしこまりました！ 別に来ても大丈夫よ。 どうぞごゆっくり。" lang="ja" loading="lazy" />
            </div>
            <EditableSticker id="shopping-2" />
          </div>
          <div className={styles.featureCopy}>
            <p className={styles.sectionLabel}>The Shizen feed</p>
            <h2 id="feed-heading">Explore real Japanese shorts.</h2>
            <p>Hear Japanese in everyday moments, from quick exchanges at a shop to a day out with a creator. Tap a line whenever you want to follow it more closely.</p>
            <Link href="/feed" className={styles.textLink}>Try the clips <span aria-hidden="true">↗</span></Link>
          </div>
        </section>

        <section className={styles.breakdown} id="breakdown" aria-labelledby="breakdown-heading">
          <span className={styles.sectionAnchor} id="moves" aria-hidden="true" />
          <div className={styles.featureCopy}>
            <p className={styles.sectionLabel}>Sentence breakdown</p>
            <h2 id="breakdown-heading">Get the meaning in context.</h2>
            <p>Tap a word to see its reading, what it means in that line, and what makes it sound natural. Try a word here to see why Kaito drops a particle as he speaks.</p>
            <Link href={sceneHref} className={styles.textLink}>Hear it in the full scene <span aria-hidden="true">↗</span></Link>
          </div>
          <div className={styles.breakdownVisual}>
            <KanaCollage characters="きつもさる" />
            <BreakdownDemo />
          </div>
        </section>

        <section className={styles.closing} id="closing">
          <StickerCarousel compact />
          <img className={styles.appIcon} src="/assets/shizen-app-icon.png" width="60" height="60" alt="" loading="lazy" />
          <h2>Make Japanese part of your day.</h2>
          <p>Start with a conversation or a short clip.</p>
          <Cta placement="close" trackView={!editable} />
        </section>
      </main>
      <SiteFooter credit="© 2026 Shizen" />
    </>
  );

  return (
    <div className={styles.landing}>
      {editable ? <StickerEditor>{content}</StickerEditor> : content}
    </div>
  );
}
