import type { RoomId } from '../scene/galleryLayout.ts';
import { useI18n } from '../i18n/i18nContext.ts';
import styles from './SiteHeader.module.css';

interface SiteHeaderProps {
  readonly roomOrder: readonly RoomId[];
  readonly activeRoomId: RoomId;
  readonly onSelectRoom: (roomId: RoomId) => void;
}

/**
 * Cabecera arquitectonica sobria sin selector de paleta ni glassmorphism.
 * Integra navegacion por estancias con foco visible, selector ES/EN y ranura reservada de acustica.
 */
export function SiteHeader({
  roomOrder,
  activeRoomId,
  onSelectRoom,
}: SiteHeaderProps) {
  const { locale, dict, setLocale } = useI18n();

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
                <span>{room.shortLabel}</span>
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
            disabled
            aria-disabled="true"
            title={dict.header.audioDisabledNote}
            aria-label={`${dict.header.audioToggle} · ${dict.header.audioDisabledNote}`}
            className={styles['audioSlot']}
            data-testid="audio-slot"
          >
            <span className={styles['audioDot']} aria-hidden="true" />
            <span>{dict.header.audioToggle}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
