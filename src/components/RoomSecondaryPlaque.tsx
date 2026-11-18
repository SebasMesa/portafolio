import { useEffect, useRef, useState } from 'react';
import { emitAcousticPulse } from '../audio/audioBridge.ts';
import type { PavilionLayout, RoomId } from '../scene/galleryLayout.ts';
import { useI18n } from '../i18n/i18nContext.ts';
import { preloadProjectDossier } from './projectDossierLoader.ts';
import styles from './RoomNarrativeOverlay.module.css';
import secondaryStyles from './RoomSecondaryPlaque.module.css';

const PUBLIC_EMAIL = 'sebasmesadev@gmail.com';

function legacyCopyText(value: string): boolean {
  const field = document.createElement('textarea');
  field.value = value;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;inset-inline-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Fallback explicito para contextos HTTP no seguros sin navigator.clipboard
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
  }
}

async function copyEmailToClipboard(value: string): Promise<boolean> {
  const maybeClipboard: unknown = Reflect.get(navigator, 'clipboard');
  if (
    typeof maybeClipboard === 'object' &&
    maybeClipboard !== null &&
    'writeText' in maybeClipboard &&
    typeof maybeClipboard.writeText === 'function'
  ) {
    try {
      await Promise.race([
        Promise.resolve((maybeClipboard as Clipboard).writeText(value)),
        new Promise<never>((_, reject) => {
          window.setTimeout(() => {
            reject(new Error('Clipboard timeout'));
          }, 180);
        }),
      ]);
      return true;
    } catch {
      // Fallback limpio cuando navigator.clipboard no esta autorizado, expira o falla
    }
  }
  return legacyCopyText(value);
}

interface RoomSecondaryPlaqueProps {
  readonly layout: PavilionLayout;
  readonly activeRoomId: Exclude<RoomId, 'I'>;
  readonly activeBaySlug: string | null;
  readonly reducedMotion: boolean;
  readonly onSelectRoom: (roomId: RoomId, baySlug?: string) => void;
  readonly onBeforeOpenProject?: ((triggerEl: HTMLElement | null) => void) | undefined;
}

/**
 * Composicion editorial asimetrica sin cajas ni tarjetas para Estancias II, III y IV.
 * Flota directamente sobre el gradiente oscuro del santuario con filetes finos de 1px y ancho <= 62ch.
 */
