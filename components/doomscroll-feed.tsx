"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import clip from "@/content/demo/clip-kfc-or-mac.json";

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

type Entry = {
  reading: string;
  lemma: string;
  romaji: string;
  gloss: string;
  note: string;
};

type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  destroy: () => void;
};

const PLAYING = 1;
const END = clip.media.end;

const dict: Record<string, Entry> = {
  ママ: {
    reading: "ママ",
    lemma: "ママ",
    romaji: "mama",
    gloss: "mom; mama",
    note: "What the kid calls her.",
  },
  どっち: {
    reading: "どっち",
    lemma: "どっち",
    romaji: "dotchi",
    gloss: "which one",
    note: "Casual どちら. どっちにする: which should we pick?",
  },
  に: {
    reading: "に",
    lemma: "に",
    romaji: "ni",
    gloss: "to",
    note: "Marks the choice in どっちにする.",
  },
  する: {
    reading: "する",
    lemma: "する",
    romaji: "suru",
    gloss: "to do; to pick",
    note: "Here: decide on one.",
  },
  ケンタッキー: {
    reading: "ケンタッキー",
    lemma: "ケンタッキー",
    romaji: "kentakkī",
    gloss: "KFC",
    note: "Kentucky Fried Chicken, as people say it.",
  },
  と: {
    reading: "と",
    lemma: "と",
    romaji: "to",
    gloss: "and; or",
    note: "Joins the two options.",
  },
  マック: {
    reading: "マック",
    lemma: "マック",
    romaji: "makku",
    gloss: "McDonald's",
    note: "Casual. マクドナルド clipped.",
  },
  早く: {
    reading: "はやく",
    lemma: "早く",
    romaji: "hayaku",
    gloss: "quickly; hurry up",
    note: "",
  },
  決めて: {
    reading: "きめて",
    lemma: "決めて",
    romaji: "kimete",
    gloss: "decide",
    note: "て-form of 決める, telling her to pick.",
  },
  じゃあ: {
    reading: "じゃあ",
    lemma: "じゃあ",
    romaji: "jā",
    gloss: "well then",
    note: "Casual では. She's settling it.",
  },
  で: {
    reading: "で",
    lemma: "で",
    romaji: "de",
    gloss: "with; it is",
    note: "ケンタッキーで: Kentucky it is.",
  },
  ああ: {
    reading: "ああ",
    lemma: "ああ",
    romaji: "ā",
    gloss: "ah",
    note: "A little sound of noticing.",
  },
  おいしそう: {
    reading: "おいしそう",
    lemma: "おいしそう",
    romaji: "oishisō",
    gloss: "looks tasty",
    note: "そう: it looks that way.",
  },
  いただきまーす: {
    reading: "いただきまーす",
    lemma: "いただきます",
    romaji: "itadakimāsu",
    gloss: "let's eat",
    note: "いただきます, stretched.",
  },
  えっ: {
    reading: "えっ",
    lemma: "えっ",
    romaji: "e",
    gloss: "huh?",
    note: "Surprise.",
  },
  サラダ: {
    reading: "サラダ",
    lemma: "サラダ",
    romaji: "sarada",
    gloss: "salad",
    note: "",
  },
  残念: {
    reading: "ざんねん",
    lemma: "残念",
    romaji: "zannen",
    gloss: "too bad; a shame",
    note: "",
  },
  でした: {
    reading: "でした",
    lemma: "でした",
    romaji: "deshita",
    gloss: "it was",
    note: "Polite past of です.",
  },
  えー: {
    reading: "えー",
    lemma: "えー",
    romaji: "ē",
    gloss: "whaaat",
    note: "Drawn-out え.",
  },
  それ: {
    reading: "それ",
    lemma: "それ",
    romaji: "sore",
    gloss: "that",
    note: "The thing in front of them.",
  },
  私: {
    reading: "わたし",
    lemma: "私",
    romaji: "watashi",
    gloss: "I; me",
    note: "",
  },
  の: {
    reading: "の",
    lemma: "の",
    romaji: "no",
    gloss: "my; 's",
    note: "私のケンタッキー: my Kentucky.",
  },
  じゃない: {
    reading: "じゃない",
    lemma: "じゃない",
    romaji: "janai",
    gloss: "isn't it?",
    note: "Rising: that's mine, right?",
  },
  うま: {
    reading: "うま",
    lemma: "うまい",
    romaji: "uma",
    gloss: "tasty",
    note: "うまい, clipped.",
  },
};

const lines = clip.lines as Line[];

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

export function DoomscrollFeed() {
  const mountRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [time, setTime] = useState(clip.media.start);
  const [picked, setPicked] = useState<string | null>(null);

  const liveIndex = useMemo(() => {
    let index = 0;
    for (let i = 0; i < lines.length; i += 1) {
      if (time >= lines[i].start) index = i;
    }
    return index;
  }, [time]);

  const liveToken = useMemo(() => {
    const line = lines[liveIndex];
    return line.tokens.find((token) => time >= token.start && time < token.end)?.surface;
  }, [liveIndex, time]);

  const entry = picked ? dict[picked] : null;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let cancelled = false;
    let poll = 0;
    let player: YTPlayer | null = null;

    loadYouTubeApi().then(() => {
      if (cancelled || !mountRef.current || !window.YT?.Player) return;
      player = new window.YT.Player(mountRef.current, {
        width: "100%",
        height: "100%",
        videoId: clip.media.videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          start: Math.floor(clip.media.start),
          end: Math.ceil(END),
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
        },
        events: {
          onReady() {
            if (cancelled) return;
            poll = window.setInterval(() => {
              const current = playerRef.current;
              if (!current) return;
              const now = current.getCurrentTime();
              if (current.getPlayerState() === PLAYING && now >= END) {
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
    const row = listRef.current?.querySelector("[data-live='true']");
    if (!(row instanceof HTMLElement)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    row.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [liveIndex]);

  function pickToken(token: Token) {
    setPicked(token.surface);
    playerRef.current?.pauseVideo();
  }

  return (
    <figure className="feed-player">
      <div className="feed-video">
        <div ref={mountRef} />
      </div>
      <ol className="feed-lines" ref={listRef} aria-label="Transcript">
        {lines.map((line, index) => (
          <li
            key={`${line.start}-${line.jp}`}
            className={index === liveIndex ? "feed-line live" : "feed-line"}
            data-live={index === liveIndex ? "true" : undefined}
            lang="ja"
          >
            <p className="feed-jp">
              {pieces(line).map((piece, pieceIndex) =>
                piece.token ? (
                  <Word
                    key={`${piece.token.start}-${piece.token.surface}`}
                    token={piece.token}
                    hit={piece.token.surface === liveToken && index === liveIndex}
                    on={piece.token.surface === picked}
                    onPick={pickToken}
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
