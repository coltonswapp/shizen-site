import Link from "next/link";
import { ViewTransition } from "react";
import { MediaIcon } from "@/components/media-icon";
import type { SceneCard } from "@/lib/scene-cards";
import styles from "./scene-cards.module.css";

export function placeLabel(place: string) {
  return place.charAt(0).toUpperCase() + place.slice(1).replace(/[-_]/g, " ");
}

export function duration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function SceneCards({ cards, eager = false }: { cards: SceneCard[]; eager?: boolean }) {
  return (
    <ul className={`scene-cards ${styles.cards}`}>
      {cards.map((card, index) => (
        <li key={card.slug}>
          <ViewTransition name={`scene-${card.slug}`} share="scene-zoom" default="none">
            <Link className={`scene-card ${styles.card}`} href={`/scenes/${card.slug}`}>
              <div className={styles.cover}>
                <img src={card.art} alt="" width="512" height="512" loading={eager && index < 3 ? "eager" : "lazy"} />
                <span className={styles.level}>{card.level}</span>
                <span className={styles.play} aria-hidden="true">
                  <MediaIcon name="play" />
                </span>
              </div>
              <div className={styles.body}>
                <p className={styles.place}>{placeLabel(card.place)}</p>
                <h3>{card.title}</h3>
                <p className={styles.overview}>{card.situation}</p>
                <p className={styles.sample} lang="ja">{card.firstLine}</p>
                <div className={styles.meta}>
                  <span>{duration(card.seconds)} · {card.lines} {card.lines === 1 ? "line" : "lines"}</span>
                  <span className={styles.open}>Listen <span aria-hidden="true">→</span></span>
                </div>
              </div>
            </Link>
          </ViewTransition>
        </li>
      ))}
    </ul>
  );
}
