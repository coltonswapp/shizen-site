"use client";

import { useState } from "react";
import type { SceneCard } from "@/lib/scene-cards";
import { placeLabel, SceneCards } from "./scene-cards";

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
      {shown.length === 0 && <p className="scene-index-empty">More free scenes are coming soon. Check back for new conversations.</p>}
      {levels.map((level, index) => {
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
            <SceneCards cards={group} eager={index === 0} />
          </section>
        );
      })}
    </>
  );
}
