"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import payload from "@/content/demo/feed-clips.json";
import { dict } from "@/content/demo/feed-dict";

type Token = {
  surface: string;
  reading?: string;
  start: number;
  end: number;
};

type Line = {
  jp: string;
  en: string;
  start: number;
  end: number;
  tokens: Token[];
};

type Clip = {
  clipId: string;
  level: string;
  media: {
    videoId: string;
    start: number;
    end: number;
    title: string;
    channel: string;
    thumbnail: string;
  };
  lines: Line[];
};

type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  loadVideoById: (options: {
    videoId: string;
    startSeconds?: number;
    endSeconds?: number;
  }) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  destroy: () => void;
};

const PLAYING = 1;
const clips = payload.clips as Clip[];

function pieces(line: Line) {
  const out: { text: string; token?: Token }[] = [];
  let cursor = 0;
  for (const token of line.tokens) {
    const at = line.jp.indexOf(token.surface, cursor);
    if (at === -1) {
      out.push({ text: token.surface, token });
      continue;
    }
    if (at > cursor) out.push({ text: line.jp.slice(cursor, at) });
    out.push({ text: token.surface, token });
    cursor = at + token.surface.length;
  }
  if (cursor < line.jp.length) out.push({ text: line.jp.slice(cursor) });
  return out;
}

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    if (!document.querySelector("script[src='https://www.youtube.com/iframe_api']")) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  });
}

function Word({
  token,
  hit,
  on,
  onPick,
}: {
  token: Token;
  hit: boolean;
  on: boolean;
  onPick: (token: Token) => void;
}) {
  const entry = dict[token.surface];
  const reading = token.reading ?? entry?.reading;
  const body =
    reading && reading !== token.surface ? (
      <ruby>
        {token.surface}
        <rt>{reading}</rt>
      </ruby>
    ) : (
      token.surface
    );
  const className = ["w", entry ? "vocab" : "", hit ? "hit" : "", on ? "on" : ""]
    .filter(Boolean)
    .join(" ");
  if (!entry) return <span className={className}>{body}</span>;
  return (
    <button
      type="button"
      className={className}
      onClick={(event) => {
        event.stopPropagation();
        onPick(token);
      }}
    >
      {body}
    </button>
  );
}

