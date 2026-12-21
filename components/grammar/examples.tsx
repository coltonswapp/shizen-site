"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Ruby } from "@/components/scene/transcript";
import { track } from "@/lib/analytics";
import type { GrammarExample } from "@/lib/grammar-pages";

export function GrammarExamples({ examples, grammarSlug }: { examples: GrammarExample[]; grammarSlug: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const playback = useRef({ active: null as number | null, request: 0, frame: 0 });
  const [active, setActive] = useState<number | null>(null);
  const [failed, setFailed] = useState<number | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    const engine = playback.current;
    return () => {
      engine.request++;
      cancelAnimationFrame(engine.frame);
      audio?.pause();
    };
  }, []);

  function stop() {
    const engine = playback.current;
    engine.request++;
    cancelAnimationFrame(engine.frame);
    engine.active = null;
    setActive(null);
    audioRef.current?.pause();
  }

  function play(index: number) {
    const engine = playback.current;
    const wasActive = engine.active === index;
    stop();
    if (wasActive) return;

    const audio = audioRef.current;
    if (!audio) return;
    const example = examples[index];
    const request = engine.request;
    engine.active = index;
    setActive(index);
    setFailed(null);

    // No source is assigned on first render, so the page requests audio only
    // after the learner chooses a line. Reuse one element between examples.
    if (audio.getAttribute("src") !== example.audio) audio.src = example.audio;
    try {
      audio.currentTime = example.line.start;
    } catch {
      // Some browsers require metadata before seeking. The metadata handler
      // below sets the initial position before playback starts.
    }

    audio.play().then(() => {
      if (request !== engine.request) return;
      track("grammar_example_play", {
        grammar_slug: grammarSlug,
        scene_slug: example.sceneSlug,
        line: example.line.id,
      });
      const checkEnd = () => {
        if (request !== engine.request) return;
        if (audio.paused || audio.ended || audio.currentTime >= example.line.end) {
          stop();
          return;
        }
        engine.frame = requestAnimationFrame(checkEnd);
      };
      engine.frame = requestAnimationFrame(checkEnd);
    }).catch(() => {
      if (request !== engine.request) return;
      stop();
      setFailed(index);
    });
  }

  return (
    <>
      <audio ref={audioRef} preload="none" aria-hidden="true"
        onLoadedMetadata={() => {
          const audio = audioRef.current;
          const index = playback.current.active;
          if (audio && index !== null) audio.currentTime = examples[index].line.start;
        }}
        onEnded={() => { if (audioRef.current?.ended) stop(); }}
        onTimeUpdate={() => {
          const audio = audioRef.current;
          const index = playback.current.active;
          if (audio && !audio.paused && index !== null && audio.currentTime >= examples[index].line.end) stop();
        }} />
      <ol className="grammar-examples">
        {examples.map((example, index) => (
          <li key={`${example.sceneSlug}/${example.line.id}`} className="grammar-example">
            <button type="button" className="grammar-play" onClick={() => play(index)}
              aria-label={active === index ? `Stop example ${index + 1}` : `Play example ${index + 1}`}>
              {active === index ? (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
              )}
            </button>
            <div>
              <p className="grammar-example-ja" lang="ja">{example.line.segments.map((segment, i) =>
                segment.kind === "text" ? <span key={i}>{segment.text}</span> : <Ruby key={i} parts={segment.parts} />
              )}</p>
              <p className="grammar-example-en">{example.line.en}</p>
              <p className="grammar-example-note">{example.note}</p>
              <Link href={`/scenes/${example.sceneSlug}#line-${example.line.id}`} className="grammar-source">
                {example.sceneTitle} <span>{example.sceneLevel}</span>
              </Link>
              {failed === index && <p role="status" className="grammar-audio-error">Audio couldn’t play. Try again.</p>}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
