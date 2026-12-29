import { useEffect, useRef } from 'react';
import { HeroName } from '../components/ui/HeroName.tsx';
import { HeroStatus } from '../components/ui/HeroStatus.tsx';
import { MagneticButton } from '../components/ui/MagneticButton.tsx';
import { AUTHOR_PROFILE } from '../content/about.ts';
import { toggleOverdrive, triggerGravityPulse } from '../easterEggs/easterEggStore.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { FRAME_INPUT } from '../motion/atmosphereStore.ts';
import { registerHeroTitleCallback, scrollToSection } from '../motion/scrollRuntime.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './HeroSection.module.css';

/**
 * Portada de cinco segundos (sección 4.1):
 * Orden de lectura: nombre -> qué hace (oferta) -> apoyo -> escribirle por WhatsApp / ver proyectos.
 * A 360 x 740 todo entra sin desplazarse; la escultura vive arriba sin cruzar ningún texto.
 * Legible desde el primer cuadro (sin opacity: 0 bloqueante).
 */
export function HeroSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const sectionRef = useRef<HTMLElement | null>(null);
  const nameTrackRef = useRef<HTMLDivElement | null>(null);
  const nameTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const holdTimerRef = useRef<number>(0);

  useEffect(() => {
    const track = nameTrackRef.current;
    if (track === null || reducedMotion) {
      if (track !== null) {
        track.style.transform = '';
        track.style.opacity = '';
      }
      return;
    }

    let lastProgress = -1;
    registerHeroTitleCallback(() => {
      const root = sectionRef.current;
      const el = nameTrackRef.current;
      if (root === null || el === null) return;
      const height = Math.max(root.offsetHeight, 1);
      const progress = Math.min(Math.max(FRAME_INPUT.scrollY / height, 0), 1);
      if (Math.abs(progress - lastProgress) < 0.002) return;
      lastProgress = progress;
      el.style.transform =
        progress <= 0.001 ? '' : `translate3d(0, ${(-progress * 6).toFixed(2)}%, 0)`;
      el.style.opacity = progress <= 0.001 ? '' : (1 - progress * 0.65).toFixed(3);
    });

    return () => {
      registerHeroTitleCallback(null);
    };
  }, [reducedMotion]);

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

          <div ref={nameTrackRef} data-hero-name="true" className={styles.nameTrack}>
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
