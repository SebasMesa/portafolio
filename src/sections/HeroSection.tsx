import { useEffect, useState } from 'react';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { useI18n } from '../i18n/useI18n.ts';
import { useAtmosphere } from '../motion/atmosphereStore.ts';
import { scrollToSection } from '../motion/scrollRuntime.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './HeroSection.module.css';

function formatBogotaTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Bogota',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

export function HeroSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { dict } = useI18n();
  const { introComplete } = useAtmosphere();
  const [localTime, setLocalTime] = useState<string>(() => formatBogotaTime());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLocalTime(formatBogotaTime());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const revealReady = introComplete || reducedMotion;

  return (
    <section
      id={sectionId}
      aria-labelledby="hero-display-heading"
      className={styles.hero}
    >
      <div className={styles.inner}>
        <div id="hero-display-heading">
          <KineticHeadline
            as="h1"
            visible={revealReady}
            className={styles.displayLockup}
            lines={[
              { key: 'first', content: dict.hero.firstName },
              {
                key: 'last',
                content: dict.hero.lastName,
                className: styles.lastNameLine,
              },
            ]}
          />
        </div>

        <div className={styles.lowerRow}>
          <div className={styles.statementBlock}>
            <p className={styles.statement}>{dict.hero.statement}</p>
            <button
              type="button"
              className={styles.cta}
              data-cursor="interact"
              onClick={() => {
                scrollToSection('works', reducedMotion);
              }}
            >
              <span>{dict.hero.exploreCta}</span>
              <span aria-hidden="true" className={styles.ctaArrow}>
                ↓
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className={styles.ledger}>
        <span className={styles.ledgerItem}>{dict.hero.locationLabel}</span>
        <span className={styles.ledgerItem}>
          <span>{dict.hero.timeZoneLabel}</span>
          <span>{localTime} COT</span>
        </span>
        <span className={styles.ledgerItem}>
          <span aria-hidden="true" className={styles.ledgerPulse} />
          <span>{dict.hero.availabilityLabel}</span>
        </span>
      </div>
    </section>
  );
}
