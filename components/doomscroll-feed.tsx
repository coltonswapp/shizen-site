type Token = {
  text: string;
  reading?: string;
  hit?: boolean;
};

type Line = {
  tokens: Token[];
  english: string;
};

const CLIP = {
  poster: "/assets/places/store.jpg",
  label: "Sample clip",
  lines: [
    {
      tokens: [
        { text: "今日", reading: "きょう" },
        { text: "の" },
        { text: "ランチ" },
        { text: "は" },
        { text: "コンビニ", hit: true },
        { text: "で" },
        { text: "済ませた", reading: "すませた" },
        { text: "。" },
      ],
      english: "I grabbed lunch at the convenience store.",
    },
    {
      tokens: [
        { text: "この" },
        { text: "お茶", reading: "おちゃ" },
        { text: "、" },
        { text: "めっちゃ" },
        { text: "美味しい", reading: "おいしい", hit: true },
        { text: "。" },
      ],
      english: "This tea is really good.",
    },
    {
      tokens: [
        { text: "次", reading: "つぎ" },
        { text: "は" },
        { text: "駅", reading: "えき", hit: true },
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

function Word({ token }: { token: Token }) {
  const body = token.reading ? (
    <ruby>
      {token.text}
      <rt>{token.reading}</rt>
    </ruby>
  ) : (
    token.text
  );
  const className = [
    "w",
    token.reading ? "vocab" : "",
    token.hit ? "hit" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return <span className={className}>{body}</span>;
}

export function DoomscrollFeed() {
  return (
    <figure className="feed-phone">
      <div className="feed-screen">
        <div className="feed-clip">
          <img src={CLIP.poster} width="900" height="720" alt="" />
          <p className="feed-clip-label">{CLIP.label}</p>
          <span className="feed-progress" aria-hidden="true" />
        </div>
        <ol className="feed-lines" aria-label="Sample transcript">
          {CLIP.lines.map((line) => (
            <li key={line.english} className="feed-line" lang="ja">
              <p className="feed-jp">
                {line.tokens.map((token, index) => (
                  <Word key={`${token.text}-${index}`} token={token} />
                ))}
              </p>
              <p className="feed-en" lang="en">
                {line.english}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
