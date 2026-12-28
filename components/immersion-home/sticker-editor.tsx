"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import styles from "./immersion-home.module.css";

const stickers = {
  travel: {
    name: "Hero traveler", position: styles.heroSticker, width: 569, height: 900,
    placement: { x: 61.28348214285714, y: -33.61505681818182, scale: 2.4, rotation: -0.42144664241538976 },
  },
  study: {
    name: "Dialogue study group", position: styles.methodSticker, width: 900, height: 701,
    placement: { x: 38.94396551724138, y: -7.0277931415929205, scale: 1.8109921307599228, rotation: -7 },
  },
  "shopping-2": {
    name: "Feed shoppers", position: styles.feedSticker, width: 900, height: 892,
    placement: { x: -15.728125, y: -22.410534274193548, scale: 2.107927996898267, rotation: 8 },
  },
} as const;

type StickerId = keyof typeof stickers;
type Placement = { x: number; y: number; scale: number; rotation: number };
type Layout = Partial<Record<StickerId, Placement>>;

const storageKey = "shizen.homepage-preview.stickers";
const layoutEvent = "shizen-stickers-changed";
const emptyLayout = "{}";
let memoryLayout = emptyLayout;

function readLayout() {
  try {
    return localStorage.getItem(storageKey) ?? emptyLayout;
  } catch {
    return memoryLayout;
  }
}

function subscribeToLayout(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(layoutEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(layoutEvent, onChange);
  };
}

function parseLayout(value: string): Layout {
  try {
    return JSON.parse(value) ?? {};
  } catch {
    return {};
  }
}

function saveSticker(id: StickerId, placement?: Placement) {
  const layout = parseLayout(readLayout());
  if (placement) layout[id] = placement;
  else delete layout[id];

  memoryLayout = JSON.stringify(layout);
  try {
    localStorage.setItem(storageKey, memoryLayout);
  } catch {
    // Settings still work in this tab when storage is restricted.
  }
  window.dispatchEvent(new Event(layoutEvent));
}

function defaultPlacement(id: StickerId): Placement {
  return stickers[id].placement;
}

const EditorContext = createContext<{
  editing: boolean;
  selected: StickerId | null;
  setSelected: (id: StickerId | null) => void;
  layout: Layout;
}>({ editing: false, selected: null, setSelected: () => {}, layout: {} });

export function StickerEditor({ children }: { children: ReactNode }) {
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<StickerId | null>(null);
  const layout = parseLayout(useSyncExternalStore(subscribeToLayout, readLayout, () => emptyLayout));
  const placement = selected ? layout[selected] ?? defaultPlacement(selected) : null;

  return (
    <EditorContext.Provider value={{ editing, selected, setSelected, layout }}>
      {children}
      <div className={styles.stickerTools} role="group" aria-label="Sticker editor">
        {editing && (
          <div className={styles.stickerToolsPanel}>
            <label>
              Sticker
              <select value={selected ?? ""} onChange={(event) => {
                const id = event.target.value as StickerId;
                setSelected(id || null);
                if (id) document.getElementById(`sticker-${id}`)?.scrollIntoView({ block: "center" });
              }}>
                <option value="">Select a sticker</option>
                {(Object.keys(stickers) as StickerId[]).map((id) => (
                  <option key={id} value={id}>{stickers[id].name}</option>
                ))}
              </select>
            </label>
            {selected && placement && (
              <div className={styles.stickerAdjustments}>
                <label>
                  Size · {Math.round(placement.scale * 100)}%
                  <input type="range" min="45" max="240" step="1" value={Math.round(placement.scale * 100)}
                    onChange={(event) => saveSticker(selected, { ...placement, scale: event.target.valueAsNumber / 100 })} />
                </label>
                <label>
                  Angle · {Math.round(placement.rotation)}°
                  <input type="range" min="-180" max="180" step="1" value={Math.round(placement.rotation)}
                    onChange={(event) => saveSticker(selected, { ...placement, rotation: event.target.valueAsNumber })} />
                </label>
                <button type="button" onClick={() => saveSticker(selected)}>Reset sticker</button>
              </div>
            )}
            <p>Drag to move. Use the corner to resize and the top handle to rotate.</p>
          </div>
        )}
        <button aria-expanded={editing} type="button" className={styles.stickerToggle}
          onClick={() => { setEditing(!editing); setSelected(null); }}>
          {editing ? "Done editing" : "Edit stickers"}
        </button>
      </div>
    </EditorContext.Provider>
  );
}

