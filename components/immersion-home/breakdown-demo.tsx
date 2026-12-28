"use client";

import { useState } from "react";
import { dict } from "@/content/demo/takoyaki-glosses";
import styles from "./immersion-home.module.css";

const tokens = [
  { word: "あ", punctuation: "、" },
  { word: "たこ焼き" },
  { word: "の" },
  { word: "匂い" },
  { word: "する", punctuation: "。" },
] as const;

type Word = (typeof tokens)[number]["word"];

export function BreakdownDemo() {
  const [word, setWord] = useState<Word>("する");
  const { gloss, note, reading, romaji, definitions } = dict[word];

  return (
    <>
      <div className={styles.breakdownSentence}>
        <p className={styles.breakdownLabel}>Takoyaki booth · N4</p>
        <div className={styles.breakdownTokens} role="group" aria-label="Choose a word to break down">
          {tokens.map((token) => (
            <span key={token.word} lang="ja">
              <button type="button" aria-pressed={word === token.word} onClick={() => setWord(token.word)}>
                {token.word}
              </button>
              {"punctuation" in token && token.punctuation}
            </span>
          ))}
        </div>
        <p className={styles.breakdownTranslation}>Oh, I smell takoyaki.</p>
      </div>

      <div className={styles.breakdownDetail} aria-live="polite" aria-atomic="true">
        <p className={styles.breakdownLabel}>In this sentence</p>
        <p className={styles.breakdownReading}>
          <strong lang="ja">{word}</strong>{" "}
          {reading !== word && <><span lang="ja">{reading}</span> · </>}{romaji}
        </p>
        <p className={styles.breakdownGloss}>{gloss}</p>
        <p className={styles.breakdownContext}>{note || definitions[0][2]}</p>
      </div>
    </>
  );
}
