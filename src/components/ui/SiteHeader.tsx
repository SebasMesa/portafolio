import { useI18n } from '../../i18n/useI18n.ts';
import { scrollToSection } from '../../motion/scrollRuntime.ts';
import { MagneticButton } from './MagneticButton.tsx';
import styles from './SiteHeader.module.css';

interface SiteHeaderProps {
  readonly reducedMotion: boolean;
}

export function SiteHeader({ reducedMotion }: SiteHeaderProps) {
  const { locale, dict, setLocale } = useI18n();

  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.brand}
        onClick={() => {
          scrollToSection('hero', reducedMotion);
        }}
      >
        <span aria-hidden="true" className={styles.brandMark} />
        <span>{dict.header.brandName}</span>
      </button>

      <div className={styles.actions}>
        <div role="group" aria-label={dict.header.languageSwitchLabel} className={styles.langGroup}>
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

        <MagneticButton
          href="#contact"
          className={styles.contactLink}
          strength={0.28}
          onClick={(event) => {
            event.preventDefault();
            scrollToSection('contact', reducedMotion);
          }}
        >
          {dict.header.contactAction}
        </MagneticButton>
      </div>
    </header>
  );
}
