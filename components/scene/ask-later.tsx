"use client";

import { useEffect, useRef } from "react";
import { Cta } from "@/components/cta";

const COMPLETED_KEY = "shizen.completed.v1";
const SHOWN_KEY = "shizen.askLater.v1";
const THRESHOLD = 3;

/**
 * Records a finished scene (distinct slugs, so replays don't count) and says
 * whether the ask-later prompt should show now. It shows once, ever: the first
 * time three different scenes are done. Storage errors mean "don't show".
 */
export function recordCompletion(slug: string): boolean {
  try {
    const done: unknown = JSON.parse(localStorage.getItem(COMPLETED_KEY) ?? "[]");
    const slugs = new Set(Array.isArray(done) ? done.filter((s) => typeof s === "string") : []);
    slugs.add(slug);
    localStorage.setItem(COMPLETED_KEY, JSON.stringify([...slugs]));
    if (slugs.size < THRESHOLD || localStorage.getItem(SHOWN_KEY)) return false;
    localStorage.setItem(SHOWN_KEY, new Date().toISOString());
    return true;
  } catch {
    return false;
  }
}

export function AskLater({ onClose }: { onClose: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Announce it without yanking the page: focus moves only if nothing else has it.
    if (document.activeElement === document.body) headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <aside className="ask-later" role="dialog" aria-modal="false" aria-labelledby="ask-later-title">
      <h2 id="ask-later-title" ref={headingRef} tabIndex={-1}>
        That’s three scenes. There are 170+ more in the app.
      </h2>
      <ul>
        <li>Everyday conversations at full speed, N5 to N3</li>
        <li>Every word tappable, like here</li>
        <li>Save the words you look up and review them later</li>
      </ul>
      <Cta placement="ask_later" variant="block" />
      <button type="button" className="ask-later-close" onClick={onClose}>
        Not now
      </button>
    </aside>
  );
}
