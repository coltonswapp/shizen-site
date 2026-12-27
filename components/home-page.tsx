'use client';

import { useLayoutEffect } from "react";
import Link from "next/link";
import { Cta } from "@/components/cta";
import { initHome } from "@/components/home-interactive";
import { SiteFooter } from "@/components/site-footer";
import { StickerCarousel } from "@/components/sticker-carousel";
import { APP_STATS } from "@/lib/app-stats";
import { duration } from "@/components/scenes-index/scene-cards";
import { SiteHeader } from "@/components/site-header";
import type { SceneCard } from "@/lib/scene-cards";
import type { FeedClip } from "@/lib/feed-clips";
import "@/app/home.css";
import { FeedShowcase } from "@/components/feed-showcase";
import { TokenTip } from "@/components/token-tip";

export type HomeScenes = {
  /** Free scene previews from the published site catalog. */
  previews: SceneCard[];
  /** The demo's own scene page, when it's on the site. */
  demo: string | null;
  /** place tag → slug, for the place cards (see HOME_PLACES in app/page.tsx) */
  places: Record<string, string>;
};

function PlaceCard({ slug, children }: { slug?: string; children: React.ReactNode }) {
  return slug ? (
    <Link className="place-card" href={`/scenes/${slug}`}>
      {children}
      <span className="place-go">Play this scene →</span>
    </Link>
  ) : (
    <article className="place-card">{children}</article>
  );
}

