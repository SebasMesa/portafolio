import { useI18n } from '../../i18n/useI18n.ts';
import styles from './BodegaOutsideFace.module.css';

interface BoncoOutsideFaceProps {
  readonly summary: string;
  readonly liveUrl: string;
  readonly onOpenCaseStudy?: (() => void) | undefined;
  readonly caseStudyLabel?: string | undefined;
}

/**
 * Cara exterior de la pieza 2 (Bonco · Bondeados y Laminados Comerciales S.A.):
 * Capturas reales nuevas de bonco.com.co (escritorio y celular, AVIF + WebP),
 * descripción verificada del proyecto, botón "Ir al sitio" y acceso a ficha completa.
 */
export function BoncoOutsideFace({
  summary,
  liveUrl,
  onOpenCaseStudy,
  caseStudyLabel,
}: BoncoOutsideFaceProps) {
  const { locale, dict } = useI18n();
  const base = import.meta.env.BASE_URL;

  return (
    <div className={styles.wrap}>
      <figure className={styles.mediaFrame}>
        <picture>
          <source
            media="(max-width: 680px)"
            type="image/avif"
            srcSet={`${base}media/works/bonco-mobile.avif`}
          />
          <source
            media="(max-width: 680px)"
            type="image/webp"
            srcSet={`${base}media/works/bonco-mobile.webp`}
          />
          <source type="image/avif" srcSet={`${base}media/works/bonco-desktop.avif`} />
          <img
            src={`${base}media/works/bonco-desktop.webp`}
            alt={
              locale === 'es'
                ? 'Portada del sitio web de Bondeados y Laminados Comerciales S.A. (Bonco) en computador y celular.'
                : 'Live homepage of Bondeados y Laminados Comerciales S.A. (Bonco) on desktop and mobile.'
            }
            width={1280}
            height={800}
            loading="lazy"
            decoding="async"
            className={styles.mediaImg}
          />
        </picture>
      </figure>

      <div className={styles.body}>
        <div className={styles.copyCluster}>
          <p className={styles.lead}>{summary}</p>
          <p className={styles.disclaimer}>bonco.com.co · PHP · TailwindCSS · MySQL</p>
        </div>

        <div className={styles.actions}>
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.primaryCta}
            data-cursor="visit"
          >
            <span>{dict.works.visitLive}</span>
            <span aria-hidden="true">↗</span>
          </a>

          {onOpenCaseStudy !== undefined && caseStudyLabel !== undefined ? (
            <button
              type="button"
              className={styles.secondaryCta}
              data-cursor="open"
              onClick={onOpenCaseStudy}
            >
              <span>{caseStudyLabel}</span>
              <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
