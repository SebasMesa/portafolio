import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeroName } from '../components/ui/HeroName.tsx';
import { HeroStatus } from '../components/ui/HeroStatus.tsx';
import { MagneticButton } from '../components/ui/MagneticButton.tsx';
import { AUTHOR_PROFILE } from '../content/about.ts';
import { toggleOverdrive, triggerGravityPulse } from '../easterEggs/easterEggStore.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { scrollToSection } from '../motion/scrollRuntime.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './HeroSection.module.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Portada de cinco segundos (sección 4.1):
 * Orden de lectura: nombre -> qué hace (oferta) -> apoyo -> escribirle por WhatsApp / ver proyectos.
 * A 360 x 740 todo entra sin desplazarse; la escultura vive arriba sin cruzar ningún texto.
 * Legible desde el primer cuadro (sin opacity: 0 bloqueante).
 */
export function HeroSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const sectionRef = useRef<HTMLElement | null>(null);
  const nameTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const holdTimerRef = useRef<number>(0);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (root === null || reducedMotion) return;

      gsap.to('[data-hero-name]', {
        yPercent: -6,
        opacity: 0.35,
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

  const whatsappHref = `https://wa.me/${AUTHOR_PROFILE.whatsappNumber}?text=${encodeURIComponent(dict.hero.whatsappDefaultMessage)}`;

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
        <div className={styles.contentColumn}>
          <div className={styles.statusSlot}>
            <HeroStatus
              availability={dict.hero.availability}
              locationLabel={dict.hero.locationLabel}
              locale={locale}
              revealReady
            />
          </div>

          <div data-hero-name="true" className={styles.nameTrack}>
            <HeroName
              firstName={dict.hero.firstName}
              lastName={dict.hero.lastName}
              offer={dict.hero.offer}
              reducedMotion={reducedMotion}
              onTitleClick={handleNameTap}
            />
          </div>

          <p className={styles.support}>{dict.hero.support}</p>

          <div className={styles.ctaCluster}>
            <MagneticButton
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.whatsappCta}
              strength={0.24}
              cursorKind="visit"
            >
              <span id="hero-whatsapp-cta">{dict.hero.whatsappCta}</span>
              <span aria-hidden="true" className={styles.ctaGlyph}>
                ↗
              </span>
            </MagneticButton>

            <MagneticButton
              className={styles.projectsCta}
              strength={0.24}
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
