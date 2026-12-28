import styles from "./sticker-carousel.module.css";

const stickers = [
  ["travel", 569, 900],
  ["baseball", 856, 900],
  ["garden", 821, 900],
  ["photo", 740, 900],
  ["bike", 423, 900],
  ["fence", 900, 896],
  ["shopping-2", 900, 892],
] as const;

export function StickerCarousel({ compact = false }: { compact?: boolean }) {
  return (
    <div className={styles.carousel} data-compact={compact} aria-hidden="true">
      <div className={styles.track}>
        {[0, 1].map((copy) => (
          <div className={styles.sequence} key={copy}>
            {stickers.map(([name, width, height]) => (
              <img key={name} src={`/assets/stickers/${name}.webp`} width={width} height={height}
                alt="" loading={compact ? "lazy" : undefined} draggable={false} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