function ClipCard({
  clip,
  index,
  active,
  time,
  picked,
  onActivate,
  onPick,
}: {
  clip: Clip;
  index: number;
  active: boolean;
  time: number;
  picked: string | null;
  onActivate: () => void;
  onPick: (token: Token) => void;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const lines = clip.lines;
  const shownTime = active ? time : clip.media.start;
  const shownPicked = active ? picked : null;

  const liveIndex = useMemo(() => {
    let current = 0;
    for (let i = 0; i < lines.length; i += 1) {
      if (shownTime >= lines[i].start) current = i;
    }
    return current;
  }, [lines, shownTime]);

  const liveToken = useMemo(() => {
    const line = lines[liveIndex];
    return line.tokens.find((token) => shownTime >= token.start && shownTime < token.end)
      ?.surface;
  }, [lines, liveIndex, shownTime]);

  const entry = shownPicked ? dict[shownPicked] : null;

  useEffect(() => {
    if (!active) return;
    const row = listRef.current?.querySelector("[data-live='true']");
    if (!(row instanceof HTMLElement)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    row.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active, liveIndex]);

  return (
    <figure className="feed-player" data-clip={index}>
      <div className="feed-video">
        <button
          type="button"
          className="feed-poster"
          onClick={onActivate}
          aria-label={`Show clip from ${clip.media.channel}`}
          tabIndex={active ? -1 : 0}
        >
          <img src={clip.media.thumbnail} alt="" />
        </button>
      </div>
      <ol className="feed-lines" ref={listRef} aria-label="Transcript">
        {lines.map((line, lineIndex) => (
          <li
            key={`${line.start}-${line.jp}`}
            className={lineIndex === liveIndex ? "feed-line live" : "feed-line"}
            data-live={lineIndex === liveIndex ? "true" : undefined}
            lang="ja"
          >
            <p className="feed-jp">
              {pieces(line).map((piece, pieceIndex) =>
                piece.token ? (
                  <Word
                    key={`${piece.token.start}-${piece.token.surface}`}
                    token={piece.token}
                    hit={piece.token.surface === liveToken && lineIndex === liveIndex}
                    on={piece.token.surface === shownPicked}
                    onPick={onPick}
                  />
                ) : (
                  <span key={`${piece.text}-${pieceIndex}`}>{piece.text}</span>
                ),
              )}
            </p>
            <p className="feed-en" lang="en">
              {line.en}
            </p>
          </li>
        ))}
      </ol>
      {entry ? (
        <aside className="feed-def">
          <p className="feed-def-read">{entry.reading}</p>
          <p className="feed-def-lemma">{entry.lemma}</p>
          <p className="feed-def-roma">{entry.romaji}</p>
          <p className="feed-def-gloss">{entry.gloss}</p>
          {entry.note ? <p className="feed-def-note">{entry.note}</p> : null}
        </aside>
      ) : (
        <p className="feed-hint">Tap a word.</p>
      )}
    </figure>
  );
}

export function DoomscrollFeed() {
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const loadedId = useRef<string | null>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [time, setTime] = useState(clips[0].media.start);
  const [picked, setPicked] = useState<string | null>(null);
  const [sliding, setSliding] = useState(false);
  const clip = clips[active];

  function stride(rail: HTMLElement, card: HTMLElement) {
    const gap = Number.parseFloat(getComputedStyle(rail).gap) || 0;
    return card.offsetWidth + gap;
  }

  function go(index: number) {
    const next = Math.max(0, Math.min(clips.length - 1, index));
    if (next === activeRef.current) return;
    activeRef.current = next;
    setSliding(false);
    setActive(next);
    setPicked(null);
    setTime(clips[next].media.start);
  }

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let frame = 0;
    let slidingOn = false;
    function nearest() {
      const scroller = railRef.current;
      if (!scroller) return;
      const railBox = scroller.getBoundingClientRect();
      const mid = railBox.left + railBox.width / 2;
      let best = 0;
      let distance = Infinity;
      scroller.querySelectorAll<HTMLElement>("[data-clip]").forEach((card) => {
        const box = card.getBoundingClientRect();
        const next = Math.abs(box.left + box.width / 2 - mid);
        if (next < distance) {
          distance = next;
          best = Number(card.dataset.clip);
        }
      });
      if (Number.isNaN(best) || best === activeRef.current) return;
      activeRef.current = best;
      setActive(best);
      setPicked(null);
      setTime(clips[best].media.start);
    }
    function onScroll() {
      if (!slidingOn) {
        slidingOn = true;
        setSliding(true);
      }
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(nearest);
    }
    function onScrollEnd() {
      slidingOn = false;
      setSliding(false);
      nearest();
    }
    rail.addEventListener("scroll", onScroll, { passive: true });
    rail.addEventListener("scrollend", onScrollEnd);
    return () => {
      rail.removeEventListener("scroll", onScroll);
      rail.removeEventListener("scrollend", onScrollEnd);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    function sync() {
      const rail = railRef.current;
      const card = rail?.querySelector(`[data-clip="${active}"]`);
      if (!sliding && rail && card instanceof HTMLElement) {
        rail.scrollLeft = active * stride(rail, card);
      }
      const stage = stageRef.current;
      const live = liveRef.current;
      const video =
        card instanceof HTMLElement ? card.querySelector(".feed-video") : null;
      if (!stage || !live || !(video instanceof HTMLElement)) return;
      const stageBox = stage.getBoundingClientRect();
      const videoBox = video.getBoundingClientRect();
      live.style.top = `${videoBox.top - stageBox.top}px`;
      live.style.left = `${videoBox.left - stageBox.left}px`;
      live.style.width = `${videoBox.width}px`;
      live.style.height = `${videoBox.height}px`;
    }
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [active, sliding]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let cancelled = false;
    let poll = 0;
    let player: YTPlayer | null = null;

    loadYouTubeApi().then(() => {
      if (cancelled || !mountRef.current || !window.YT?.Player) return;
      const first = clips[activeRef.current];
      player = new window.YT.Player(mountRef.current, {
        width: "100%",
        height: "100%",
        videoId: first.media.videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          start: Math.floor(first.media.start),
          end: Math.ceil(first.media.end),
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
        },
        events: {
          onReady() {
            if (cancelled) return;
            loadedId.current = clips[activeRef.current].clipId;
            poll = window.setInterval(() => {
              const current = playerRef.current;
              if (!current) return;
              const now = current.getCurrentTime();
              const end = clips[activeRef.current].media.end;
              if (current.getPlayerState() === PLAYING && now >= end) {
                current.pauseVideo();
              }
              setTime(now);
            }, 100);
          },
        },
      }) as YTPlayer;
      playerRef.current = player;
    });

    return () => {
      cancelled = true;
      window.clearInterval(poll);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player?.loadVideoById || loadedId.current === clip.clipId) return;
    loadedId.current = clip.clipId;
    player.loadVideoById({
      videoId: clip.media.videoId,
      startSeconds: clip.media.start,
      endSeconds: clip.media.end,
    });
    player.pauseVideo();
  }, [clip]);

  function pickToken(token: Token) {
    setPicked(token.surface);
    playerRef.current?.pauseVideo();
  }

  return (
    <div className="feed-stage" ref={stageRef}>
      <div className="feed-intro">
        <div>
          <p className="setting">Doomscroll Japanese · N5</p>
          <h2 id="feed-title">Scroll native clips.</h2>
        </div>
        <div className="feed-pager">
          <button
            type="button"
            className="feed-nudge"
            aria-label="Previous clip"
            disabled={active === 0}
            onClick={() => go(active - 1)}
          >
            <svg width="13" height="20" viewBox="0.77 0 13 20" fill="none" aria-hidden="true">
              <path
                d="M10 3.5 4 10l6 6.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="feed-nudge"
            aria-label="Next clip"
            disabled={active === clips.length - 1}
            onClick={() => go(active + 1)}
          >
            <svg width="13" height="20" viewBox="0.77 0 13 20" fill="none" aria-hidden="true">
              <path
                d="M4 3.5 10 10l-6 6.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
      <div
        className="feed-rail"
        ref={railRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Native clips"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            go(active - 1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            go(active + 1);
          }
        }}
      >
        {clips.map((item, index) => (
          <ClipCard
            key={item.clipId}
            clip={item}
            index={index}
            active={index === active}
            time={time}
            picked={picked}
            onActivate={() => go(index)}
            onPick={pickToken}
          />
        ))}
      </div>
      <div
        className={sliding ? "feed-live sliding" : "feed-live"}
        ref={liveRef}
        aria-hidden={sliding}
      >
        <div className="feed-mount" ref={mountRef} />
      </div>
      <div className="feed-dots" role="group" aria-label="Clips">
        {clips.map((item, index) => (
          <button
            key={item.clipId}
            type="button"
            aria-label={`Clip ${index + 1}`}
            aria-current={index === active ? "true" : undefined}
            className={index === active ? "on" : undefined}
            onClick={() => go(index)}
          />
        ))}
      </div>
    </div>
  );
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement,
        options: Record<string, unknown>,
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}
