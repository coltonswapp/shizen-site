import Link from "next/link";
import { Transcript } from "@/components/scene/transcript";
import { grammarLabel } from "@/lib/grammar";
import type { PreparedScene, PreparedToken } from "@/lib/scenes";

export type OtherScene = { slug: string; title: string; level: string; place: string };

const KEY_POS = new Set(["noun", "verb", "adjective", "adverb"]);

/** Content words worth listing under the transcript, once each, in order of appearance. */
export function keyWords(scene: PreparedScene, max = 8) {
  const seen = new Set<string>();
  const words: PreparedToken[] = [];
  for (const line of scene.lines) {
    for (const token of line.tokens) {
      const key = token.base ?? token.surface;
      if (!KEY_POS.has(token.pos) || seen.has(key)) continue;
      seen.add(key);
      words.push(token);
    }
  }
  return words.slice(0, max);
}

export function ScenePage({ scene, others }: { scene: PreparedScene; others: OtherScene[] }) {
  const words = keyWords(scene);
  return (
    <div className="scene-shell">
      <header className="scene-top">
        <Link className="mark" href="/">Shizen</Link>
      </header>

      <aside className="player" aria-label="Player">
        <img className="scene-art" src={scene.art} width="512" height="512" alt="" />
        <div className="scene-meta">
          <h1 className="scene-title">{scene.title}</h1>
          <p className="scene-tags">
            <span className="badge">{scene.level}</span>
            <span className="place">{scene.place}</span>
          </p>
        </div>
        <p className="situation">{scene.situation}</p>
      </aside>

      <section className="transcript-pane" aria-label="Transcript and notes">
        <div className="transcript-inner">
          <Transcript scene={scene} />

          {scene.grammar.length > 0 && (
            <section className="below" aria-labelledby="grammar-title">
              <h2 id="grammar-title">Grammar in this scene</h2>
              <ul className="chips">
                {scene.grammar.map((id) => {
                  const g = grammarLabel(id);
                  return (
                    <li key={id} className="chip">
                      <span lang="ja">{g.pattern}</span>
                      {g.meaning && <span className="chip-meaning">{g.meaning}</span>}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="below" aria-labelledby="words-title">
            <h2 id="words-title">Key words</h2>
            <dl className="key-words">
              {words.map((w) => (
                <div key={w.base ?? w.surface}>
                  <dt lang="ja">
                    {w.base ?? w.surface} <span className="kw-reading">{w.reading}</span>
                  </dt>
                  <dd>{w.meaning}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="below end-card" aria-labelledby="end-title">
            <h2 id="end-title">That’s the scene.</h2>
            {others.length > 0 && (
              <ul className="other-scenes">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/scenes/${o.slug}`}>{o.title}</Link> <span className="badge">{o.level}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </section>

      <aside className="details-col" aria-label="Word details">
        <p className="details-hint">Tap any word to see its reading and meaning.</p>
      </aside>
    </div>
  );
}
