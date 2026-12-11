import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { MagneticButton } from '../components/ui/MagneticButton.tsx';
import { toggleOverdrive, triggerGravityPulse } from '../easterEggs/easterEggStore.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { useAtmosphere } from '../motion/atmosphereStore.ts';
import { scrollToSection } from '../motion/scrollRuntime.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './HeroSection.module.css';

gsap.registerPlugin(ScrollTrigger);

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
  const { locale, dict } = useI18n();
  const { introComplete } = useAtmosphere();
  const sectionRef = useRef<HTMLElement | null>(null);
  const nameTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const holdTimerRef = useRef<number>(0);
  const [localTime, setLocalTime] = useState<string>(() => formatBogotaTime());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLocalTime(formatBogotaTime());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (root === null || reducedMotion) return;

      gsap.to('[data-hero-first]', {
        xPercent: -10,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('[data-hero-last]', {
        xPercent: 10,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  const revealReady = introComplete || reducedMotion;

  const handleNameClick = (event: React.MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    const now = performance.now();
    const tap = nameTapRef.current;
    const nextCount = now - tap.lastAt <= 2400 ? tap.count + 1 : 1;
    nameTapRef.current = { count: nextCount, lastAt: now };
    if (nextCount >= 5) {
      nameTapRef.current = { count: 0, lastAt: 0 };
      toggleOverdrive(locale);
    }
  };

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== 0) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = 0;
    }
  };

  const isIgnoredTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof Element)) return false;
    return target.closest('button, a, [data-hero-name]') !== null;
  };

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      aria-labelledby="hero-display-heading"
      className={styles.hero}
      onDoubleClick={(event) => {
        if (!isIgnoredTarget(event.target)) {
          triggerGravityPulse(locale);
        }
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || isIgnoredTarget(event.target)) return;
        clearHoldTimer();
        holdTimerRef.current = window.setTimeout(() => {
          holdTimerRef.current = 0;
          triggerGravityPulse(locale);
        }, 1100);
      }}
      onPointerUp={clearHoldTimer}
      onPointerCancel={clearHoldTimer}
      onPointerLeave={clearHoldTimer}
    >
      <div className={styles.stage}>
        <div
          id="hero-display-heading"
          data-hero-name="true"
          className={styles.nameTrack}
          onClick={handleNameClick}
        >
          <div data-hero-first className={styles.firstLineWrap}>
            <KineticHeadline
              as="h1"
              visible={revealReady}
              className={styles.displayFirst}
              lines={[{ key: 'first', content: dict.hero.firstName }]}
            />
          </div>

          <div data-hero-last className={styles.lastLineWrap}>
            <KineticHeadline
              as="h2"
              visible={revealReady}
              className={styles.displayLast}
              lines={[{ key: 'last', content: dict.hero.lastName }]}
            />
          </div>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={styles.metaCluster}>
          <p className={styles.statement}>{dict.hero.statement}</p>
          <div className={styles.telemetryLine}>
            <span>{dict.hero.locationLabel}</span>
            <span>
              {dict.hero.timeZoneLabel} {localTime} COT
            </span>
            <span className={styles.statusCluster}>
              <span aria-hidden="true" className={styles.pulse} />
              <span>{dict.hero.availabilityLabel}</span>
            </span>
          </div>
        </div>

        <MagneticButton
          className={styles.exploreOrb}
          strength={0.36}
          cursorKind="interact"
          ariaLabel={dict.hero.exploreCta}
          onClick={() => {
            scrollToSection('works', reducedMotion);
          }}
        >
          <span className={styles.orbStack}>
            <span>{dict.hero.exploreCta}</span>
            <span aria-hidden="true" className={styles.orbArrow}>
              ↓
            </span>
          </span>
        </MagneticButton>
      </div>
    </section>
  );
}
