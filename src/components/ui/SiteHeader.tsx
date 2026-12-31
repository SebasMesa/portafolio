import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { AUTHOR_PROFILE } from '../../content/about.ts';
import { toggleOverdrive } from '../../easterEggs/easterEggStore.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import { FRAME_INPUT, useAtmosphere } from '../../motion/atmosphereStore.ts';
import { scrollToSection } from '../../motion/scrollRuntime.ts';
import type { SectionMeta } from '../../sections/registry.schema.ts';
import { buildWhatsAppUrl } from './whatsapp.ts';
import styles from './SiteHeader.module.css';

interface SiteHeaderProps {
  readonly sections: readonly SectionMeta[];
  readonly reducedMotion: boolean;
}

/**
 * Encabezado fijo:
 * - Computador: nombre, hasta 3 secciones principales, idioma, "Escríbeme" y "Menú".
 * - Celular: nombre, idioma y "Menú".
 * - Una línea de 1 px bajo el encabezado marca cuánto has recorrido.
 * Agregar secciones solo alarga el menú, nunca el encabezado.
 */
export function SiteHeader({ sections, reducedMotion }: SiteHeaderProps) {
  const { locale, dict, setLocale } = useI18n();
  const { activeSectionId } = useAtmosphere();
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const brandTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const primary = sections.filter((section) => section.nav === 'primary');
  const whatsappUrl = buildWhatsAppUrl(AUTHOR_PROFILE.whatsappNumber, dict.contact.whatsappMessage);

  useEffect(() => {
    let last = -1;
    const tick = () => {
      const p = Math.min(Math.max(FRAME_INPUT.scrollProgress, 0), 1);
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      if (progressRef.current !== null) {
        progressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, []);

  // Menú: Escape cierra, el foco queda dentro y vuelve al botón al cerrar.
  useEffect(() => {
    if (!menuOpen) return;
    const main = document.getElementById('main-content');
    main?.setAttribute('inert', '');
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const firstLink = panelRef.current?.querySelector<HTMLElement>('button, a');
    firstLink?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab' || panelRef.current === null) return;
      const focusable = [
        menuButtonRef.current,
        ...panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ].filter((el): el is HTMLElement => el !== null);
      const first = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      if (first === undefined || lastEl === undefined) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && document.activeElement === lastEl) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    const menuButton = menuButtonRef.current;
    const panel = panelRef.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      main?.removeAttribute('inert');
      document.documentElement.style.overflow = prevOverflow;
      // Al cerrar, el foco vuelve al botón del menú, salvo que un enlace lo haya movido a otra sección.
      const active = document.activeElement;
      if (active === null || active === document.body || panel?.contains(active) === true) {
        menuButton?.focus();
      }
    };
  }, [menuOpen]);

  const goTo = (id: string) => {
    setMenuOpen(false);
    scrollToSection(id, reducedMotion);
  };

  return (
    <>
      <header className={styles.header} data-menu={menuOpen ? 'open' : 'closed'}>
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
            goTo('hero');
          }}
        >
          <span aria-hidden="true" className={styles.brandMark} />
          <span>{dict.header.brandName}</span>
        </button>

        <nav aria-label={dict.header.navAriaLabel} className={styles.primaryNav}>
          {primary.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={styles.navLink}
              aria-current={activeSectionId === section.id ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault();
                goTo(section.id);
              }}
            >
              {section.navLabel[locale]}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          <div role="group" aria-label={dict.header.languageSwitchLabel} className={styles.langGroup}>
            {(['es', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                className={styles.langButton}
                data-active={locale === code ? 'true' : 'false'}
                aria-pressed={locale === code}
                lang={code}
                onClick={() => {
                  setLocale(code);
                }}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.contactLink}
          >
            {dict.header.contactAction}
          </a>

          <button
            ref={menuButtonRef}
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? dict.header.menuCloseLabel : dict.header.menuOpenLabel}
            onClick={() => {
              setMenuOpen((open) => !open);
            }}
          >
            <span className={styles.menuWord}>{dict.header.menuLabel}</span>
            <span aria-hidden="true" className={styles.menuIcon}>
              <span />
              <span />
            </span>
          </button>
        </div>

        <span aria-hidden="true" className={styles.progressTrack}>
          <span ref={progressRef} className={styles.progressFill} />
        </span>
      </header>

      <div
        id="site-menu"
        ref={panelRef}
        className={styles.menu}
        data-open={menuOpen ? 'true' : 'false'}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className={styles.menuInner}>
          <nav aria-label={dict.header.menuSectionsLabel} className={styles.menuNav}>
            <p className={styles.menuGroupLabel}>{dict.header.menuSectionsLabel}</p>
            <ol className={styles.menuList}>
              {sections
                .filter((section) => section.nav !== 'hidden')
                .map((section, i) => (
                  <li key={section.id} style={{ '--i': String(i) } as React.CSSProperties}>
                    <a
                      href={`#${section.id}`}
                      className={styles.menuLink}
                      aria-current={activeSectionId === section.id ? 'location' : undefined}
                      onClick={(event) => {
                        event.preventDefault();
                        goTo(section.id);
                      }}
                    >
                      {section.navLabel[locale]}
                    </a>
                  </li>
                ))}
            </ol>
          </nav>

          <div className={styles.menuContact}>
            <p className={styles.menuGroupLabel}>{dict.header.menuContactLabel}</p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.menuCta}
            >
              {dict.contact.whatsappLabel}
            </a>
            <a href={`mailto:${AUTHOR_PROFILE.email}`} className={styles.menuSecondary}>
              {AUTHOR_PROFILE.email}
            </a>
            <a
              href={AUTHOR_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.menuSecondary}
            >
              GitHub {AUTHOR_PROFILE.githubHandle}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
