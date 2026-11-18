import { useEffect, useRef, useState } from 'react';
import {
  syncAcousticsReducedMotion,
  toggleAcousticsAudio,
} from '../audio/audioBridge.ts';
import type { RoomId } from '../scene/galleryLayout.ts';
import { useI18n } from '../i18n/i18nContext.ts';
import styles from './SiteHeader.module.css';

interface SiteHeaderProps {
  readonly roomOrder: readonly RoomId[];
  readonly activeRoomId: RoomId;
  readonly reducedMotion: boolean;
  readonly onSelectRoom: (roomId: RoomId) => void;
}

/**
 * Cabecera editorial minimalista integrada sobre la penumbra del santuario (sin caja de fondo ni blur).
 * Integra firma, indices 01-04 de estancia, conmutador ES/EN y control de acustica procedural (muted por defecto).
 */
export function SiteHeader({
  roomOrder,
  activeRoomId,
  reducedMotion,
  onSelectRoom,
}: SiteHeaderProps) {
  const { locale, dict, setLocale } = useI18n();
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [audioAnnouncement, setAudioAnnouncement] = useState<string>('');
  const audioRequestSeqRef = useRef<number>(0);
  const lastAnnouncementRef = useRef<string>('');
  const wasAudioEnabledRef = useRef<boolean>(false);

  const announceAudio = (rawMessage: string): void => {
    const nextMessage =
      rawMessage === lastAnnouncementRef.current ? `${rawMessage}\u00A0` : rawMessage;
    lastAnnouncementRef.current = nextMessage;
    setAudioAnnouncement(nextMessage);
  };

  useEffect(() => {
    syncAcousticsReducedMotion(reducedMotion);
    if (reducedMotion && wasAudioEnabledRef.current) {
      audioRequestSeqRef.current += 1;
      wasAudioEnabledRef.current = false;
      setAudioEnabled(false);
      void toggleAcousticsAudio(false, true);
      announceAudio(dict.header.audioReducedAnnouncement);
    }
  }, [dict.header.audioReducedAnnouncement, reducedMotion]);

  const handleToggleAudio = (): void => {
    if (reducedMotion) {
      announceAudio(dict.header.audioReducedAnnouncement);
      return;
    }

    const nextDesired = !audioEnabled;
    const seq = (audioRequestSeqRef.current += 1);
    void toggleAcousticsAudio(nextDesired, false)
      .then((actualEnabled) => {
        if (seq !== audioRequestSeqRef.current) return;
        wasAudioEnabledRef.current = actualEnabled;
        setAudioEnabled(actualEnabled);
        announceAudio(
          actualEnabled
            ? dict.header.audioEnabledAnnouncement
            : dict.header.audioMutedAnnouncement,
        );
      })
      .catch(() => {
        if (seq !== audioRequestSeqRef.current) return;
        wasAudioEnabledRef.current = false;
        setAudioEnabled(false);
        announceAudio(dict.header.audioMutedAnnouncement);
      });
  };

  return (
    <header className={styles['headerRoot']}>
      <a href="#room-narrative-region" className={styles['skipLink']}>
        {dict.skipToContent}
      </a>

      <div className={styles['headerBar']}>
        <button
          type="button"
          className={styles['brandButton']}
          onClick={() => {
            onSelectRoom('I');
          }}
        >
          {dict.header.brandName}
        </button>

        <nav aria-label={dict.header.navAriaLabel} className={styles['navList']}>
          {roomOrder.map((roomId) => {
            const room = dict.rooms[roomId];
            const isActive = activeRoomId === roomId;
            return (
              <button
                key={roomId}
                type="button"
                aria-current={isActive ? 'location' : undefined}
                className={
                  isActive
                    ? `${styles['navButton'] ?? ''} ${styles['navButtonActive'] ?? ''}`
                    : styles['navButton']
                }
                data-testid={`nav-room-${roomId}`}
                onClick={() => {
                  onSelectRoom(roomId);
                }}
              >
                <span className={`${styles['navIndex'] ?? ''} tabular-nums`}>
                  {room.index}
                </span>
                <span className={styles['navLabel']}>{room.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        <div className={styles['utilityGroup']}>
          <div
            role="group"
            aria-label={dict.header.languageSwitchLabel}
            className={styles['langSwitch']}
          >
            <button
              type="button"
              aria-pressed={locale === 'es'}
              data-testid="lang-es"
              className={
                locale === 'es'
                  ? `${styles['langButton'] ?? ''} ${styles['langButtonActive'] ?? ''}`
                  : styles['langButton']
              }
              onClick={() => {
                setLocale('es');
              }}
            >
              ES
            </button>
            <span aria-hidden="true" className={styles['langSlash']}>
              /
            </span>
            <button
              type="button"
              aria-pressed={locale === 'en'}
              data-testid="lang-en"
              className={
                locale === 'en'
                  ? `${styles['langButton'] ?? ''} ${styles['langButtonActive'] ?? ''}`
                  : styles['langButton']
              }
              onClick={() => {
                setLocale('en');
              }}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            aria-pressed={!reducedMotion && audioEnabled}
            aria-disabled={reducedMotion ? 'true' : undefined}
            title={
              reducedMotion
                ? dict.header.audioReducedNote
                : audioEnabled
                  ? dict.header.audioActiveState
                  : dict.header.audioMutedState
            }
            aria-label={`${dict.header.audioToggle} · ${
              reducedMotion
                ? dict.header.audioReducedNote
                : audioEnabled
                  ? dict.header.audioActiveState
                  : dict.header.audioMutedState
            }`}
            className={
              !reducedMotion && audioEnabled
                ? `${styles['audioButton'] ?? ''} ${styles['audioButtonActive'] ?? ''}`
                : styles['audioButton']
            }
            data-testid="audio-toggle"
            onClick={handleToggleAudio}
          >
            <span
              className={
                !reducedMotion && audioEnabled
                  ? `${styles['audioDot'] ?? ''} ${styles['audioDotActive'] ?? ''}`
                  : styles['audioDot']
              }
              aria-hidden="true"
            />
            <span>{dict.header.audioToggle}</span>
          </button>

          <span role="status" aria-live="polite" className="sr-only" data-testid="audio-status">
            {audioAnnouncement}
          </span>
        </div>
      </div>
    </header>
  );
}
