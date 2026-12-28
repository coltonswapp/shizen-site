"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { MediaIcon } from "@/components/media-icon";
import { Transcript, formatTime } from "@/components/scene/transcript";
import type { PreparedScene, PreparedToken } from "@/lib/scenes";
import LineDetail from "@/components/scene/line-detail";
import { animateBreakdown } from "@/components/scene/breakdown-transition";
import styles from "./preview.module.css";

const concepts = ["Pocket", "Cinema", "Studio", "Chat"];
const speeds = [1, 1.25, 0.5, 0.75];

function subscribeHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

export default function Preview({ scene }: { scene: PreparedScene }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLElement>(null);
  const dictionary = useRef<HTMLElement>(null);
  const selectedToken = useRef<HTMLButtonElement>(null);
  const lineTrigger = useRef<HTMLButtonElement>(null);
  const detailPanel = useRef<HTMLElement>(null);
  const detailTransition = useRef<Animation[]>([]);
  const detailOpen = useRef(false);
  const detailClosing = useRef(false);
  const restoreLineFocus = useRef(false);
  const stopAt = useRef<number | null>(null);
  const hash = useSyncExternalStore(subscribeHash, () => location.hash.slice(1), () => "");
  const concept = concepts.includes(hash) ? hash : concepts[0];
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [english, setEnglish] = useState(true);
  const [word, setWord] = useState<PreparedToken>();
  const [detailLine, setDetailLine] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const { lines, duration } = scene;
  const active = Math.max(0, lines.findLastIndex(line => line.start <= time));
  const activeToken = lines[active].tokens.findLastIndex(token => token.start <= time && time < token.end);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const list = pane.current!;
    const rows = list.querySelectorAll<HTMLElement>(".line");
    rows.forEach((row, index) => row.classList.toggle("current", index === active));
    if (detailOpen.current) return;
    const row = rows[active];
    list.scrollTo({
      top: row.offsetTop - (list.clientHeight - row.offsetHeight) * 0.32,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [active, concept, english]);

  useLayoutEffect(() => {
    if (detailLine === null && restoreLineFocus.current) {
      restoreLineFocus.current = false;
      lineTrigger.current?.focus({ preventScroll: true });
    }
    if (detailLine === null || concept !== "Studio" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const panel = detailPanel.current!;
    const outgoing = matchMedia("(min-width: 800px)").matches
      ? [pane.current!]
      : [...player.current!.querySelectorAll<HTMLElement>("header, footer, ."+styles.pane+", ."+styles.close)];
    detailTransition.current = animateBreakdown(panel, outgoing, true);
    return () => {
      detailTransition.current.forEach(animation => animation.cancel());
      detailTransition.current = [];
    };
  }, [detailLine, concept]);

  useEffect(() => {
    const transcript = pane.current!;
    const previous = transcript.querySelector(".tok.speaking");
    const current = transcript.querySelector(`.tok[data-line="${active}"][data-tok="${activeToken}"]`);
    if (previous !== current) {
      previous?.classList.remove("speaking");
      current?.classList.add("speaking");
    }
  }, [active, activeToken]);

  useEffect(() => {
    if (!playing) return;
    let frame: number;
    function update() {
      const current = audio.current!;
      setTime(current.currentTime);
      if (stopAt.current !== null && current.currentTime >= stopAt.current) {
        stopAt.current = null;
        current.pause();
      }
      frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useLayoutEffect(() => {
    if (!word) return;
    const anchor = selectedToken.current!;
    const card = dictionary.current!;
    const container = player.current!;
    const transcript = pane.current!;
    const gap = 10;
    const padding = 14;

    function positionCard() {
      const bounds = container.getBoundingClientRect();
      const visible = transcript.getBoundingClientRect();
      const token = anchor.getBoundingClientRect();

      // The transcript can scroll independently of the dictionary.
      if (!token.height || token.bottom <= visible.top || token.top >= visible.bottom) {
        card.style.visibility = "hidden";
        return;
      }

      const center = token.left + token.width / 2 - bounds.left;
      const left = Math.max(padding, Math.min(center - card.offsetWidth / 2, bounds.width - card.offsetWidth - padding));
      const above = token.bottom + gap + card.offsetHeight > bounds.bottom - padding
        && token.top - gap - card.offsetHeight >= bounds.top + padding;
      const top = above
        ? token.top - bounds.top - card.offsetHeight - gap
        : token.bottom - bounds.top + gap;

      card.style.left = `${left}px`;
      card.style.top = `${Math.max(padding, Math.min(top, bounds.height - card.offsetHeight - padding))}px`;
      card.style.setProperty("--arrow-x", `${Math.max(14, Math.min(center - left, card.offsetWidth - 14))}px`);
      card.dataset.side = above ? "above" : "below";
      card.style.visibility = "visible";
    }

    anchor.classList.add("selected");
    anchor.setAttribute("aria-expanded", "true");
    positionCard();
    const resize = new ResizeObserver(positionCard);
    resize.observe(container);
    resize.observe(card);
    transcript.addEventListener("scroll", positionCard, { passive: true });
    window.addEventListener("resize", positionCard);

    return () => {
      anchor.classList.remove("selected");
      anchor.removeAttribute("aria-expanded");
      resize.disconnect();
      transcript.removeEventListener("scroll", positionCard);
      window.removeEventListener("resize", positionCard);
    };
  }, [word, concept, english]);

  function closeWord(returnFocus = false) {
    if (returnFocus) selectedToken.current?.focus({ preventScroll: true });
    setWord(undefined);
  }

  function closeLine(animate = true) {
    if (stopAt.current !== null) audio.current?.pause();
    stopAt.current = null;
    function finish() {
      detailOpen.current = false;
      detailClosing.current = false;
      detailTransition.current.forEach(animation => animation.cancel());
      detailTransition.current = [];
      restoreLineFocus.current = animate;
      setDetailLine(null);
    }
    if (!animate || !detailPanel.current || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      detailTransition.current.forEach(animation => animation.cancel());
      finish();
      return;
    }
    if (detailClosing.current) return;
    detailClosing.current = true;
    const panel = detailPanel.current;
    const outgoing = matchMedia("(min-width: 800px)").matches
      ? [pane.current!]
      : [...player.current!.querySelectorAll<HTMLElement>("header, footer, ."+styles.pane+", ."+styles.close)];
    detailTransition.current = animateBreakdown(panel, outgoing, false, detailTransition.current);
    detailTransition.current[0].finished.then(finish, () => {});
  }

  function openLine(index: number, trigger: HTMLButtonElement) {
    audio.current?.pause();
    setPlaying(false);
    setWord(undefined);
    stopAt.current = null;
    lineTrigger.current = trigger;
    detailOpen.current = true;
    setDetailLine(index);
  }

  function play(index?: number) {
    const player = audio.current!;
    setWord(undefined);
    stopAt.current = null;
    setError(false);
    if (index !== undefined) player.currentTime = lines[index].start;
    player.playbackRate = speed;
    player.play().catch(e => {
      if (e.name !== "AbortError") setError(true);
    });
  }

  function playRange(start: number, end: number) {
    const media = audio.current!;
    setError(false);
    stopAt.current = end;
    media.currentTime = start;
    media.playbackRate = speed;
    media.play().catch(error => {
      stopAt.current = null;
      if (error.name !== "AbortError") setError(true);
    });
  }

  function toggle() {
    if (audio.current!.paused) play();
    else audio.current!.pause();
  }

  return (
    <main className={styles.preview} style={{ backgroundImage: `url("${scene.art}")` }}>
      <button className={styles.open} onClick={() => dialog.current?.showModal()}><MediaIcon name="play" size={20} /> Open {scene.title}</button>
      <dialog ref={dialog} aria-label="Scene player concepts" data-view={concept}
        onClose={() => { audio.current?.pause(); setWord(undefined); closeLine(false); }}
        onCancel={e => {
          if (word) { e.preventDefault(); closeWord(true); }
          else if (detailLine !== null) { e.preventDefault(); closeLine(); }
        }}
        onClick={e => {
          if (e.target === dialog.current) dialog.current.close();
          else if (word && !(e.target as HTMLElement).closest(".tok, aside")) closeWord();
        }}
        onKeyDown={e => {
          if (e.key === " " && !(e.target instanceof HTMLButtonElement)) {
            e.preventDefault();
            toggle();
          }
        }}>
        <nav aria-label="Player design">
          {concepts.map(name => (
            <button key={name} aria-pressed={concept === name} onClick={() => {
              if (detailLine !== null) closeLine(false);
              location.hash = name;
            }}>{name}</button>
          ))}
        </nav>
        <article className={styles.player} ref={player}>
          <audio ref={audio} src={scene.audio} onPlay={() => setPlaying(true)}
            onPause={e => { setPlaying(false); setTime(e.currentTarget.currentTime); }}
            onSeeked={e => setTime(e.currentTarget.currentTime)}
            onEnded={() => setTime(duration)} />
          <button className={styles.close} aria-label="Close player" onClick={() => dialog.current?.close()}><MediaIcon name="close" size={18} /></button>
          <header>
            <div className={styles.art} style={{ backgroundImage: `url("${scene.art}")` }} />
            <div className={styles.title}>
              <small>{scene.level}　·　{scene.place}</small>
              <h1>{scene.title}</h1>
              <p>{scene.situation}</p>
            </div>
          </header>
          <div className={styles.paneFrame}>
            <div className={styles.pane} data-english={english} ref={pane} inert={detailLine !== null && concept === "Studio"} onClick={event => {
              const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button");
              if (button?.dataset.seek !== undefined) play(Number(button.dataset.seek));
              else if (button?.dataset.tok !== undefined) {
                audio.current!.pause();
                selectedToken.current = button;
                setWord(lines[Number(button.dataset.line)].tokens[Number(button.dataset.tok)]);
              } else if (concept === "Studio") {
                const row = (event.target as HTMLElement).closest<HTMLElement>(".line");
                const trigger = row?.querySelector<HTMLButtonElement>(".line-detail");
                if (trigger && row) openLine(Number(row.dataset.line), trigger);
              }
            }}>
              <Transcript scene={scene} showDetails={concept === "Studio"} />
            </div>
          </div>
          {detailLine !== null && concept === "Studio" && (
            <LineDetail key={detailLine} line={lines[detailLine]} sceneLines={lines} useDemoGlosses panelRef={detailPanel} onClose={() => closeLine()}
              playing={playing && active === detailLine}
              spokenToken={playing && active === detailLine ? activeToken : -1}
              onPlaySelection={(start, end) => playRange(lines[detailLine].tokens[start].start, lines[detailLine].tokens[end].end)}
              onReplay={() => {
                if (playing && active === detailLine) {
                  audio.current?.pause();
                  stopAt.current = null;
                } else {
                  playRange(lines[detailLine].start, lines[detailLine].end);
                }
              }} />
          )}
          {word && <aside ref={dictionary} role="region" aria-label="Word details">
              <button aria-label="Close word" onClick={() => closeWord(true)}><MediaIcon name="close" size={16} /></button>
              <strong>{word.surface}</strong>　{word.reading}　·　{word.romaji}
              <div>{word.meaning}</div>
            </aside>}
          <footer>
            {error && <div role="alert">Couldn’t load audio. Press play to retry.</div>}
            <div className={styles.track}>
              {formatTime(time)}
              <input aria-label="Seek" type="range" min="0" max={duration} step=".01" value={time}
                style={{ backgroundImage: `linear-gradient(to right, var(--accent) ${100 * time / duration}%, #9995 0)` }}
                onChange={e => {
                  setWord(undefined);
                  setTime(e.target.valueAsNumber);
                  audio.current!.currentTime = e.target.valueAsNumber;
                }} />
              {formatTime(duration)}
            </div>
            <div className={styles.controls}>
              <button aria-label="Change speed" onClick={() => {
                const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
                audio.current!.playbackRate = next;
                setSpeed(next);
              }}>{speed}×</button>
              <button aria-label="Previous line" onClick={() => play(Math.max(0, active - 1))}><MediaIcon name="previous" size={23} /></button>
              <button className={styles.play} aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
                <MediaIcon name={playing ? "pause" : "play"} size={30} />
              </button>
              <button aria-label="Next line" onClick={() => play(Math.min(lines.length - 1, active + 1))}><MediaIcon name="next" size={23} /></button>
              <button aria-label="English translations" aria-pressed={english} onClick={() => setEnglish(!english)}>EN</button>
            </div>
          </footer>
        </article>
      </dialog>
    </main>
  );
}