export default function RoomSecondaryPlaque({
  layout,
  activeRoomId,
  activeBaySlug,
  onSelectRoom,
  onBeforeOpenProject,
}: RoomSecondaryPlaqueProps) {
  const { dict } = useI18n();
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [copyAnnouncement, setCopyAnnouncement] = useState<string>('');
  const copyTimerRef = useRef<number | null>(null);
  const lastAnnouncementRef = useRef<string>('');

  useEffect(() => {
    if (activeRoomId === 'II') {
      preloadProjectDossier();
    }
  }, [activeRoomId]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async (): Promise<void> => {
    const ok = await copyEmailToClipboard(PUBLIC_EMAIL);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    let message = ok ? dict.contact.emailCopiedFeedback : dict.contact.emailCopyErrorFeedback;
    if (message === lastAnnouncementRef.current) {
      message += '\u00A0';
    }
    lastAnnouncementRef.current = message;

    setCopyStatus(ok ? 'copied' : 'failed');
    setCopyAnnouncement(message);

    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
      setCopyAnnouncement('');
      copyTimerRef.current = null;
    }, 2600);
  };

  const activeBay =
    layout.bays.find((bay) => bay.slug === activeBaySlug) ??
    layout.featuredBay ??
    layout.bays[0] ??
    null;

  const roomIndex = dict.rooms[activeRoomId].index;

  return (
    <article
      key={activeRoomId}
      aria-labelledby="active-room-heading"
      className={`${styles['editorialRegion'] ?? ''} ${secondaryStyles['galleryColumn'] ?? ''}`}
      data-active-room={activeRoomId}
      data-testid="room-plaque"
    >
      {activeRoomId === 'II' && activeBay ? (
        <>
          <p className={`${styles['eyebrow'] ?? ''} tabular-nums`}>
            <span className={styles['eyebrowIndex']}>{roomIndex}</span>
            <span>{dict.gallery.eyebrow}</span>
          </p>
          <h1 id="active-room-heading" className={secondaryStyles['sectionTitle']}>
            {dict.gallery.heading}
          </h1>

          <div
            role="group"
            aria-label={dict.gallery.baySelectorLabel}
            className={secondaryStyles['baySelector']}
          >
            {layout.bays.map((bay) => {
              const isSelected = bay.slug === activeBay.slug;
              return (
                <button
                  key={bay.slug}
                  type="button"
                  aria-pressed={isSelected}
                  data-testid={`bay-tab-${bay.slug}`}
                  className={
                    isSelected
                      ? `${secondaryStyles['bayTab'] ?? ''} ${secondaryStyles['bayTabActive'] ?? ''}`
                      : secondaryStyles['bayTab']
                  }
                  onClick={() => {
                    emitAcousticPulse('bay');
                    onSelectRoom('II', bay.slug);
                  }}
                >
                  <span className={`${secondaryStyles['bayTabIndex'] ?? ''} tabular-nums`}>
                    {String(bay.index + 1).padStart(2, '0')}
                  </span>
                  <span>{bay.title}</span>
                </button>
              );
            })}
          </div>

          <div className={secondaryStyles['activeBayRow']} data-testid={`active-bay-${activeBay.slug}`}>
            <p className={`${secondaryStyles['bayBadge'] ?? ''} tabular-nums`}>
              {activeBay.featured ? dict.gallery.featuredBadge : dict.gallery.modularBadge}
            </p>
            <h2 className={secondaryStyles['workTitle']}>{activeBay.title}</h2>
          </div>

          <div className={secondaryStyles['actionRow']}>
            <a
              href={`#obra/${activeBay.slug}`}
              className={styles['architecturalAction']}
              data-testid={`open-bay-${activeBay.slug}`}
              onClick={(event) => {
                onBeforeOpenProject?.(event.currentTarget);
              }}
            >
              <span>
                {dict.gallery.openProject} · {activeBay.title}
              </span>
              <span aria-hidden="true" className={styles['actionArrow']}>
                →
              </span>
            </a>
            <button
              type="button"
              className={secondaryStyles['secondaryAction']}
              onClick={() => {
                onSelectRoom('III');
              }}
            >
              {dict.gallery.ctaNext}
            </button>
          </div>
        </>
      ) : activeRoomId === 'III' ? (
        <>
          <p className={`${styles['eyebrow'] ?? ''} tabular-nums`}>
            <span className={styles['eyebrowIndex']}>{roomIndex}</span>
            <span>{dict.craft.eyebrow}</span>
          </p>
          <h1 id="active-room-heading" className={secondaryStyles['sectionTitle']}>
            {dict.craft.heading}
          </h1>
          <p className={secondaryStyles['craftSummary']}>{dict.craft.summary}</p>

          <dl className={secondaryStyles['specList']}>
            <div className={secondaryStyles['specRow']}>
              <dt className={secondaryStyles['specTerm']}>{dict.craft.practiceLabel}</dt>
              <dd className={secondaryStyles['specValue']}>{dict.craft.practiceValue}</dd>
            </div>
            <div className={secondaryStyles['specRow']}>
              <dt className={secondaryStyles['specTerm']}>{dict.craft.locationLabel}</dt>
              <dd className={secondaryStyles['specValue']}>{dict.craft.locationValue}</dd>
            </div>
            <div className={secondaryStyles['specRow']}>
              <dt className={secondaryStyles['specTerm']}>{dict.craft.availabilityLabel}</dt>
              <dd className={secondaryStyles['specValue']}>{dict.craft.availabilityValue}</dd>
            </div>
          </dl>

          <div className={secondaryStyles['actionRow']}>
            <button
              type="button"
              className={styles['architecturalAction']}
              onClick={() => {
                onSelectRoom('IV');
              }}
            >
              <span>{dict.craft.ctaNext}</span>
              <span aria-hidden="true" className={styles['actionArrow']}>
                →
              </span>
            </button>
          </div>
        </>
      ) : (
        <>
          <p className={`${styles['eyebrow'] ?? ''} tabular-nums`}>
            <span className={styles['eyebrowIndex']}>{roomIndex}</span>
            <span>{dict.contact.eyebrow}</span>
          </p>
          <h1 id="active-room-heading" className={secondaryStyles['sectionTitle']}>
            {dict.contact.heading}
          </h1>

          <dl className={secondaryStyles['specList']}>
            <div className={secondaryStyles['specRow']}>
              <dt className={secondaryStyles['specTerm']}>{dict.contact.emailLabel}</dt>
              <dd className={secondaryStyles['specValue']}>
                <div className={secondaryStyles['copyGroup']}>
                  <a href={`mailto:${PUBLIC_EMAIL}`} className={secondaryStyles['inlineLink']}>
                    {PUBLIC_EMAIL}
                  </a>
                  <button
                    type="button"
                    data-testid="copy-email-button"
                    data-copied={copyStatus === 'copied' ? '' : undefined}
                    data-failed={copyStatus === 'failed' ? '' : undefined}
                    className={secondaryStyles['copyAction']}
                    onClick={() => {
                      void handleCopyEmail();
                    }}
                  >
                    <span aria-hidden="true" className={secondaryStyles['copyIndicator']}>
                      {copyStatus === 'copied' ? '✓' : '❐'}
                    </span>
                    <span>{dict.contact.copyEmailLabel}</span>
                  </button>
                  <span
                    role="status"
                    aria-live="polite"
                    data-testid="copy-email-status"
                    className={
                      copyAnnouncement.length > 0
                        ? secondaryStyles['copyStatusVisible']
                        : secondaryStyles['copyStatusIdle']
                    }
                  >
                    {copyAnnouncement}
                  </span>
                </div>
              </dd>
            </div>
            <div className={secondaryStyles['specRow']}>
              <dt className={secondaryStyles['specTerm']}>{dict.contact.githubLabel}</dt>
              <dd className={secondaryStyles['specValue']}>
                <a
                  href="https://github.com/SebasMesa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryStyles['inlineLink']}
                >
                  @SebasMesa ↗
                </a>
              </dd>
            </div>
            <div className={secondaryStyles['specRow']}>
              <dt className={secondaryStyles['specTerm']}>{dict.contact.instagramLabel}</dt>
              <dd className={secondaryStyles['specValue']}>
                <a
                  href="https://instagram.com/lefiamma"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryStyles['inlineLink']}
                >
                  @lefiamma ↗
                </a>
              </dd>
            </div>
          </dl>

          <div className={secondaryStyles['actionRow']}>
            <button
              type="button"
              className={secondaryStyles['secondaryAction']}
              onClick={() => {
                onSelectRoom('I');
              }}
            >
              ↑ {dict.contact.returnTop}
            </button>
          </div>
        </>
      )}
    </article>
  );
}
