import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/useI18n.ts';
import { useAtmosphere } from '../../motion/atmosphereStore.ts';
import { scrollToSection } from '../../motion/scrollRuntime.ts';
import type { SectionMeta } from '../../sections/registry.schema.ts';
import styles from './ChapterDock.module.css';

interface ChapterDockProps {
  readonly sections: readonly SectionMeta[];
  readonly reducedMotion: boolean;
}

/**
 * Navegador flotante translúcido (Apple Material) con capa duplicada recortada
 * mediante clip-path (técnica Emil Kowalski) para transición cromática sincronizada.
 */
export function ChapterDock({ sections, reducedMotion }: ChapterDockProps) {
  const { locale, dict } = useI18n();
  const { activeSectionId } = useAtmosphere();
  const listRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [clipInset, setClipInset] = useState<string | null>(null);

  const updateClip = useCallback(() => {
    const listEl = listRef.current;
    const activeBtn = buttonRefs.current[activeSectionId];
    if (listEl === null || activeBtn === undefined || activeBtn === null) {
      return;
    }

    const totalWidth = Math.max(listEl.offsetWidth, 1);
    const leftPx = activeBtn.offsetLeft;
    const rightPx = Math.max(totalWidth - (leftPx + activeBtn.offsetWidth), 0);
    const leftPct = (leftPx / totalWidth) * 100;
    const rightPct = (rightPx / totalWidth) * 100;
    setClipInset(`inset(0 ${rightPct.toFixed(2)}% 0 ${leftPct.toFixed(2)}% round 999px)`);
  }, [activeSectionId]);

  useLayoutEffect(() => {
    updateClip();
    const rafId = window.requestAnimationFrame(updateClip);
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) {
        updateClip();
      }
    });
    const listEl = listRef.current;
    if (listEl === null) {
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(rafId);
      };
    }
    const observer = new ResizeObserver(updateClip);
    observer.observe(listEl);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [locale, sections, updateClip]);

  return (
    <div className={styles.dockWrap}>
      <nav aria-label={dict.dock.navAriaLabel} className={styles.dock}>
        <div ref={listRef} className={styles.list}>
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
                  scrollToSection(section.id, reducedMotion);
                }}
              >
                <span className={styles.tabIndex}>{section.index}</span>
                <span>{section.navLabel[locale]}</span>
              </button>
            );
          })}

          {clipInset !== null ? (
            <div
              aria-hidden="true"
              className={styles.activeOverlay}
              style={{ clipPath: clipInset }}
            >
              {sections.map((section) => (
                <span key={section.id} className={styles.tabClone}>
                  <span className={styles.tabIndex}>{section.index}</span>
                  <span>{section.navLabel[locale]}</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </nav>
    </div>
  );
}
