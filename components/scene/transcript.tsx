import { memo } from "react";
import { MediaIcon } from "@/components/media-icon";
import type { PreparedLine, PreparedScene, RubyPart, Segment } from "@/lib/scenes";

// The transcript markup. Pure and memoized: playback, settings and selection
// change classes on these elements (or on the pane around them), never the text,
// so it renders once and is all in the server HTML.

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function Ruby({ parts }: { parts: RubyPart[] }) {
  return parts.map((part, i) =>
    part.rt ? (
      <ruby key={i}>
        {part.text}
        <rt>{part.rt}</rt>
      </ruby>
    ) : (
      <span key={i}>{part.text}</span>
    )
  );
}

// Word buttons are atomic for line breaking, so 。、！？ after a word could wrap
// onto a line of their own. Keep each word together with the punctuation after it.
const CLOSING = /^[、。，．！？!?」』）)…ー〜\s]+$/;

export function groupSegments(segments: Segment[]) {
  const groups: Segment[][] = [];
  for (const seg of segments) {
    const last = groups.at(-1);
    if (seg.kind === "text" && CLOSING.test(seg.text) && last) last.push(seg);
    else groups.push([seg]);
  }
  return groups;
}

function Line({ line, index, showDetails }: { line: PreparedLine; index: number; showDetails: boolean }) {
  return (
    <li className="line" data-line={index} data-speaker={line.speakerIndex % 4} id={`line-${line.id}`}>
      <button
        type="button"
        className="line-seek"
        data-seek={index}
        aria-label={`Play from line ${line.id}, ${formatTime(line.start)}`}
      >
        {formatTime(line.start)}
      </button>
      <div className="line-body">
        <p className="speaker">{line.speaker}</p>
        <p className="ja" lang="ja">
          {groupSegments(line.segments).map((group, i) => (
            <span key={i} className="seg-group">
              {group.map((seg, j) =>
                seg.kind === "text" ? (
                  <span key={j} className="punct">{seg.text}</span>
                ) : (
                  <button
                    key={j}
                    type="button"
                    className="tok"
                    data-line={index}
                    data-tok={seg.index}
                    aria-label={`${line.tokens[seg.index].surface}, ${line.tokens[seg.index].reading}: details`}
                  >
                    <Ruby parts={seg.parts} />
                  </button>
                )
              )}
            </span>
          ))}
        </p>
        <p className="romaji" lang="ja-Latn">{line.romaji}</p>
        <p className="en" lang="en">{line.en}</p>
      </div>
      {showDetails && (
        <button type="button" className="line-detail" data-detail={index} aria-label={`Break down line ${line.id}`}>
          <MediaIcon name="breakdown" size={18} />
        </button>
      )}
      <div className="line-actions" role="group" aria-label={`Line ${line.id}`}>
        <button type="button" data-action="replay" data-for={index}>Replay</button>
        <button type="button" data-action="loop" data-for={index}>Loop</button>
        <button type="button" data-action="english" data-for={index}>English</button>
      </div>
    </li>
  );
}

export const Transcript = memo(function Transcript({ scene, showDetails = false }: { scene: PreparedScene; showDetails?: boolean }) {
  return (
    <ol className="lines" aria-label="Transcript">
      {scene.lines.map((line, i) => (
        <Line key={line.id} line={line} index={i} showDetails={showDetails} />
      ))}
    </ol>
  );
});
