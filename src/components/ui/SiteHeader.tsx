import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
import { toggleOverdrive } from '../../easterEggs/easterEggStore.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import { FRAME_INPUT, useAtmosphere } from '../../motion/atmosphereStore.ts';
import { scrollToSection } from '../../motion/scrollRuntime.ts';
import type { SectionMeta } from '../../sections/registry.schema.ts';
import styles from './SiteHeader.module.css';

interface SiteHeaderProps {
  readonly primarySections: readonly SectionMeta[];
  readonly reducedMotion: boolean;
  readonly indexOpen: boolean;
  readonly onToggleIndex: () => void;
  readonly indexTriggerRef: RefObject<HTMLButtonElement | null>;
}

/**
 * Encabezado escalable v2:
 * - Computador (>= 900 px): nombre a la izquierda; máx. 3 enlaces primary, ES/EN, Escríbeme e Índice a la derecha.
 * - Celular (< 900 px): nombre, ES/EN e Índice.
 * - Línea de progreso de 2 px debajo del encabezado (sin re-renders, GPU scaleX).
 */
export function SiteHeader({
  primarySections,
  reducedMotion,
  indexOpen,
  onToggleIndex,
  indexTriggerRef,
}: SiteHeaderProps) {
  const { locale, dict, setLocale } = useI18n();
  const { activeSectionId } = useAtmosphere();
  const brandTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const progressBarRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const tick = () => {
      const bar = progressBarRef.current;
      if (bar === null) return;
      const p = Math.min(Math.max(FRAME_INPUT.scrollProgress, 0), 1);
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <button
          type="button"
          className={styles.brand}
          onClick={() => {
            const now = performance.now();
            const tap = brandTapRef.current;
            const nextCount = now - tap.lastAt <= 2400 ? tap.count + 1 : 1;
            brandTapRef.current = { count: nextCount, lastAt: now };
            if (nextCount >= 5) {
              brandTapRef.current = { count: 0, lastAt: 0 };
              toggleOverdrive(locale);
            }
            scrollToSection('hero', reducedMotion);
          }}
        >
          <span aria-hidden="true" className={styles.brandMark} />
          <span>{dict.header.brandName}</span>
        </button>

        <div className={styles.rightCluster}>
          <nav aria-label={dict.nav.primaryNavLabel} className={styles.primaryNav}>
            {primarySections.map((section) => {
              const isCurrent = section.id === activeSectionId;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  aria-current={isCurrent ? 'location' : undefined}
                  data-current={isCurrent ? 'true' : 'false'}
                  className={styles.navLink}
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection(section.id, reducedMotion);
                  }}
                >
                  {section.navLabel[locale]}
                </a>
              );
            })}
          </nav>

          <div
            role="group"
            aria-label={dict.header.languageSwitchLabel}
            className={styles.langGroup}
          >
            <button
              type="button"
              className={styles.langButton}
              data-active={locale === 'es' ? 'true' : 'false'}
              aria-pressed={locale === 'es'}
              onClick={() => {
                setLocale('es');
              }}
            >
              ES
            </button>
            <span aria-hidden="true" className={styles.slash}>
              /
            </span>
            <button
              type="button"
              className={styles.langButton}
              data-active={locale === 'en' ? 'true' : 'false'}
              aria-pressed={locale === 'en'}
              onClick={() => {
                setLocale('en');
              }}
            >
              EN
            </button>
          </div>

          <a
            href="#contact"
            className={styles.contactBtn}
            onClick={(event) => {
              event.preventDefault();
              scrollToSection('contact', reducedMotion);
            }}
          >
            {dict.header.contactAction}
          </a>

          <button
            ref={indexTriggerRef}
            type="button"
            className={styles.indexBtn}
            aria-expanded={indexOpen}
            aria-controls="site-index-panel"
            onClick={onToggleIndex}
          >
            <span>{dict.nav.indexButton}</span>
            <span aria-hidden="true" className={styles.indexBars}>
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <div aria-hidden="true" className={styles.progressTrack}>
        <span ref={progressBarRef} className={styles.progressFill} />
      </div>
    </header>
  );
}