type Gesture = {
  mode: "move" | "resize" | "rotate";
  pointer: number;
  origin: Placement;
  x: number;
  y: number;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
};

export function EditableSticker({ id }: { id: StickerId }) {
  const sticker = stickers[id];
  const { editing, selected, setSelected, layout } = useContext(EditorContext);
  const [draft, setDraft] = useState<Placement | null>(null);
  const element = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const stored = layout[id] ?? defaultPlacement(id);
  const placement = draft ?? stored;

  function begin(event: PointerEvent<HTMLButtonElement>, mode: Gesture["mode"]) {
    const box = element.current;
    if (!box || event.button !== 0 || gesture.current || !box.offsetWidth || !box.offsetHeight) return;
    const rect = box.getBoundingClientRect();
    gesture.current = {
      mode,
      pointer: event.pointerId,
      origin: placement,
      x: event.clientX,
      y: event.clientY,
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
      width: box.offsetWidth,
      height: box.offsetHeight,
    };
    setSelected(id);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function placementAt(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (start?.pointer !== event.pointerId) return null;
    const { origin, centerX, centerY } = start;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (start.mode === "move") {
      return { ...origin, x: origin.x + 100 * dx / start.width, y: origin.y + 100 * dy / start.height };
    }
    const fromX = start.x - centerX;
    const fromY = start.y - centerY;
    const toX = event.clientX - centerX;
    const toY = event.clientY - centerY;
    if (start.mode === "resize") {
      const scale = origin.scale * Math.hypot(toX, toY) / Math.max(1, Math.hypot(fromX, fromY));
      return { ...origin, scale: Math.max(.45, Math.min(2.4, scale)) };
    }
    const turn = (Math.atan2(toY, toX) - Math.atan2(fromY, fromX)) * 180 / Math.PI;
    const rotation = ((origin.rotation + turn + 180) % 360 + 360) % 360 - 180;
    return { ...origin, rotation };
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const next = placementAt(event);
    if (next) setDraft(next);
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    const next = placementAt(event);
    if (!next) return;
    gesture.current = null;
    setDraft(null);
    saveSticker(id, next);
  }

  function cancel(event: PointerEvent<HTMLButtonElement>) {
    if (gesture.current?.pointer !== event.pointerId) return;
    gesture.current = null;
    setDraft(null);
  }

  function nudge(event: KeyboardEvent<HTMLButtonElement>) {
    const offsets: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const step = event.shiftKey ? 10 : 2;
    saveSticker(id, { ...stored, x: stored.x + step * offset[0], y: stored.y + step * offset[1] });
  }

  const pointerHandlers = {
    onPointerMove: move,
    onPointerUp: finish,
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
  };

  return (
    <div
      ref={element}
      id={`sticker-${id}`}
      className={`${styles.sticker} ${sticker.position}`}
      data-editing={editing}
      data-selected={editing && selected === id}
      style={{
        "--sticker-x": `${placement.x}%`,
        "--sticker-y": `${placement.y}%`,
        "--sticker-scale": placement.scale,
        "--sticker-rotation": `${placement.rotation}deg`,
      } as CSSProperties}
    >
      <img src={`/assets/stickers/${id}.webp`} width={sticker.width} height={sticker.height}
        loading={id === "travel" ? "eager" : "lazy"} draggable={false} alt="" />
      {editing && (
        <button className={styles.stickerMove} type="button" aria-label={`Select ${sticker.name}`}
          aria-pressed={selected === id} onClick={() => setSelected(id)} onKeyDown={nudge}
          onPointerDown={(event) => begin(event, "move")} {...pointerHandlers} />
      )}
      {editing && selected === id && (
        <>
          <button className={`${styles.stickerHandle} ${styles.stickerRotate}`} type="button" tabIndex={-1}
            aria-label={`Rotate ${sticker.name}`} onPointerDown={(event) => begin(event, "rotate")} {...pointerHandlers}>↻</button>
          <button className={`${styles.stickerHandle} ${styles.stickerResize}`} type="button" tabIndex={-1}
            aria-label={`Resize ${sticker.name}`} onPointerDown={(event) => begin(event, "resize")} {...pointerHandlers}>↘</button>
        </>
      )}
    </div>
  );
}
