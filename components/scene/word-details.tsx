"use client";

import { forwardRef, useState } from "react";
import { Cta } from "@/components/cta";
import { MediaIcon } from "@/components/media-icon";
import type { PreparedScene } from "@/lib/scenes";

export type WordSelection = { line: number; tok: number };

/** Lines (other than the one the word came from) that use the same word. */
function otherUses(scene: PreparedScene, sel: WordSelection) {
  const token = scene.lines[sel.line].tokens[sel.tok];
  const key = token.base ?? token.surface;
  return scene.lines
    .map((line, index) => ({ line, index }))
    .filter(({ line, index }) => index !== sel.line && line.tokens.some((t) => (t.base ?? t.surface) === key));
}

// Compact dictionary for the selected transcript token.
export const WordDetails = forwardRef<
  HTMLDivElement,
  {
    scene: PreparedScene;
    selection: WordSelection;
    onClose: () => void;
    onPlayWord: () => void;
    onPlayLine: (line: number) => void;
  }
>(function WordDetails({ scene, selection, onClose, onPlayWord, onPlayLine }, ref) {
  const [saveOpen, setSaveOpen] = useState(false);
  const token = scene.lines[selection.line].tokens[selection.tok];
  const uses = otherUses(scene, selection);

  return (
    <div
      ref={ref}
      className="word-details"
      role="dialog"
      aria-modal="false"
      aria-labelledby="wd-word"
      tabIndex={-1}
    >
      <div className="wd-content">
        <div className="wd-head">
          <div>
            <p id="wd-word" className="wd-word" lang="ja">{token.surface}</p>
            <p className="wd-reading" lang="ja">{token.reading} · {token.romaji}</p>
          </div>
          <button type="button" className="wd-close" onClick={onClose} aria-label="Close word details"><MediaIcon name="close" size={16} /></button>
        </div>

        <p className="wd-meaning">{token.meaning}</p>
        <dl className="wd-facts">
          {token.base && token.base !== token.surface && (
            <>
              <dt>Dictionary form</dt>
              <dd lang="ja">{token.base}</dd>
            </>
          )}
          <dt>Part of speech</dt>
          <dd>{token.pos}</dd>
        </dl>

        <div className="wd-actions">
          <button type="button" className="ctl" onClick={onPlayWord}>Play word</button>
          <button type="button" className="ctl" onClick={() => setSaveOpen(true)} aria-expanded={saveOpen}>
            Save word
          </button>
        </div>

        {saveOpen && (
          <div className="wd-save-note">
            <p>Saved words and review live in the app.</p>
            <Cta placement="word_save" variant="block" />
          </div>
        )}

        {uses.length > 0 && (
          <details className="wd-others">
            <summary>Also in this scene</summary>
            <ul>
              {uses.map(({ line, index }) => (
                <li key={line.id}>
                  <button type="button" onClick={() => onPlayLine(index)} lang="ja">
                    {line.ja}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
});
