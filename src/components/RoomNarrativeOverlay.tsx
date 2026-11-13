import { Suspense } from 'react';
import type { PavilionLayout, RoomId } from '../scene/galleryLayout.ts';
import { useI18n } from '../i18n/i18nContext.ts';
import { RoomSecondaryPlaqueLazy } from './secondaryPlaqueLoader.ts';
import styles from './RoomNarrativeOverlay.module.css';

interface RoomNarrativeOverlayProps {
  readonly layout: PavilionLayout;
  readonly activeRoomId: RoomId;
  readonly activeBaySlug: string | null;
  readonly reducedMotion: boolean;
  readonly onSelectRoom: (roomId: RoomId, baySlug?: string) => void;
  readonly onBeforeOpenProject?: ((triggerEl: HTMLElement | null) => void) | undefined;
}

/**
 * Capas editoriales sincronizadas por estancia sobre piedra caliza opaca (--color-stone-elevated).
 * Estancia I se renderiza de forma sincrona para garantizar LCP inmediato; las estancias II-IV se cargan en diferido.
 */
export function RoomNarrativeOverlay({
  layout,
  activeRoomId,
  activeBaySlug,
  reducedMotion,
  onSelectRoom,
  onBeforeOpenProject,
}: RoomNarrativeOverlayProps) {
  const { dict } = useI18n();
  const roomMeta = dict.rooms[activeRoomId];
  const plaqueClass = reducedMotion
    ? `${styles['plaque'] ?? ''} ${styles['plaqueReduced'] ?? ''}`
    : styles['plaque'];

  return (
    <div id="room-narrative-region" tabIndex={-1} className={styles['overlayRoot']}>
      <div aria-live="polite" className="sr-only" data-testid="room-announcer">
        {`${roomMeta.index} · ${roomMeta.fullTitle}`}
      </div>

      {activeRoomId === 'I' ? (
        <article
          key="I"
          aria-labelledby="active-room-heading"
          className={plaqueClass}
          data-active-room="I"
          data-testid="room-plaque"
        >
          <p className={`${styles['eyebrow'] ?? ''} tabular-nums`}>{dict.threshold.eyebrow}</p>
          <h1 id="active-room-heading" className={styles['heroTitle']}>
            {dict.threshold.firstName}{' '}
            <span className={styles['titleItalic']}>{dict.threshold.lastName}</span>
          </h1>
          <p className={styles['leadCopy']}>{dict.threshold.headline}</p>
          <div className={styles['footerRow']}>
            <div className={`${styles['metaStack'] ?? ''} tabular-nums`}>
              <span>{dict.threshold.location}</span>
              <span>
                {reducedMotion
                  ? dict.threshold.waterPromptReduced
                  : dict.threshold.waterPromptActive}
              </span>
            </div>
            <button
              type="button"
              className={styles['primaryAction']}
              data-testid="cta-enter-basin"
              onClick={() => {
                onSelectRoom('II', layout.featuredBay?.slug ?? layout.bays[0]?.slug);
              }}
            >
              {dict.threshold.cta}
            </button>
          </div>
        </article>
      ) : (
        <Suspense fallback={null}>
          <RoomSecondaryPlaqueLazy
            layout={layout}
            activeRoomId={activeRoomId}
            activeBaySlug={activeBaySlug}
            reducedMotion={reducedMotion}
            onSelectRoom={onSelectRoom}
            onBeforeOpenProject={onBeforeOpenProject}
          />
        </Suspense>
      )}
    </div>
  );
}
