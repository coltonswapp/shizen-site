"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Cta } from "@/components/cta";
import { SiteFooter } from "@/components/site-footer";
import { AskLater, recordCompletion } from "@/components/scene/ask-later";
import { Transcript, formatTime } from "@/components/scene/transcript";
import { WordDetails, type WordSelection } from "@/components/scene/word-details";
import LineDetail from "@/components/scene/line-detail";
import { animateBreakdown } from "@/components/scene/breakdown-transition";
import { track } from "@/lib/analytics";
import { grammarLabel, grammarPagePath } from "@/lib/grammar";
import type { PreparedScene, PreparedToken } from "@/lib/scenes";

export type OtherScene = { slug: string; title: string; level: string; place: string };

// ---- Settings (page-level, saved in localStorage) ----

type Furigana = "all" | "hover" | "off";
type English = "off" | "active" | "all";
type Settings = { furigana: Furigana; english: English; romaji: boolean; size: 1 | 2 | 3 };

const DEFAULT_SETTINGS: Settings = { furigana: "all", english: "all", romaji: false, size: 2 };
const SETTINGS_KEY = "shizen.reading.v1";
const FURIGANA: Furigana[] = ["all", "hover", "off"];
const ENGLISH: English[] = ["off", "active", "all"];
const SPEEDS = [0.5, 0.75, 1, 1.25];

// A tiny store over localStorage, read with useSyncExternalStore so the server
// renders the defaults and the browser switches to saved settings on hydration.
const settingsListeners = new Set<() => void>();

function readSettingsRaw() {
  try {
    return localStorage.getItem(SETTINGS_KEY) ?? "";
  } catch {
    return "";
  }
}

