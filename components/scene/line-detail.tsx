"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Cta } from "@/components/cta";
import { groupSegments, Ruby } from "@/components/scene/transcript";
import { dict, phrases } from "@/content/demo/takoyaki-glosses";
import type { PreparedLine } from "@/lib/scenes";
import { rubyParts } from "@/lib/ruby";
import styles from "./line-detail.module.css";

type Gloss = {
  reading: string;
  lemma: string;
  romaji: string;
  gloss: string;
  note: string;
  kanji?: string[][];
  definitions?: string[][];
};

const demoWords: Record<string, Gloss> = dict;
const demoExpressions: Record<string, Gloss> = phrases;

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}

export default function LineDetail({ line, sceneLines, useDemoGlosses = false, panelRef, onClose, onReplay, onPlaySelection, onInspect, playing, spokenToken }: {
  line: PreparedLine;
  sceneLines: PreparedLine[];
  useDemoGlosses?: boolean;
  panelRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  onReplay: () => void;
  onPlaySelection: (start: number, end: number) => void;
  onInspect?: (index: number) => void;
  playing: boolean;
  spokenToken: number;
}) {
  const [selection, setSelection] = useState<[number, number] | null>(null);
  const [largeTranslation, setLargeTranslation] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);
  const [showRomaji, setShowRomaji] = useState(true);
  const [saveOpen, setSaveOpen] = useState(false);
  const anchor = useRef<number | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const words = useDemoGlosses ? demoWords : {};
  const expressions = useDemoGlosses ? demoExpressions : {};
  const [start, end] = selection ?? [-1, -1];
  const selectedWords = selection ? line.tokens.slice(start, end + 1) : [];
  const token = selectedWords[0];
  const surface = selectedWords.map(token => token.surface).join("");
  const entry = start === end ? words[surface] : expressions[surface];
  const reading = entry?.reading ?? selectedWords.map(word => word.reading).join("");
  const lemma = entry?.lemma ?? surface;
  const romaji = entry?.romaji ?? selectedWords.map(word => word.romaji).join(" ");
  const kanji = entry?.kanji ?? Array.from(new Map(
    selectedWords.flatMap(word => (words[word.surface]?.kanji ?? [])
      .map(([character, meaning]) => [character, meaning] as const))
  ));
  const related = selection ? Object.entries(expressions).flatMap(([phrase, gloss]) => {
    if (phrase === surface) return [];
    const first = line.tokens.findIndex((_, index) =>
      index <= start && [2, 3].some(length => index + length - 1 >= end &&
        line.tokens.slice(index, index + length).map(word => word.surface).join("") === phrase));
    if (first < 0 || !line.ja.includes(phrase)) return [];
    const length = [2, 3].find(size => line.tokens.slice(first, first + size).map(word => word.surface).join("") === phrase)!;
    return [{ phrase, gloss, first, last: first + length - 1 }];
  }).slice(0, 3) : [];
  const otherUses = selection ? sceneLines.filter(other => other !== line && (
    start === end ? other.tokens.some(word => (word.base ?? word.surface) === (token.base ?? token.surface))
      : other.ja.includes(surface)
  )) : [];

  useEffect(() => {
    back.current?.focus({ preventScroll: true });
  }, []);

  function selectSpan(first: number, last: number) {
    const low = Math.min(first, last);
    const high = Math.max(first, last);
    const firstSegment = line.segments.findIndex(segment => segment.kind === "token" && segment.index === low);
    const lastSegment = line.segments.findIndex(segment => segment.kind === "token" && segment.index === high);
    const crossesPunctuation = line.segments.slice(firstSegment, lastSegment + 1)
      .some(segment => segment.kind === "text" && /[、。？！!?，,]/.test(segment.text));
    if (high - low > 2 || crossesPunctuation || (low === start && high === end)) return;
    setSelection([low, high]);
    onInspect?.(low);
  }

  return (
    <section ref={panelRef} className={styles.linePanel} aria-label="Sentence breakdown" data-furigana={showFurigana}>
      <div className={styles.detailTop}>
        <button type="button" ref={back} onClick={onClose} className={styles.detailCircle} aria-label="Back to dialogue">
          <Icon><path d="m15 5-7 7 7 7" /></Icon>
        </button>
        <h2>Breakdown</h2>
        <details className={styles.detailMenu}>
          <summary className={styles.detailCircle} aria-label="Reading options">
            <Icon><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></Icon>
          </summary>
          <div>
            <label><input type="checkbox" checked={showFurigana} onChange={event => setShowFurigana(event.target.checked)} /> Furigana</label>
            <label><input type="checkbox" checked={showRomaji} onChange={event => setShowRomaji(event.target.checked)} /> Romaji</label>
          </div>
        </details>
      </div>
      <div className={styles.sentenceRow}>
        <p className={styles.detailSentence} lang="ja"
          onPointerDown={event => {
            const word = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-detail-token]");
            if (!word) return;
            anchor.current = Number(word.dataset.detailToken);
            if (anchor.current === start && start === end) onInspect?.(start);
            selectSpan(anchor.current, anchor.current);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            if (anchor.current === null) return;
            const word = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLButtonElement>("[data-detail-token]");
            if (word) selectSpan(anchor.current, Number(word.dataset.detailToken));
          }}
          onPointerUp={() => { anchor.current = null; }}
          onPointerCancel={() => { anchor.current = null; }}>
          {groupSegments(line.segments).map((group, index) => (
            <span className={styles.detailGroup} key={index}>
              {group.map((segment, i) => segment.kind === "text" ? (
                <span key={i}>{segment.text}</span>
              ) : (
                <button type="button" key={i} data-detail-token={segment.index}
                  className={[styles.detailToken, segment.index >= start && segment.index <= end && styles.detailSelected, spokenToken === segment.index && styles.detailSpeaking].filter(Boolean).join(" ")}
                  aria-pressed={segment.index >= start && segment.index <= end}
                  onClick={event => {
                    if (event.detail !== 0) return;
                    if (segment.index === start && start === end) onInspect?.(start);
                    selectSpan(segment.index, segment.index);
                  }}>
                  <Ruby parts={segment.parts} />
                </button>
              ))}
            </span>
          ))}
        </p>
        <button type="button" onClick={onReplay} className={`${styles.detailCircle} ${styles.yellowControl}`} aria-label={playing ? "Pause line" : "Play line"}>
          {playing ? <Icon><path d="M8 5v14M16 5v14" strokeWidth="4" /></Icon> : <Icon><path d="m8 4 13 8-13 8z" fill="currentColor" strokeLinejoin="round" /></Icon>}
        </button>
      </div>
      <div className={styles.translationRow}>
        <p className={styles.detailEnglish} data-large={largeTranslation}>{line.en}</p>
        <button type="button" className={`${styles.detailCircle} ${styles.yellowControl}`} aria-label="Enlarge translation" aria-pressed={largeTranslation} onClick={() => setLargeTranslation(value => !value)}>
          <Icon><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5M10 7v6M7 10h6" /></Icon>
        </button>
      </div>
      {!selection ? (
        <p className={styles.selectionHint}>Tap a word or drag across a phrase to explore its meaning.</p>
      ) : (
        <>
          <div className={styles.entryRow}>
            <div className={styles.detailEntry}>
              <h2 lang="ja"><Ruby parts={rubyParts(lemma, reading)} /></h2>
              <p>{reading}{showRomaji && ` · ${romaji}`}</p>
            </div>
            <div className={styles.entryActions}>
              <button type="button" className={`${styles.detailCircle} ${styles.yellowControl}`} onClick={() => onPlaySelection(start, end)} aria-label="Play selected word">
                <Icon><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" /><path d="M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14" /></Icon>
              </button>
              <button type="button" className={`${styles.detailCircle} ${styles.yellowControl}`} aria-label="Save word" aria-expanded={saveOpen} onClick={() => setSaveOpen(value => !value)}>
                <Icon><path d="M20 14v5H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6l2 3h2M17 4v8M13 8h8" /></Icon>
              </button>
            </div>
          </div>
          {saveOpen && <div className={styles.saveNote}>
            <p>Saved words and review live in the <Link href="/app">Shizen app</Link>.</p>
            <Cta placement="word_save" variant="line" />
          </div>}
          <div className={styles.glossCard}>
            <p>In this sentence</p>
            {entry || start === end ? <h3>{entry?.gloss ?? token.meaning}</h3> : (
              <dl className={styles.phraseWords}>{selectedWords.map((word, index) => (
                <div key={index}><dt lang="ja">{word.surface}</dt><dd>{word.meaning}</dd></div>
              ))}</dl>
            )}
            {entry?.note && <div>{entry.note}</div>}
            {related.length > 0 && <>
              <h4>Related</h4>
              <div className={styles.related}>
                {related.map(({ phrase, gloss, first, last }) => (
                  <button key={phrase} type="button" onClick={() => selectSpan(first, last)}>
                    <strong lang="ja"><Ruby parts={rubyParts(phrase, gloss.reading)} /></strong>
                    <span>{gloss.gloss}</span>
                  </button>
                ))}
              </div>
            </>}
            {otherUses.length > 0 && <details className={styles.commonUses}>
              <summary>☷ Common Uses</summary>
              {otherUses.map(other => <div key={other.id}><strong lang="ja">{other.ja}</strong><p>{other.en}</p></div>)}
            </details>}
          </div>
          {kanji.length > 0 && <section className={styles.detailLex}>
            <h3>Kanji</h3>
            <div className={styles.kanji}>{kanji.map(([character, meaning]) =>
              <div key={character}><strong lang="ja">{character}</strong><span>{meaning}</span></div>
            )}</div>
          </section>}
          {!!entry?.definitions?.length && <section className={styles.detailLex}>
            <h3>Definitions</h3>
            <ol>{entry.definitions.map(([definition, pos, note], index) =>
              <li key={index}>{definition}<small>{pos}{note && ` · ${note}`}</small></li>
            )}</ol>
          </section>}
          {!entry?.definitions?.length && start === end && <section className={styles.detailLex}>
            <h3>Word details</h3>
            <dl className={styles.phraseWords}>
              {token.base && token.base !== token.surface && <div><dt>Dictionary form</dt><dd lang="ja">{token.base}</dd></div>}
              <div><dt>Part of speech</dt><dd>{token.pos}</dd></div>
            </dl>
          </section>}
        </>
      )}
    </section>
  );
}