export function HomePage({ clips, scenes }: { clips: FeedClip[]; scenes: HomeScenes }) {
  // A layout effect, so the demo is built (and the page at full height) before
  // Next scrolls to a section linked from another page, e.g. /#feed.
  useLayoutEffect(() => {
    const cleanup = initHome(clips);
    // Opened directly at /#feed, the browser scrolled before the demo was built:
    // line it up again. Reload and Back keep the position the browser restored.
    const [load] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (location.hash && load?.type === "navigate") {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    }
    return cleanup;
  }, [clips]);

  return (
    <div className="home">
    <SiteHeader home />
    <section className="pitch" id="pitch">
      <p className="kicker">Coming to iPhone</p>
      <h1>Understand Japanese the way it’s actually spoken.</h1>
      <p className="lede">Everyday conversations at full speed, with every squashed sound and dropped syllable explained in the line it’s in.</p>
      <Link className="store" href="/scenes">Explore free scenes</Link>
      <Cta placement="hero" variant="line">Want the app?</Cta>
    </section>
    <StickerCarousel />
    <main className="sheet">
      <div className="stage" id="stage">
        <div className="thread">
          <div className="intro">
            <div>
              <p className="setting">Festival Day · N4</p>
              <h2>Learn through guided scenes.</h2>
              {scenes.demo && <Link className="demo-link" href={scenes.demo}>Open the full scene</Link>}
            </div>
            <button type="button" className="play" id="play-demo" aria-label="Play Takoyaki booth dialogue" aria-pressed="false">
              <svg className="play-icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M5 3.2v11.6L15 9 5 3.2Z" fill="currentColor" />
              </svg>
              <svg className="pause-icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M4.5 3.5h3v11h-3v-11Zm6 0h3v11h-3v-11Z" fill="currentColor" />
              </svg>
            </button>
          </div>
          <section className="conversation" id="chat" aria-label="Conversation"></section>
        </div>
        <div className="divider" aria-hidden="true"></div>
        <section className="reading" id="reading" aria-label="This line" aria-hidden="true">
          <button className="back" type="button" id="back" aria-label="Back">
            <svg width="13" height="20" viewBox="0.77 0 13 20" fill="none" aria-hidden="true">
              <path d="M10 3.5 4 10l6 6.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"  />
            </svg>
          </button>
          <p className="sentence" id="sentence" lang="ja"></p>
          <p className="sentence-en" id="sentence-en"></p>
          <TokenTip id="token-tip" />
          <div id="word" hidden>
          <hr className="rule" />
          <div className="entry" id="entry">
            <p className="entry-read" id="entry-read"></p>
            <p className="entry-lemma" id="entry-lemma"></p>
            <p className="entry-roma" id="entry-roma"></p>
          </div>
          <article className="gcard">
            <p className="card-kicker">In this sentence</p>
            <p className="meaning" id="gloss-meaning"></p>
            <p className="note" id="gloss-note"></p>
          </article>
          <hr className="rule" id="lex-rule" />
          <div className="lex" id="lex">
            <section id="kanji-block">
              <p className="dict-kicker">Kanji</p>
              <div className="kanji" id="kanji"></div>
            </section>
            <section id="defs-block">
              <p className="dict-kicker">Definitions</p>
              <ol className="defs" id="defs"></ol>
            </section>
          </div>
          </div>
        </section>
      </div>
    </main>

    <FeedShowcase clips={clips} />

    <section className="section" aria-labelledby="moves">
      <div className="head-row">
        <div>
          <h2 id="moves">How a line clicks.</h2>
          <p className="sub">One line, heard twice.</p>
        </div>
        <img className="sticker" src="/assets/stickers/study.webp" width="900" height="701" alt="" loading="lazy"  />
      </div>
      <div className="squares">
        <article className="square">
          <h3>Hear it.</h3>
          <p>At full speed, before any text shows up.</p>
        </article>
        <article className="square">
          <h3>Take it apart.</h3>
          <p>Tap a word, or drag across a few, and see what each piece is doing in this sentence.</p>
        </article>
        <article className="square">
          <h3>Hear it again.</h3>
          <p>This time, you catch all of it.</p>
        </article>
      </div>
      <p className="aside">When you’re ready, step into the other person’s line and say it yourself.</p>
    </section>

    <section className="section stats" aria-labelledby="in-the-app">
      <div className="stats-copy">
        <h2 id="in-the-app">What’s in the app.</h2>
        <p className="sub">Counted only from conversations you can play today.</p>
        <div className="stat-row">
          {APP_STATS.map(({ value, label }) => (
            <p className="stat" key={label}><b>{value}</b><span>{label}</span></p>
          ))}
        </div>
      </div>
      <div className="phones">
        <img src="/assets/screens/lesson-path.webp" width="780" height="1571" alt="Shizen home screen showing a unit’s lesson path, with one lesson finished, one in progress, and two locked" loading="lazy" />
        <img src="/assets/screens/lesson-detail.webp" width="780" height="1571" alt="A Shizen lesson page with an illustration of two students in a lecture hall, a lesson score, and a list of scenes" loading="lazy" />
      </div>
    </section>

    <section className="section" aria-labelledby="places-title">
      <div className="head-row">
        <div>
          <h2 id="places-title">Conversations you’ll hear.</h2>
          <p className="sub">The line happens at a window, a sidewalk, a storefront, a table.</p>
        </div>
        <img className="sticker tilt-left" src="/assets/stickers/walking.webp" width="877" height="900" alt="" loading="lazy"  />
      </div>
      <div className="places">
        <PlaceCard slug={scenes.places.station}>
          <img src="/assets/places/station.jpg" alt="A traveler at a ticket window, talking with the station attendant"  />
          <div>
            <h3>At the station</h3>
            <p>A traveler and the attendant at the ticket window. Each talk builds on the last.</p>
          </div>
        </PlaceCard>
        <PlaceCard slug={scenes.places.directions}>
          <img src="/assets/places/directions.jpg" alt="Someone stopping a passerby to ask the way"  />
          <div>
            <h3>Asking directions</h3>
            <p>Stop someone on the street and get pointed the right way.</p>
          </div>
        </PlaceCard>
        <PlaceCard slug={scenes.places.store}>
          <img src="/assets/places/store.jpg" alt="A traveler with a bottled tea, standing outside a convenience store"  />
          <div>
            <h3>The convenience store</h3>
            <p>A quick exchange out front, before you head in.</p>
          </div>
        </PlaceCard>
        <PlaceCard slug={scenes.places.library}>
          <img src="/assets/places/library.jpg" alt="Two people at a library table, looking at an open book together"  />
          <div>
            <h3>The library</h3>
            <p>Two people, one open book.</p>
          </div>
        </PlaceCard>
      </div>
    </section>

    {scenes.previews.length > 0 && (
      <section className="section free-scenes" aria-labelledby="free-scenes-title">
        <div className="free-scenes-head">
          <h2 id="free-scenes-title">Free scenes</h2>
          <Link href="/scenes">View all <span aria-hidden="true">→</span></Link>
        </div>
        <ul>
          {scenes.previews.map((scene) => (
            <li key={scene.slug}>
              <Link href={`/scenes/${scene.slug}`}>
                <img src={scene.art} width="512" height="512" alt="" loading="lazy" />
                <span>
                  <strong>{scene.title}</strong>
                  <small>{scene.level} · {duration(scene.seconds)}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    )}

    <section className="close">
      <img className="sticker" src="/assets/stickers/shopping.webp" width="900" height="895" alt="" loading="lazy"  />
      <h2>Catch every word.</h2>
      <p className="sub">170+ conversations, N5 to N3.</p>
      <Cta placement="close" />
    </section>
    <SiteFooter credit={<>© 2026 Shizen · <Link href="/">shizenapp.com</Link></>} />


    </div>
  );
}