function subscribeSettings(listener: () => void) {
  settingsListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    settingsListeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function saveSettings(settings: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
  settingsListeners.forEach((listener) => listener());
}

function parseSettings(raw: string): Settings {
  try {
    const saved = JSON.parse(raw || "{}");
    return {
      furigana: FURIGANA.includes(saved.furigana) ? saved.furigana : DEFAULT_SETTINGS.furigana,
      english: ENGLISH.includes(saved.english) ? saved.english : DEFAULT_SETTINGS.english,
      romaji: saved.romaji === true,
      size: [1, 2, 3].includes(saved.size) ? saved.size : DEFAULT_SETTINGS.size,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const next = <T,>(list: T[], value: T) => list[(list.indexOf(value) + 1) % list.length];

// ---- Helpers ----

/** Index of the last start ≤ t, or -1 (binary search). */
function indexAt(starts: number[], t: number) {
  let lo = 0;
  let hi = starts.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (starts[mid] <= t) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

function isTextField(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  if (el.isContentEditable || el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
  if (el.tagName !== "INPUT") return false;
  const type = (el as HTMLInputElement).type;
  return !["range", "radio", "checkbox", "button", "submit"].includes(type);
}

const KEY_POS = new Set(["noun", "verb", "adjective", "adverb"]);
const wordKey = (t: PreparedToken) => t.base ?? t.surface;

/** Content words worth listing under the transcript, once each, in order of appearance. */
export function keyWords(scene: PreparedScene, max = 8) {
  const seen = new Set<string>();
  const words: PreparedToken[] = [];
  for (const line of scene.lines) {
    for (const token of line.tokens) {
      if (!KEY_POS.has(token.pos) || seen.has(wordKey(token))) continue;
      seen.add(wordKey(token));
      words.push(token);
    }
  }
  return words.slice(0, max);
}

// ---- Icons ----

const Icon = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{children}</svg>
);
const PlayIcon = () => <Icon><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></Icon>;
const PauseIcon = () => <Icon><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></Icon>;
const PrevIcon = () => <Icon><rect x="5" y="5" width="2.5" height="14" rx="1" /><path d="M19 6.2v11.6a1 1 0 0 1-1.55.83L9.6 13.2a1.4 1.4 0 0 1 0-2.4l7.85-5.43A1 1 0 0 1 19 6.2z" /></Icon>;
const NextIcon = () => <Icon><rect x="16.5" y="5" width="2.5" height="14" rx="1" /><path d="M5 6.2v11.6a1 1 0 0 0 1.55.83l7.85-5.43a1.4 1.4 0 0 0 0-2.4L6.55 5.37A1 1 0 0 0 5 6.2z" /></Icon>;
const RepeatIcon = () => <Icon><path d="M12 5a7 7 0 1 1-6.93 8h2.03A5 5 0 1 0 12 7v3L7.5 6 12 2v3z" /></Icon>;
const LoopIcon = () => <Icon><path d="M7 7h9.6l-1.8-1.8L16.2 4l4 4-4 4-1.4-1.2L16.6 9H7a2 2 0 0 0-2 2v1H3v-1a4 4 0 0 1 4-4zm10 10H7.4l1.8 1.8L7.8 20l-4-4 4-4 1.4 1.2L7.4 15H17a2 2 0 0 0 2-2v-1h2v1a4 4 0 0 1-4 4z" /></Icon>;
const AutoPauseIcon = () => <Icon><rect x="4" y="5" width="3" height="14" rx="1" /><rect x="9" y="5" width="3" height="14" rx="1" /><path d="M15 7h5v2h-5zm0 4h5v2h-5zm0 4h5v2h-5z" /></Icon>;

// ---- The page ----

export function ScenePage({ scene, others }: { scene: PreparedScene; others: OtherScene[] }) {
  const { slug, lines } = scene;
  const audioRef = useRef<HTMLAudioElement>(null);
  const paneRef = useRef<HTMLElement>(null);
  const shellRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLElement>(null);
  const shortcutsRef = useRef<HTMLDialogElement>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const detailPanel = useRef<HTMLElement>(null);
  const lineTrigger = useRef<HTMLButtonElement>(null);
  const detailOpen = useRef(false);
  const detailClosing = useRef(false);
  const restoreLineFocus = useRef(false);
  const detailTransition = useRef<Animation[]>([]);

  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [askLater, setAskLater] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [loopLine, setLoopLine] = useState(-1);
  const [autoPause, setAutoPause] = useState(false);
  const settingsRaw = useSyncExternalStore(subscribeSettings, readSettingsRaw, () => "");
  const settings = useMemo(() => parseSettings(settingsRaw), [settingsRaw]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selection, setSelection] = useState<WordSelection | null>(null);
  const [detailLine, setDetailLine] = useState<number | null>(null);
  const [detailPlayback, setDetailPlayback] = useState({ line: -1, token: -1 });
  const [follow, setFollowState] = useState(true);
  const [lookedUp, setLookedUp] = useState<PreparedToken[]>([]);
  const [endInView, setEndInView] = useState(false);

  const lineStarts = useMemo(() => lines.map((l) => l.start), [lines]);
  const tokenStarts = useMemo(() => lines.map((l) => l.tokens.map((t) => t.start)), [lines]);
  const words = useMemo(() => keyWords(scene), [scene]);

  // Playback state the animation-frame loop reads without re-rendering.
  const engine = useRef({
    active: -1,
    tok: -1,
    loopLine: -1,
    autoPause: false,
    pauseLine: -1,
    stopAt: null as number | null,
    follow: true,
    raf: 0,
    lastT: null as number | null,
    listened: 0,
    played: false,
    lineEls: [] as HTMLElement[],
    tokEls: [] as HTMLElement[][],
  });

  // ---- DOM: cache line and token elements once ----
  useEffect(() => {
    const pane = paneRef.current!;
    const lineEls = [...pane.querySelectorAll<HTMLElement>(".line")];
    engine.current.lineEls = lineEls;
    engine.current.tokEls = lineEls.map((el) => [...el.querySelectorAll<HTMLElement>(".tok")]);
  }, []);

  // ---- Scrolling ----
  const scrollToLine = useCallback((index: number) => {
    const el = engine.current.lineEls[index];
    const pane = paneRef.current;
    if (!el || !pane || detailOpen.current) return;
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    pane.scrollTo({ top: el.offsetTop - pane.clientHeight * 0.35, behavior });
  }, []);

  const setFollow = useCallback(
    (value: boolean) => {
      engine.current.follow = value;
      setFollowState(value);
      if (value && engine.current.active >= 0) scrollToLine(engine.current.active);
    },
    [scrollToLine]
  );

  // ---- Sync: active line and token ----
  const setActive = useCallback(
    (li: number, ti: number) => {
      const e = engine.current;
      const changed = li !== e.active || ti !== e.tok;
      if (li !== e.active) {
        if (e.active >= 0) e.tokEls[e.active]?.[e.tok]?.classList.remove("speaking");
        e.lineEls.forEach((el, i) => {
          el.classList.toggle("active", i === li);
          el.classList.toggle("past", li >= 0 && i < li);
        });
        e.active = li;
        e.tok = -1;
        if (e.follow && li >= 0) scrollToLine(li);
      }
      if (ti !== e.tok) {
        if (li >= 0) {
          e.tokEls[li]?.[e.tok]?.classList.remove("speaking");
          e.tokEls[li]?.[ti]?.classList.add("speaking");
        }
        e.tok = ti;
      }
      if (changed && detailOpen.current) setDetailPlayback({ line: li, token: ti });
    },
    [scrollToLine]
  );

  const tick = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const e = engine.current;
    let t = audio.currentTime;

    if (!audio.paused && e.lastT !== null) {
      const dt = t - e.lastT;
      if (dt > 0 && dt < 1) e.listened += dt;
    }
    e.lastT = audio.paused ? null : t;

    if (e.stopAt !== null) {
      // Keep the range until the next playback command. If it ends at the
      // end of the audio, onEnded still needs to know this was a line replay.
      if (!audio.paused && t >= e.stopAt) audio.pause();
    } else if (e.loopLine >= 0 && !audio.paused) {
      const line = lines[e.loopLine];
      if (t >= line.end - 0.05 || t < line.start - 0.25) {
        audio.currentTime = line.start;
        t = line.start;
      }
    } else if (e.autoPause && e.pauseLine >= 0 && !audio.paused && t >= lines[e.pauseLine].end - 0.04) {
      audio.pause();
      audio.currentTime = lines[e.pauseLine].end;
      t = audio.currentTime;
      e.pauseLine = -1;
    }

    const li = indexAt(lineStarts, t);
    const ti = li >= 0 ? indexAt(tokenStarts[li], t) : -1;
    setActive(li, ti >= 0 && t < lines[li].tokens[ti].end ? ti : -1);

    if (rangeRef.current) {
      rangeRef.current.value = String(t);
      rangeRef.current.style.setProperty("--progress", `${Math.min(100, t / scene.duration * 100)}%`);
    }
    if (timeRef.current) timeRef.current.textContent = formatTime(t);
  }, [lines, lineStarts, tokenStarts, setActive, scene.duration]);

  // ---- Word details ----
  const closeWord = useCallback((returnFocus = false) => {
    anchorRef.current?.classList.remove("selected");
    anchorRef.current?.removeAttribute("aria-expanded");
    if (returnFocus) anchorRef.current?.focus({ preventScroll: true });
    anchorRef.current = null;
    setSelection(null);
  }, []);

  const inspectWord = useCallback((li: number, ti: number) => {
    const token = lines[li].tokens[ti];
    setLookedUp((list) => (list.some((t) => wordKey(t) === wordKey(token)) ? list : [...list, token]));
    track("word_inspect", { slug, word: token.surface });
  }, [lines, slug]);

  const openWord = useCallback(
    (li: number, ti: number, el: HTMLElement) => {
      audioRef.current?.pause();
      engine.current.stopAt = null;
      anchorRef.current?.classList.remove("selected");
      anchorRef.current?.removeAttribute("aria-expanded");
      el.classList.add("selected");
      el.setAttribute("aria-expanded", "true");
      anchorRef.current = el;
      setSelection({ line: li, tok: ti });
      inspectWord(li, ti);
    },
    [inspectWord]
  );

  // ---- Sentence breakdown ----
  const outgoingScreen = () => window.matchMedia("(min-width: 800px)").matches
    ? [paneRef.current!]
    : [contentRef.current!];

  useLayoutEffect(() => {
    if (detailLine === null) {
      if (restoreLineFocus.current) {
        restoreLineFocus.current = false;
        lineTrigger.current?.focus({ preventScroll: true });
      }
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    detailTransition.current = animateBreakdown(detailPanel.current!, outgoingScreen(), true);
    return () => {
      detailTransition.current.forEach(animation => animation.cancel());
      detailTransition.current = [];
    };
  }, [detailLine]);

  function openLine(index: number, trigger: HTMLButtonElement) {
    audioRef.current?.pause();
    setPlaying(false);
    engine.current.stopAt = null;
    closeWord();
    setSettingsOpen(false);
    lineTrigger.current = trigger;
    detailOpen.current = true;
    setDetailPlayback({ line: engine.current.active, token: engine.current.tok });
    setDetailLine(index);
  }

  function closeLine() {
    if (detailClosing.current) return;
    audioRef.current?.pause();
    engine.current.stopAt = null;
    function finish() {
      detailOpen.current = false;
      detailClosing.current = false;
      restoreLineFocus.current = true;
      setDetailLine(null);
    }
    const panel = detailPanel.current;
    if (!panel || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    detailClosing.current = true;
    detailTransition.current = animateBreakdown(panel, outgoingScreen(), false, detailTransition.current);
    detailTransition.current[0].finished.then(finish, () => {});
  }

  // ---- Commands ----
  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (selection) closeWord();
    engine.current.stopAt = null;
    if (audio.ended || audio.currentTime >= scene.duration - 0.05) audio.currentTime = 0;
    engine.current.pauseLine = engine.current.autoPause ? indexAt(lineStarts, audio.currentTime + 0.01) : -1;
    audio.play().catch(() => {});
  }, [selection, closeWord, scene.duration, lineStarts]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) play();
    else audio.pause();
  }, [play]);

  const seekTo = useCallback(
    (time: number, autoplay = true) => {
      const audio = audioRef.current;
      if (!audio) return;
      engine.current.stopAt = null;
      audio.currentTime = Math.max(0, Math.min(time, scene.duration));
      setFollow(true);
      tick();
      if (autoplay) play();
    },
    [scene.duration, setFollow, tick, play]
  );

  const prevLine = useCallback(() => {
    const cur = Math.max(0, engine.current.active);
    const into = (audioRef.current?.currentTime ?? 0) - lines[cur].start;
    seekTo(lines[into > 1 ? cur : Math.max(0, cur - 1)].start);
  }, [lines, seekTo]);

  const repeatLine = useCallback(
    (index = Math.max(0, engine.current.active)) => {
      track("line_replay", { slug, line: lines[index].id });
      seekTo(lines[index].start);
    },
    [lines, seekTo, slug]
  );

  const nextLine = useCallback(() => {
    seekTo(lines[Math.min(lines.length - 1, engine.current.active + 1)].start);
  }, [lines, seekTo]);

  const toggleLoop = useCallback(
    (index?: number) => {
      setLoopLine((was) => {
        const target = index ?? Math.max(0, engine.current.active);
        return was === target || (index === undefined && was >= 0) ? -1 : target;
      });
      if (index !== undefined) seekTo(lines[index].start);
    },
    [lines, seekTo]
  );

  const changeSpeed = useCallback((step: number) => {
    setSpeed((s) => SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, SPEEDS.indexOf(s) + step))]);
  }, []);

  const playRange = useCallback((start: number, end: number) => {
    const audio = audioRef.current!;
    engine.current.stopAt = end;
    engine.current.pauseLine = -1;
    audio.currentTime = start;
    tick();
    audio.play().catch(() => {});
  }, [tick]);

  const playWord = useCallback(() => {
    if (!selection) return;
    const token = lines[selection.line].tokens[selection.tok];
    playRange(token.start, token.end);
  }, [selection, lines, playRange]);

  const toggleLineEnglish = (index: number) => {
    const el = engine.current.lineEls[index];
    const on = el.classList.toggle("show-en");
    el.querySelector('[data-action="english"]')?.setAttribute("aria-pressed", String(on));
  };

  const openShortcuts = () => shortcutsRef.current?.showModal();

  // ---- Effects: engine refs and DOM state that mirror React state ----
  useEffect(() => {
    engine.current.loopLine = loopLine;
    engine.current.lineEls.forEach((el, i) =>
      el.querySelector('[data-action="loop"]')?.setAttribute("aria-pressed", String(i === loopLine))
    );
  }, [loopLine]);

  useEffect(() => {
    engine.current.autoPause = autoPause;
    if (!autoPause) engine.current.pauseLine = -1;
  }, [autoPause]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = speed;
    audio.preservesPitch = true;
  }, [speed]);

  const updateSettings = (patch: Partial<Settings>) => saveSettings({ ...settings, ...patch });

  // ---- Audio events and the animation-frame loop ----
  useEffect(() => {
    const audio = audioRef.current!;
    const e = engine.current;
    const frame = () => {
      tick();
      e.raf = requestAnimationFrame(frame);
    };
    const onPlay = () => {
      setPlaying(true);
      setStarted(true);
      setEnded(false);
      e.lastT = audio.currentTime;
      cancelAnimationFrame(e.raf);
      e.raf = requestAnimationFrame(frame);
      if (!e.played) {
        e.played = true;
        track("scene_play", { slug });
      }
    };
    const onPause = () => {
      setPlaying(false);
      cancelAnimationFrame(e.raf);
      tick();
    };
    const onEnded = () => {
      const boundedPlayback = e.stopAt !== null || detailOpen.current || anchorRef.current !== null;
      onPause();
      if (boundedPlayback) return;
      setEnded(true);
      track("scene_complete", { slug, seconds: Math.round(e.listened) });
      if (recordCompletion(slug)) setAskLater(true);
      if (e.follow) endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    const onSeeked = () => {
      if (audio.paused) tick();
    };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("seeked", onSeeked);
    return () => {
      cancelAnimationFrame(e.raf);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("seeked", onSeeked);
    };
  }, [tick, slug]);

  // ---- scene_view, once per page ----
  useEffect(() => {
    let source = "direct";
    try {
      if (document.referrer) {
        const ref = new URL(document.referrer);
        source = ref.origin === location.origin ? ref.pathname : "external";
      }
    } catch {}
    track("scene_view", { slug, level: scene.level, source });
  }, [slug, scene.level]);

  // ---- Manual scroll wins: wheel, touch or keys stop auto-scroll ----
  useEffect(() => {
    const stop = (event: Event) => {
      if (!engine.current.follow) return;
      const target = event.target as Node;
      if (!paneRef.current?.contains(target)) return;
      if (detailsRef.current?.contains(target)) return;
      setFollow(false);
    };
    const keys = (event: KeyboardEvent) => {
      if (!detailOpen.current && ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key) && !isTextField(event.target)) {
        if (engine.current.follow) setFollow(false);
      }
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", keys);
    };
  }, [setFollow]);

  // ---- Keyboard shortcuts ----
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTextField(event.target)) return;
      if (shortcutsRef.current?.open) {
        if (event.key === "?") shortcutsRef.current.close();
        return;
      }
      // Other dialogs (the waitlist) keep their own keys.
      if ((event.target as HTMLElement).closest?.("dialog")) return;
      // Inside the ask-later card, only Esc is ours; Space and Enter press its buttons.
      if ((event.target as HTMLElement).closest?.(".ask-later") && event.key !== "Escape") return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (detailOpen.current) {
        if (key === "Escape") {
          event.preventDefault();
          closeLine();
        }
        return;
      }
      if (key === " " && (event.target as HTMLElement).closest?.("button, a, input, summary")) return;
      const actions: Record<string, () => void> = {
        " ": togglePlay,
        a: prevLine,
        s: () => repeatLine(),
        d: nextLine,
        r: () => toggleLoop(),
        p: () => setAutoPause((v) => !v),
        f: () => updateSettings({ furigana: next(FURIGANA, settings.furigana) }),
        t: () => updateSettings({ english: next(ENGLISH, settings.english) }),
        "[": () => changeSpeed(-1),
        "]": () => changeSpeed(1),
        "?": openShortcuts,
        Escape: () => {
          if (askLater) setAskLater(false);
          else if (selection) closeWord(true);
          else setSettingsOpen(false);
        },
      };
      const action = actions[key];
      if (!action) return;
      event.preventDefault();
      action();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  // ---- Close word details on a click outside ----
  useEffect(() => {
    if (!selection) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      if (detailsRef.current?.contains(target) || target.closest(".tok")) return;
      closeWord();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [selection, closeWord]);

  // ---- Popover position: anchored to the word inside the player ----
  useLayoutEffect(() => {
    if (!selection) return;
    const container = shellRef.current!;
    const pane = paneRef.current!;
    const panel = detailsRef.current!;
    const anchor = anchorRef.current!;
    const place = () => {
      const bounds = container.getBoundingClientRect();
      const visible = pane.getBoundingClientRect();
      const rect = anchor.getBoundingClientRect();
      if (rect.bottom <= visible.top || rect.top >= visible.bottom) {
        panel.style.visibility = "hidden";
        return;
      }
      const padding = 14;
      const gap = 10;
      const center = rect.left + rect.width / 2 - bounds.left;
      const x = Math.max(padding, Math.min(center - panel.offsetWidth / 2, bounds.width - panel.offsetWidth - padding));
      const above = rect.bottom + gap + panel.offsetHeight > bounds.bottom - padding
        && rect.top - gap - panel.offsetHeight >= bounds.top + padding;
      const y = above ? rect.top - bounds.top - panel.offsetHeight - gap : rect.bottom - bounds.top + gap;
      panel.style.left = `${x}px`;
      panel.style.top = `${Math.max(padding, Math.min(y, bounds.height - panel.offsetHeight - padding))}px`;
      panel.style.setProperty("--arrow-x", `${Math.max(14, Math.min(center - x, panel.offsetWidth - 14))}px`);
      panel.dataset.side = above ? "above" : "below";
      panel.style.visibility = "visible";
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(container);
    resize.observe(panel);
    pane.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    panel.focus({ preventScroll: true });
    return () => {
      resize.disconnect();
      pane.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [selection]);

  // ---- End card in view hides the sticky bar (one prompt at a time) ----
  useEffect(() => {
    const el = endRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setEndInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ---- Transcript: clicks, and long-press for line actions on touch ----
  const longPress = useRef({ timer: 0, fired: false, x: 0, y: 0 });

  const onTranscriptClick = (event: React.MouseEvent) => {
    if (longPress.current.fired) {
      longPress.current.fired = false;
      event.preventDefault();
      return;
    }
    const target = event.target as HTMLElement;
    const tok = target.closest<HTMLElement>(".tok");
    if (tok) {
      openWord(Number(tok.dataset.line), Number(tok.dataset.tok), tok);
      return;
    }
    const seek = target.closest<HTMLElement>("[data-seek]");
    if (seek) {
      seekTo(lines[Number(seek.dataset.seek)].start);
      return;
    }
    const action = target.closest<HTMLElement>("[data-action]");
    if (action) {
      const index = Number(action.dataset.for);
      if (action.dataset.action === "replay") {
        setFollow(true);
        track("line_replay", { slug, line: lines[index].id });
        playRange(lines[index].start, lines[index].end);
      }
      if (action.dataset.action === "loop") toggleLoop(index);
      if (action.dataset.action === "english") toggleLineEnglish(index);
      return;
    }
    const row = target.closest<HTMLElement>(".line");
    const trigger = row?.querySelector<HTMLButtonElement>(".line-detail");
    if (row && trigger) openLine(Number(row.dataset.line), trigger);
  };

  const onTranscriptPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType !== "touch") return;
    const line = (event.target as HTMLElement).closest<HTMLElement>(".line");
    clearTimeout(longPress.current.timer);
    longPress.current.fired = false;
    longPress.current.x = event.clientX;
    longPress.current.y = event.clientY;
    engine.current.lineEls.forEach((el) => el !== line && el.classList.remove("actions-open"));
    if (!line) return;
    longPress.current.timer = window.setTimeout(() => {
      line.classList.add("actions-open");
      longPress.current.fired = true;
    }, 500);
  };
  const cancelLongPress = () => clearTimeout(longPress.current.timer);
  const onTranscriptPointerMove = (event: React.PointerEvent) => {
    if (Math.hypot(event.clientX - longPress.current.x, event.clientY - longPress.current.y) > 10) cancelLongPress();
  };

  // ---- Render ----
  const shellClass = [
    "scene-shell",
    `furigana-${settings.furigana}`,
    `english-${settings.english}`,
    settings.romaji && "romaji-on",
    `size-${settings.size}`,
    started && "started",
    selection && "has-details",
    endInView && "end-in-view",
    askLater && "ask-later-open",
  ]
    .filter(Boolean)
    .join(" ");

  const details = selection && (
    <WordDetails
      key={`${selection.line}-${selection.tok}`}
      ref={detailsRef}
      scene={scene}
      selection={selection}
      onClose={() => closeWord(true)}
      onPlayWord={playWord}
      onPlayLine={(index) => seekTo(lines[index].start)}
    />
  );

  return (
    <main className="scene-experience">
      <div className="scene-backdrop" style={{ backgroundImage: `url("${scene.art}")` }} aria-hidden="true" />
      <nav className="scene-top" aria-label="Breadcrumb">
        <Link className="mark" href="/">Shizen</Link>
        <Link className="back" href="/scenes">Free scenes</Link>
      </nav>
      <article className={shellClass} ref={shellRef} aria-label="Japanese listening scene">
        <div className="scene-content" ref={contentRef} inert={detailLine !== null}>
          <Link className="scene-close" href="/scenes" aria-label="Back to all scenes">×</Link>
          <header className="scene-info">
            <img className="scene-art" src={scene.art} width="512" height="512" alt="" fetchPriority="high" />
            <div className="scene-meta">
              <nav className="scene-breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Shizen</Link><span aria-hidden="true"> / </span><Link href="/scenes">Free scenes</Link>
              </nav>
              <p className="scene-tags"><span>{scene.level}</span><span aria-hidden="true"> · </span><span>{scene.place}</span></p>
              <h1 className="scene-title">{scene.title}</h1>
              <p className="situation">{scene.situation}</p>
            </div>
          </header>

          <footer className="scene-playback" aria-label="Playback controls">
            <audio ref={audioRef} src={scene.audio} preload="none" onLoadedMetadata={tick} />
            <div className="progress">
              <span className="time" ref={timeRef}>0:00</span>
              <input
                ref={rangeRef}
                type="range"
                min={0}
                max={scene.duration}
                step={0.01}
                defaultValue={0}
                aria-label="Position in the scene"
                onInput={(e) => seekTo(Number(e.currentTarget.value), false)}
              />
              <span className="time">{formatTime(scene.duration)}</span>
            </div>
            <div className="play-row">
              <button type="button" className="ctl circle-ctl" onClick={() => setSpeed(next(SPEEDS, speed))} aria-label={`Speed ${speed}×, change with [ and ]`} title="Speed ([ and ])">{speed}×</button>
              <button type="button" className="ctl" onClick={prevLine} aria-label="Previous line (A)" title="Previous line (A)"><PrevIcon /></button>
              <button type="button" className="play-btn" onClick={togglePlay} aria-label={playing ? "Pause (Space)" : "Play (Space)"}>
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>
              <button type="button" className="ctl" onClick={nextLine} aria-label="Next line (D)" title="Next line (D)"><NextIcon /></button>
              <button type="button" className="ctl circle-ctl" onClick={() => updateSettings({ english: settings.english === "off" ? "all" : "off" })} aria-pressed={settings.english !== "off"} aria-label="English translations">EN</button>
            </div>
            <div className="controls" role="toolbar" aria-label="More playback and reading controls">
              <button type="button" className="ctl" onClick={() => repeatLine()} aria-label="Repeat line (S)" title="Repeat line (S)"><RepeatIcon /></button>
              <button type="button" className="ctl" onClick={() => toggleLoop()} aria-pressed={loopLine >= 0} aria-label="Loop line (R)" title="Loop line (R)"><LoopIcon /></button>
              <button type="button" className="ctl" onClick={() => setAutoPause((v) => !v)} aria-pressed={autoPause} aria-label="Pause after each line (P)" title="Pause after each line (P)"><AutoPauseIcon /></button>
              <button type="button" className="ctl" onClick={() => setSettingsOpen((v) => !v)} aria-expanded={settingsOpen} aria-controls="reading-settings" aria-label="Reading settings" title="Reading settings">Aa</button>
              <button type="button" className="ctl" onClick={openShortcuts} aria-label="Keyboard shortcuts (?)" title="Keyboard shortcuts (?)">?</button>
            </div>

            {settingsOpen && (
              <form id="reading-settings" className="settings" onSubmit={(e) => e.preventDefault()}>
                <Choice legend="Furigana" name="furigana" value={settings.furigana}
                  options={[["all", "All"], ["hover", "Hover only"], ["off", "Off"]]}
                  onChange={(v) => updateSettings({ furigana: v as Furigana })} />
                <Choice legend="English" name="english" value={settings.english}
                  options={[["off", "Off"], ["active", "Active line"], ["all", "Every line"]]}
                  onChange={(v) => updateSettings({ english: v as English })} />
                <Choice legend="Romaji" name="romaji" value={settings.romaji ? "on" : "off"}
                  options={[["off", "Off"], ["on", "On"]]}
                  onChange={(v) => updateSettings({ romaji: v === "on" })} />
                <Choice legend="Text size" name="size" value={String(settings.size)}
                  options={[["1", "Small"], ["2", "Medium"], ["3", "Large"]]}
                  onChange={(v) => updateSettings({ size: Number(v) as 1 | 2 | 3 })} />
              </form>
            )}

            <Cta placement="player_line" variant="line" className="desktop-cta">170+ more conversations in the app.</Cta>
            {!askLater && !endInView && <Cta placement="sticky_bar" variant="line" className="mobile-cta">170+ more scenes in the app.</Cta>}
          </footer>

          <div className="transcript-frame">
            <section
              className="transcript-pane"
              aria-label="Transcript and notes"
              ref={paneRef}
              onClick={onTranscriptClick}
              onPointerDown={onTranscriptPointerDown}
              onPointerUp={cancelLongPress}
              onPointerCancel={cancelLongPress}
              onPointerMove={onTranscriptPointerMove}
            >
              <div className="transcript-inner">
                <p className="mobile-situation">{scene.situation}</p>
                <Transcript scene={scene} showDetails />

                {scene.grammar.length > 0 && (
                  <section className="below" aria-labelledby="grammar-title">
                    <h2 id="grammar-title">Grammar in this scene</h2>
                    <table className="grammar-table" aria-labelledby="grammar-title">
                      <thead><tr><th scope="col">Pattern</th><th scope="col">Meaning</th></tr></thead>
                      <tbody>
                        {scene.grammar.map((id) => {
                          const g = grammarLabel(id);
                          return <tr key={id}><th scope="row" lang="ja">{g.lessonSlug ? <Link href={grammarPagePath(g.lessonSlug)}>{g.pattern}</Link> : g.pattern}</th><td>{g.meaning}</td></tr>;
                        })}
                      </tbody>
                    </table>
                  </section>
                )}

                <section className="below" aria-labelledby="words-title">
                  <h2 id="words-title">Key words</h2>
                  <dl className="key-words">
                    {words.map((w) => (
                      <div key={wordKey(w)}>
                        <dt lang="ja">
                          {wordKey(w)} <span className="kw-reading">{w.reading}</span>
                        </dt>
                        <dd>{w.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                {scene.culturalNote && (
                  <section className="below cultural-note" aria-labelledby="culture-title">
                    <h2 id="culture-title">Cultural note</h2>
                    <p>{scene.culturalNote}</p>
                  </section>
                )}

                <section className={"below end-card" + (ended ? " done" : "")} aria-labelledby="end-title" ref={endRef}>
                  <h2 id="end-title">That’s the scene.</h2>
                  {lookedUp.length > 0 && (
                    <>
                      <h3>Words you looked up</h3>
                      <ul className="looked-up">
                        {lookedUp.map((t) => (
                          <li key={wordKey(t)} lang="ja">
                            {wordKey(t)} <span className="kw-reading">{t.meaning}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  {others.length > 0 && (
                    <>
                      <h3>Try another free scene</h3>
                      <ul className="other-scenes">
                        {others.map((o) => (
                          <li key={o.slug}>
                            <Link href={`/scenes/${o.slug}`}>{o.title}</Link> <span className="badge">{o.level}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  {/* The ask-later card stands in for this while it's open: one prompt at a time. */}
                  {!askLater && (
                    <>
                      <h3>The full library is in the app</h3>
                      <Cta placement="scene_end" variant="block" />
                    </>
                  )}
                </section>
                <SiteFooter />
              </div>

              {started && !follow && (
                <button type="button" className="back-pill" onClick={() => setFollow(true)}>
                  Back to current line
                </button>
              )}
            </section>
          </div>
        </div>
        {details}
        {detailLine !== null && (
          <LineDetail key={detailLine} line={lines[detailLine]} sceneLines={lines}
            useDemoGlosses={slug === "takoyaki-booth" || slug === "festival-day-takoyaki-booth"}
            panelRef={detailPanel} onClose={closeLine}
            playing={playing && detailPlayback.line === detailLine}
            spokenToken={playing && detailPlayback.line === detailLine ? detailPlayback.token : -1}
            onInspect={index => inspectWord(detailLine, index)}
            onPlaySelection={(start, end) => playRange(lines[detailLine].tokens[start].start, lines[detailLine].tokens[end].end)}
            onReplay={() => {
              if (playing && detailPlayback.line === detailLine) {
                audioRef.current?.pause();
                engine.current.stopAt = null;
              } else {
                track("line_replay", { slug, line: lines[detailLine].id });
                playRange(lines[detailLine].start, lines[detailLine].end);
              }
            }} />
        )}
        {askLater && detailLine === null && <AskLater onClose={() => setAskLater(false)} />}
      </article>

      <dialog ref={shortcutsRef} className="shortcuts" aria-labelledby="shortcuts-title">
        <h2 id="shortcuts-title">Keyboard shortcuts</h2>
        <dl>
          {[
            ["Space", "Play or pause"],
            ["A", "Previous line"],
            ["S", "Repeat current line"],
            ["D", "Next line"],
            ["R", "Loop current line on or off"],
            ["P", "Pause after each line on or off"],
            ["F", "Cycle furigana"],
            ["T", "Cycle English"],
            ["[ ]", "Slower, faster"],
            ["Esc", "Close word details"],
            ["?", "Show this list"],
          ].map(([key, label]) => (
            <div key={key} style={{ display: "contents" }}>
              <dt><kbd>{key}</kbd></dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
        <form method="dialog">
          <button type="submit" className="ctl">Close</button>
        </form>
      </dialog>
    </main>
  );
}

function Choice({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="seg">
        {options.map(([v, label]) => (
          <label key={v}>
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
