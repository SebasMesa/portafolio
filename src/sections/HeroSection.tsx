import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticButton } from '../components/ui/MagneticButton.tsx';
import { ParticleNameCanvas } from '../components/ui/ParticleNameCanvas.tsx';
import { PROJECTS } from '../content/projects.ts';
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

export function HeroSection({ sectionId, reducedMotion, onOpenWork }: SectionComponentProps) {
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

      gsap.to('[data-hero-name]', {
        yPercent: -6,
        opacity: 0.32,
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
      <div className={styles.inner}>
        <div className={styles.topStatus} data-ready={revealReady ? 'true' : 'false'}>
          <span className={styles.roleTag}>{dict.hero.roleBadge}</span>
          <span className={styles.telemetryCluster}>
            <span>{dict.hero.locationLabel}</span>
            <span aria-hidden="true" className={styles.sep}>
              ·
            </span>
            <span>
              {dict.hero.timeZoneLabel} {localTime} COT
            </span>
            <span aria-hidden="true" className={styles.sep}>
              ·
            </span>
            <span className={styles.statusCluster}>
              <span aria-hidden="true" className={styles.pulse} />
              <span>{dict.hero.availabilityLabel}</span>
            </span>
          </span>
        </div>

        <div
          id="hero-display-heading"
          data-hero-name="true"
          className={styles.nameTrack}
          onClick={handleNameClick}
        >
          <ParticleNameCanvas
            firstName={dict.hero.firstName}
            lastName={dict.hero.lastName}
            reducedMotion={reducedMotion}
            revealReady={revealReady}
          />
        </div>

        <div className={styles.valueGrid} data-ready={revealReady ? 'true' : 'false'}>
          <div className={styles.pitchCol}>
            <h2 className={styles.headline}>{dict.hero.headline}</h2>
            <p className={styles.statement}>{dict.hero.statement}</p>

            <div className={styles.ctaRow}>
              <MagneticButton
                className={styles.primaryCta}
                strength={0.28}
                cursorKind="interact"
                onClick={() => {
                  scrollToSection('works', reducedMotion);
                }}
              >
                <span>{dict.hero.exploreCta}</span>
                <span aria-hidden="true" className={styles.ctaArrow}>
                  ↓
                </span>
              </MagneticButton>

              <MagneticButton
                className={styles.secondaryCta}
                strength={0.24}
                cursorKind="interact"
                onClick={() => {
                  scrollToSection('contact', reducedMotion);
                }}
              >
                <span>{dict.hero.contactCta}</span>
                <span aria-hidden="true">→</span>
              </MagneticButton>
            </div>
          </div>

          <div className={styles.proofCol}>
            <div className={styles.proofBlock}>
              <span className={styles.proofLabel}>{dict.hero.specialtyLabel}</span>
              <p className={styles.proofHeading}>{dict.hero.specialtyValue}</p>
              <p className={styles.proofMeta}>{dict.hero.specialtyStack}</p>
            </div>

            <div className={styles.proofBlock}>
              <span className={styles.proofLabel}>{dict.hero.projectsLabel}</span>
              <ul className={styles.quickProjects}>
                {PROJECTS.map((project, idx) => (
                  <li key={project.slug}>
                    <button
                      type="button"
                      className={styles.quickProjectBtn}
                      data-cursor="open"
                      onClick={() => {
                        onOpenWork(project.slug);
                      }}
                    >
                      <span className={styles.quickIndex}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className={styles.quickTitle}>{project.title}</span>
                      <span className={styles.quickCategory}>{project.category[locale]}</span>
                      <span aria-hidden="true" className={styles.quickArrow}>
                        ↗
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
