import { useRef, useState } from 'react';
import type { ProjectGalleryItem } from '../../content/projects.schema.ts';
import type { Locale } from '../../i18n/types.ts';
import styles from './BoncoInteractiveStage.module.css';

interface BoncoInteractiveStageProps {
  readonly media: ProjectGalleryItem;
  readonly locale: Locale;
  readonly title: string;
  readonly openLabel: string;
  readonly onOpen: () => void;
}

export function BoncoInteractiveStage({
  media,
  locale,
  title,
  openLabel,
  onOpen,
}: BoncoInteractiveStageProps) {
  const spotRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState<boolean>(false);

  const handleMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'touch' || spotRef.current === null) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100).toFixed(1);
    const y = (((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100).toFixed(1);
    spotRef.current.style.background = `radial-gradient(420px circle at ${x}% ${y}%, rgba(255,244,230,0.42), transparent 62%)`;
  };

  return (
    <button
      type="button"
      className={styles.stage}
      data-hover={hovered ? 'true' : 'false'}
      data-cursor="open"
      aria-label={`${openLabel}: ${title}`}
      onClick={onOpen}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') setHovered(true);
      }}
      onPointerMove={handleMove}
      onPointerLeave={() => {
        setHovered(false);
      }}
    >
      <div className={styles.mediaBox}>
        <img
          src={media.src}
          alt={media.alt[locale]}
          width={media.width}
          height={media.height}
          loading="lazy"
          decoding="async"
          className={styles.image}
        />
        <div ref={spotRef} aria-hidden="true" className={styles.spotlight} />
      </div>

      {media.caption !== undefined ? (
        <div className={styles.captionStrip}>
          <span>{media.caption[locale]}</span>
          <span>1560 × 638</span>
        </div>
      ) : null}
    </button>
  );
}
