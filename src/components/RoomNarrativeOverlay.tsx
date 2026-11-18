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
 * Composicion editorial monumental integrada en la penumbra del santuario (sin cajas ni tarjetas blancas).
 * Respaldada por un gradiente atmosferico invisible que garantiza >= 7:1 WCAG 2.2 AA en las 3 paletas.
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

  return (
    <div id="room-narrative-region" tabIndex={-1} className={styles['overlayRoot']}>
      <div aria-hidden="true" className={styles['atmosphericScrim']} />

      <div aria-live="polite" className="sr-only" data-testid="room-announcer">
        {`${roomMeta.index} · ${roomMeta.fullTitle}`}
      </div>

      {activeRoomId === 'I' ? (
        <article
          key="I"
          aria-labelledby="active-room-heading"
          className={styles['editorialRegion']}
          data-active-room="I"
          data-testid="room-plaque"
        >
          <p className={`${styles['eyebrow'] ?? ''} tabular-nums`}>
            <span className={styles['eyebrowIndex']}>{roomMeta.index}</span>
            <span>{dict.threshold.eyebrow}</span>
          </p>

          <h1 id="active-room-heading" className={styles['heroTitle']}>
            {dict.threshold.firstName}{' '}
            <span className={styles['titleItalic']}>{dict.threshold.lastName}</span>
          </h1>

          <div className={styles['editorialFoot']}>
            <p className={styles['leadCopy']}>{dict.threshold.headline}</p>

            <div className={styles['actionBar']}>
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
                className={styles['architecturalAction']}
                data-testid="cta-enter-basin"
                onClick={() => {
                  onSelectRoom('II', layout.featuredBay?.slug ?? layout.bays[0]?.slug);
                }}
              >
                <span>{dict.threshold.cta}</span>
                <span aria-hidden="true" className={styles['actionArrow']}>
                  →
                </span>
              </button>
            </div>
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
