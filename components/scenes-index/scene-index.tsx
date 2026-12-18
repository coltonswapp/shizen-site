"use client";

import Link from "next/link";
import { useState } from "react";

export type SceneCard = {
  slug: string;
  title: string;
  place: string;
  level: string;
  situation: string;
  art: string;
  firstLine: string;
  lines: number;
  seconds: number;
};

function placeLabel(place: string) {
  return place.charAt(0).toUpperCase() + place.slice(1);
}

function duration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Cards arrive sorted by level. Every card is in the server HTML; the place filter only hides. */
export function SceneIndex({ cards }: { cards: SceneCard[] }) {
  const [place, setPlace] = useState<string | null>(null);
  const places = [...new Set(cards.map((c) => c.place))].sort();
  const levels = [...new Set(cards.map((c) => c.level))];
  const shown = place ? cards.filter((c) => c.place === place) : cards;

  return (
    <>
      {places.length > 1 && (
        <div className="place-filter" role="group" aria-label="Filter by place">
          <button type="button" aria-pressed={place === null} onClick={() => setPlace(null)}>
            All places
          </button>
          {places.map((p) => (
            <button key={p} type="button" aria-pressed={place === p} onClick={() => setPlace(p)}>
              {placeLabel(p)}
            </button>
          ))}
        </div>
      )}
      {levels.map((level) => {
        const group = shown.filter((c) => c.level === level);
        if (!group.length) return null;
        return (
          <section key={level} className="level-group" aria-labelledby={`level-${level}`}>
            <h2 id={`level-${level}`}>
              {level}
              <span>
                {group.length} {group.length === 1 ? "scene" : "scenes"}
              </span>
            </h2>
            <ul className="scene-cards">
              {group.map((card) => (
                <li key={card.slug}>
                  <Link className="scene-card" href={`/scenes/${card.slug}`}>
                    <img src={card.art} alt="" width="512" height="512" loading="lazy" />
                    <div className="scene-card-body">
                      <p className="scene-card-meta">
                        {placeLabel(card.place)} · {card.level} · {duration(card.seconds)}
                      </p>
                      <h3>{card.title}</h3>
                      <p className="scene-card-situation">{card.situation}</p>
                      <p className="scene-card-line" lang="ja">
                        {card.firstLine}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
