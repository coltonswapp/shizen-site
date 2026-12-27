"use client";

import { useLayoutEffect } from "react";
import { initStandaloneFeed } from "@/components/home-interactive";
import { TokenTip } from "@/components/token-tip";
import type { FeedClip } from "@/lib/feed-clips";
import feedStyles from "./feed-showcase.module.css";

const feedViews = [
  ["gallery", "Gallery"],
  ["spotlight", "Spotlight"],
  ["transcript", "Transcript"],
] as const;

export function FeedShowcase({ clips, standalone = false }: { clips: FeedClip[]; standalone?: boolean }) {
  const firstClip = clips[0];
  const Heading = standalone ? "h1" : "h2";

  useLayoutEffect(() => {
    if (standalone) return initStandaloneFeed(clips);
  }, [clips, standalone]);

  return (
    <section className={standalone ? `${feedStyles.feed} ${feedStyles.standalone}` : feedStyles.feed} id="feed" aria-labelledby="feed-title" data-feed-view="gallery">
      <div className={`sheet ${feedStyles.inner}`}>
        <div className={feedStyles.heading}>
          <p className="setting">The Shizen feed</p>
          <Heading id="feed-title">Explore real Japanese shorts.</Heading>
          <p className={feedStyles.lede}>Watch a clip, then tap a line to see how it works.</p>
          {!standalone && <div className={feedStyles.views} role="group" aria-label="Feed layout">
            {feedViews.map(([value, label]) => (
              <button key={value} type="button" data-feed-layout={value} aria-pressed={value === "gallery"}>
                {label}
              </button>
            ))}
          </div>}
        </div>
        <div className={feedStyles.gallery} role="group" aria-label="Choose a clip">
          {clips.map((clip, index) => (
            <button key={clip.clipId} className={feedStyles.card} type="button" data-feed-clip={index} aria-expanded="false" aria-controls="feed-preview">
              <span className={feedStyles.thumbnail}>
                <img src={clip.media.thumbnail} alt="" width="480" height="360" loading="lazy" />
                <span className={feedStyles.previewIcon} aria-hidden="true">
                  <svg className={feedStyles.playIcon} width="17" height="17" viewBox="0 0 18 18"><path d="M6 3.2v11.6L16 9 6 3.2Z" fill="currentColor" /></svg>
                  <svg className={feedStyles.collapseIcon} width="17" height="17" viewBox="0 0 18 18" fill="none"><path d="m4 11 5-5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </span>
              <span className={feedStyles.cardCopy}>
                <span className={feedStyles.cardMeta}>{clip.level} · {Math.ceil(clip.media.end - clip.media.start)} sec</span>
                <strong lang="ja">{clip.displayTitle ?? clip.media.title}</strong>
                <span className={feedStyles.channel}>{clip.media.channel}</span>
              </span>
            </button>
          ))}
        </div>
        <div className={feedStyles.preview} id="feed-preview" hidden>
          <div className={feedStyles.clipBar}>
            <div className={feedStyles.clipInfo}>
              <div aria-live="polite" aria-atomic="true">
                <p className="setting" id="feed-credit">{firstClip.level} · {firstClip.media.channel}</p>
                <h3 id="feed-clip-title" lang="ja" tabIndex={-1}>{firstClip.displayTitle ?? firstClip.media.title}</h3>
              </div>
              <div className={feedStyles.clipLinks}>
                <p className={feedStyles.transcriptTitle} id="feed-transcript-title">Clip transcript</p>
                <a id="feed-source" href={`https://www.youtube.com/shorts/${firstClip.media.videoId}`} target="_blank" rel="noreferrer">Watch on YouTube ↗</a>
              </div>
              <p id="feed-play-status" className={feedStyles.status} role="status" hidden></p>
            </div>
            <button type="button" className="play" id="play-feed" aria-label="Play native clip" aria-pressed="false">
              <svg className="play-icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M5 3.2v11.6L15 9 5 3.2Z" fill="currentColor" />
              </svg>
              <svg className="pause-icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M4.5 3.5h3v11h-3v-11Zm6 0h3v11h-3v-11Z" fill="currentColor" />
              </svg>
            </button>
            <button className={feedStyles.closePreview} id="feed-close" type="button" aria-label="Close clip preview">×</button>
          </div>
          <div className={feedStyles.body}>
            <div className={feedStyles.clipSurface} id="feed-clip-surface">
              <div className={feedStyles.media} aria-hidden="true">
                <div className={feedStyles.frame}>
                  <img id="feed-poster" src={firstClip.media.thumbnail} alt="" width="480" height="360" loading="lazy" />
                  <div id="feed-yt" className={feedStyles.player} aria-hidden="true"></div>
                </div>
              </div>
              <div className="stage" id="feed-stage">
                <div className="thread">
                  <section className="conversation" id="feed-chat" aria-labelledby="feed-transcript-title"></section>
                </div>
              </div>
            </div>
            <div className={feedStyles.detailSlot}>
              <section className={feedStyles.detail} id="feed-reading" aria-label="This line" aria-hidden="true" inert>
                <button className={feedStyles.detailBack} type="button" id="feed-back" aria-label="Back to transcript">
                  <svg width="18" height="20" viewBox="0 0 18 20" fill="none" aria-hidden="true">
                    <path d="m11.5 4-6 6 6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <p className="sentence" id="feed-sentence" lang="ja"></p>
                <p className="sentence-en" id="feed-sentence-en"></p>
                <TokenTip id="feed-token-tip" />
                <div id="feed-word" hidden>
                  <hr className="rule" />
                  <div className="entry" id="feed-entry">
                    <p className="entry-read" id="feed-entry-read"></p>
                    <p className="entry-lemma" id="feed-entry-lemma"></p>
                    <p className="entry-roma" id="feed-entry-roma"></p>
                  </div>
                  <article className="gcard">
                    <p className="card-kicker">In this sentence</p>
                    <p className="meaning" id="feed-gloss-meaning"></p>
                    <p className="note" id="feed-gloss-note"></p>
                  </article>
                  <hr className="rule" id="feed-lex-rule" />
                  <div className="lex" id="feed-lex">
                    <section id="feed-kanji-block">
                      <p className="dict-kicker">Kanji</p>
                      <div className="kanji" id="feed-kanji"></div>
                    </section>
                    <section id="feed-defs-block">
                      <p className="dict-kicker">Definitions</p>
                      <ol className="defs" id="feed-defs"></ol>
                    </section>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
        <div className={feedStyles.wordTooltip} id="feed-word-tooltip" aria-hidden="true" hidden></div>
      </div>
    </section>
  );
}
