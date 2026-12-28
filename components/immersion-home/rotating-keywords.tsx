"use client";

import { useEffect, useRef } from "react";
import styles from "./immersion-home.module.css";

const keywords = [
  { word: "Japanese" },
  { word: "culture" },
  { word: "listening" },
  { word: "conversation" },
  { word: "日本語", lang: "ja" },
];

export function RotatingKeywords() {
  const highlight = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = highlight.current;
    if (!element) return;
    const words = element.querySelectorAll<HTMLElement>(`.${styles.heroKeyword}`);

    const measure = () => {
      const widths = Array.from(words, (word) => word.getBoundingClientRect().width);
      widths.forEach((width, index) => element.style.setProperty(`--keyword-width-${index}`, `${width}px`));
      element.setAttribute("data-measured", "");
    };

    const observer = new ResizeObserver(measure);
    words.forEach((word) => observer.observe(word));
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <span className={styles.heroKeywords} aria-hidden="true">
      <span className={styles.heroHighlight} ref={highlight}>
        {keywords.map(({ word, lang }) => (
          <span className={styles.heroKeyword} key={word} lang={lang}>{word}</span>
        ))}
        <span className={styles.heroKeywordSizer}>{keywords[0].word}</span>
      </span>
    </span>
  );
}
