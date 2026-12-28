// Native SF Symbols rendered at medium weight with a transparent alpha channel.
const symbols = {
  play: "play.fill",
  pause: "pause.fill",
  stop: "stop.fill",
  previous: "backward.end.fill",
  next: "forward.end.fill",
  replay: "arrow.counterclockwise",
  loop: "repeat.1",
  autoPause: "pause.rectangle",
  back: "chevron.left",
  close: "xmark",
  breakdown: "chevron.right",
  collapse: "chevron.up",
  more: "ellipsis",
  reading: "textformat.size",
  enlarge: "plus.magnifyingglass",
  speak: "speaker.wave.2.fill",
  save: "bookmark",
  shortcuts: "keyboard",
} as const;

export function MediaIcon({ name, size = 24, className }: {
  name: keyof typeof symbols;
  size?: number;
  className?: string;
}) {
  const mask = `url(/assets/icons/sf-symbols/${symbols[name]}.png) center / contain no-repeat`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1 1"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{ mask, WebkitMask: mask }}
    >
      <rect width="1" height="1" fill="currentColor" />
    </svg>
  );
}
