import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeroName } from '../components/ui/HeroName.tsx';
import { HeroStatus } from '../components/ui/HeroStatus.tsx';
import { MagneticButton } from '../components/ui/MagneticButton.tsx';
import { buildWhatsAppUrl } from '../components/ui/whatsapp.ts';
import { AUTHOR_PROFILE } from '../content/about.ts';
import { toggleOverdrive, triggerGravityPulse } from '../easterEggs/easterEggStore.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { useAtmosphere } from '../motion/atmosphereStore.ts';
import { scrollToSection } from '../motion/scrollRuntime.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './HeroSection.module.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Portada editorial minimalista:
 * Escultura 3D en plata/cromo líquido sobre blanco de galería + 3 elementos exactos:
 * 1) Nombre, 2) qué hago en una frase grande, 3) escribirme o ver proyectos.
 */
export function HeroSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const { introComplete } = useAtmosphere();
  const sectionRef = useRef<HTMLElement | null>(null);
  const nameTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const holdTimerRef = useRef<number>(0);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (root === null || reducedMotion) return;

      gsap.to('[data-hero-name]', {
        yPercent: -8,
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

  const handleNameTap = () => {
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
        <div className={styles.statusSlot}>
          <HeroStatus
            availability={dict.hero.availability}
            locationLabel={dict.hero.locationLabel}
            locale={locale}
            revealReady={revealReady}
          />
        </div>

        <div data-hero-name="true" className={styles.nameTrack}>
          <HeroName
            firstName={dict.hero.firstName}
            lastName={dict.hero.lastName}
            reducedMotion={reducedMotion}
            revealReady={revealReady}
            onTitleClick={handleNameTap}
          />
        </div>

        <div className={styles.footerCluster} data-ready={revealReady ? 'true' : 'false'}>
          <p className={styles.roleLead}>{dict.hero.roleLead}</p>
          <p className={styles.pitch}>{dict.hero.statement}</p>

          <div className={styles.ctaRow}>
            <MagneticButton
              href={buildWhatsAppUrl(AUTHOR_PROFILE.whatsappNumber, dict.contact.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.primaryCta}
              strength={0.28}
              cursorKind="visit"
            >
              <span>{dict.hero.whatsappCta}</span>
            </MagneticButton>

            <MagneticButton
              className={styles.exploreCta}
              strength={0.22}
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
          </div>
        </div>
      </div>
    </section>
  );
}
