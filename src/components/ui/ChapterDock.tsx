import { useCallback, useLayoutEffect, useRef, useState } from 'react';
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
      <nav aria-label={dict.dock.navAriaLabel} className={styles.dock}>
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
                  setActiveChapter(section.id, section.polarity, section.mood);
                  scrollToSection(section.id, reducedMotion);
                }}
              >
                <span className={styles.tabIndex}>{section.index}</span>
                <span>{section.navLabel[locale]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
