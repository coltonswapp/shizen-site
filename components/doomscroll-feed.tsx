import type { ReactNode } from "react";

type Token = {
  text: string;
  reading?: string;
};

type Line = {
  time: string;
  tokens: Token[];
  english: string;
  hit?: number;
};

const CLIP = {
  poster: "/assets/places/store.jpg",
  elapsed: "0:09 / 0:24",
  lines: [
    {
      time: "0:02",
      tokens: [
        { text: "今日", reading: "きょう" },
        { text: "の" },
        { text: "ランチ" },
        { text: "は" },
        { text: "コンビニ" },
        { text: "で" },
        { text: "済ませた", reading: "すませた" },
        { text: "。" },
      ],
      english: "I grabbed lunch at the convenience store.",
    },
    {
      time: "0:07",
      tokens: [
        { text: "この" },
        { text: "お茶", reading: "おちゃ" },
        { text: "、" },
        { text: "めっちゃ" },
        { text: "美味しい", reading: "おいしい" },
        { text: "。" },
      ],
      english: "This tea is really good.",
      hit: 4,
    },
    {
      time: "0:11",
      tokens: [
        { text: "次", reading: "つぎ" },
        { text: "は" },
        { text: "駅", reading: "えき" },
        { text: "の" },
        { text: "近く", reading: "ちかく" },
        { text: "を" },
        { text: "歩いて", reading: "あるいて" },
        { text: "みる。" },
      ],
      english: "Next I’ll walk around near the station.",
    },
  ] satisfies Line[],
};

function Word({ token, hit }: { token: Token; hit?: boolean }) {
  const body = token.reading ? (
    <ruby>
      {token.text}
      <rt>{token.reading}</rt>
    </ruby>
  ) : (
    token.text
  );
  return <span className={hit ? "w hit" : "w"}>{body}</span>;
}

function GlassIcon({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <span className="feed-glass" aria-label={label}>
      {children}
    </span>
  );
}

export function DoomscrollFeed() {
  return (
    <figure className="feed-device" aria-label="Shizen clip player">
      <div className="feed-status" aria-hidden="true">
        <span>12:14</span>
        <span className="feed-status-end">
          <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
            <rect x="0" y="3" width="3" height="8" rx="0.6" />
            <rect x="4.5" y="1.5" width="3" height="9.5" rx="0.6" />
            <rect x="9" y="0" width="3" height="11" rx="0.6" />
            <rect x="13.5" y="2" width="3.2" height="9" rx="0.6" opacity="0.35" />
          </svg>
        </span>
      </div>
      <header className="feed-nav" aria-hidden="true">
        <GlassIcon label="Dictionary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M6 4.5h9.5A2.5 2.5 0 0 1 18 7v13H8.5A2.5 2.5 0 0 1 6 17.5v-13Z"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M6 17.5A2.5 2.5 0 0 1 8.5 15H18"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M10 8.5h5M10 12h5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </GlassIcon>
        <p className="feed-nav-title">Shizen</p>
        <GlassIcon label="Settings">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M10.15 2.7h3.7l.32 2.15a7 7 0 0 1 1.66.69l1.9-1.05 1.82 1.82-1.05 1.9c.3.52.53 1.08.69 1.66l2.15.32v3.7l-2.15.32a7 7 0 0 1-.69 1.66l1.05 1.9-1.82 1.82-1.9-1.05a7 7 0 0 1-1.66.69l-.32 2.15h-3.7l-.32-2.15a7 7 0 0 1-1.66-.69l-1.9 1.05-1.82-1.82 1.05-1.9a7 7 0 0 1-.69-1.66L2.7 13.85v-3.7l2.15-.32a7 7 0 0 1 .69-1.66L4.5 6.27 6.32 4.45l1.9 1.05a7 7 0 0 1 1.66-.69L10.15 2.7ZM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z"
            />
          </svg>
        </GlassIcon>
      </header>
      <div className="feed-tabs" aria-hidden="true">
        <span>Dialogue</span>
        <span>Practice</span>
        <span className="on">Feed</span>
      </div>
      <div className="feed-stage">
        <div className="feed-ambient" aria-hidden="true">
          <img src={CLIP.poster} width="900" height="720" alt="" />
        </div>
        <div className="feed-video">
          <img src={CLIP.poster} width="900" height="720" alt="" />
        </div>
        <div className="feed-grabber" aria-hidden="true" />
        <ol className="feed-lines" aria-label="Sample transcript">
          {CLIP.lines.map((line, lineIndex) => {
            const spoken = line.hit != null || lineIndex === 0;
            const live = line.hit != null;
            return (
              <li
                key={line.time}
                className={["feed-line", spoken && "spoken", live && "live"]
                  .filter(Boolean)
                  .join(" ")}
                lang="ja"
              >
                <p className="feed-time">{line.time}</p>
                <div className="feed-row">
                  <p className="feed-jp">
                    {line.tokens.map((token, index) => (
                      <Word
                        key={`${token.text}-${index}`}
                        token={token}
                        hit={live && index === line.hit}
                      />
                    ))}
                  </p>
                  <span className="feed-chevron" aria-hidden="true">
                    <svg width="8" height="14" viewBox="0 0 8 14" fill="none">
                      <path
                        d="M1.5 1.5 6.5 7l-5 5.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
                <p className="feed-en" lang="en">
                  {line.english}
                </p>
              </li>
            );
          })}
        </ol>
        <div className="feed-transport" aria-hidden="true">
          <span className="feed-glass feed-speed">1×</span>
          <GlassIcon label="Back 5 seconds">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M11 6.1a7 7 0 1 1-6.1 3.2"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <path
                d="M4.2 4.8v4.2h4.2"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </GlassIcon>
          <p className="feed-elapsed">{CLIP.elapsed}</p>
          <GlassIcon label="Play">
            <svg width="16" height="16" viewBox="0 0 18 18">
              <path d="M5 3.2v11.6L15 9 5 3.2Z" fill="currentColor" />
            </svg>
          </GlassIcon>
        </div>
      </div>
    </figure>
  );
}
