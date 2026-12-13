import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/useI18n.ts';
import { setActiveChapter, useAtmosphere } from '../../motion/atmosphereStore.ts';
import { scrollToSection } from '../../motion/scrollRuntime.ts';
import type { SectionMeta } from '../../sections/registry.schema.ts';
import styles from './ChapterDock.module.css';

interface ChapterDockProps {
  readonly sections: readonly SectionMeta[];
  readonly reducedMotion: boolean;
}

interface PillRect {
  readonly left: number;
  readonly width: number;
}

/**
 * Navegador flotante translúcido (Apple Material) con píldora deslizante acelerada por GPU
 * sincronizada con el capítulo activo.
 */
export function ChapterDock({ sections, reducedMotion }: ChapterDockProps) {
  const { locale, dict } = useI18n();
  const { activeSectionId } = useAtmosphere();
  const listRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillRect, setPillRect] = useState<PillRect | null>(null);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const mobileRef = useRef<HTMLDivElement | null>(null);

  const activeSection = sections.find((section) => section.id === activeSectionId) ?? sections[0];

  // Menú compacto de celular: se cierra con Escape o tocando fuera
  useEffect(() => {
    if (!menuOpen) return;
    const handlePointer = (event: PointerEvent) => {
      if (mobileRef.current !== null && !mobileRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointer);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const goTo = (section: SectionMeta) => {
    setActiveChapter(section.id, section.polarity, section.mood);
    scrollToSection(section.id, reducedMotion);
  };

  const updatePill = useCallback(() => {
    const activeBtn = buttonRefs.current[activeSectionId];
    if (activeBtn === undefined || activeBtn === null) {
      return;
    }

    const nextLeft = activeBtn.offsetLeft;
    const nextWidth = activeBtn.offsetWidth;
    if (nextWidth <= 0) return;

    setPillRect((prev) =>
      prev !== null && prev.left === nextLeft && prev.width === nextWidth
        ? prev
        : { left: nextLeft, width: nextWidth },
    );
  }, [activeSectionId]);

  useLayoutEffect(() => {
    updatePill();
    const rafId = window.requestAnimationFrame(updatePill);
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) {
        updatePill();
      }
    });
    const listEl = listRef.current;
    if (listEl === null) {
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(rafId);
      };
    }
    const observer = new ResizeObserver(updatePill);
    observer.observe(listEl);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [locale, sections, updatePill]);

  return (
    <div className={styles.dockWrap}>
      <nav aria-label={dict.dock.navAriaLabel} className={[styles.dock, styles.desktopDock].join(' ')}>
        <div ref={listRef} className={styles.list}>
          {pillRect !== null ? (
            <span
              aria-hidden="true"
              className={styles.activePill}
              style={{
                width: `${String(pillRect.width)}px`,
                transform: `translate3d(${String(pillRect.left)}px, 0, 0)`,
              }}
            />
          ) : null}

          {sections.map((section) => {
            const isActive = section.id === activeSectionId;
            return (
              <button
                key={section.id}
                ref={(el) => {
                  buttonRefs.current[section.id] = el;
                }}
                type="button"
                className={styles.tab}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => {
                  goTo(section);
                }}
              >
                <span className={styles.tabIndex}>{section.index}</span>
                <span>{section.navLabel[locale]}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div
        ref={mobileRef}
        className={styles.mobileDock}
        data-open={menuOpen ? 'true' : 'false'}
      >
        <nav
          id="chapter-dock-mobile-menu"
          aria-label={dict.dock.navAriaLabel}
          className={styles.mobilePanel}
          hidden={!menuOpen}
        >
          <ul className={styles.mobileList}>
            {sections.map((section, i) => {
              const isActive = section.id === activeSectionId;
              return (
                <li key={section.id} style={{ '--i': String(i) } as React.CSSProperties}>
                  <button
                    type="button"
                    className={styles.mobileItem}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={() => {
                      setMenuOpen(false);
                      goTo(section);
                    }}
                  >
                    <span className={styles.mobileIndex}>{section.index}</span>
                    <span className={styles.mobileLabel}>{section.navLabel[locale]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          className={[styles.dock, styles.mobileTrigger].join(' ')}
          aria-expanded={menuOpen}
          aria-controls="chapter-dock-mobile-menu"
          aria-label={menuOpen ? dict.dock.menuCloseLabel : dict.dock.menuOpenLabel}
          onClick={() => {
            setMenuOpen((open) => !open);
          }}
        >
          <span className={styles.triggerCurrent}>
            <span className={styles.mobileIndex}>{activeSection?.index}</span>
            <span key={activeSection?.id} className={styles.triggerLabel}>
              {activeSection?.navLabel[locale]}
            </span>
          </span>
          <span aria-hidden="true" className={styles.burger}>
            <span />
            <span />
          </span>
        </button>
      </div>
    </div>
  );
}
