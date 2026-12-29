import { useI18n } from '../../i18n/useI18n.ts';
import styles from './BodegaOutsideFace.module.css';

interface BodegaOutsideFaceProps {
  readonly demoUrl: string;
  readonly onOpenCaseStudy?: (() => void) | undefined;
  readonly caseStudyLabel?: string | undefined;
}

/**
 * Cara exterior de la pieza 1 (Sistema para bodega de repuestos):
 * Captura real de Vender en escritorio y Cartera en celular (<picture> AVIF + WebP),
 * propuesta directa para dueño de negocio, aclaración visible de prototipo y botón "Probar la demo".
 */
export function BodegaOutsideFace({
  demoUrl,
  onOpenCaseStudy,
  caseStudyLabel,
}: BodegaOutsideFaceProps) {
  const { locale } = useI18n();
  const base = import.meta.env.BASE_URL;

  return (
    <div className={styles.wrap}>
      <figure className={styles.mediaFrame}>
        <picture>
          <source
            media="(max-width: 680px)"
            type="image/avif"
            srcSet={`${base}media/works/bodega-cartera-mobile.avif`}
          />
          <source
            media="(max-width: 680px)"
            type="image/webp"
            srcSet={`${base}media/works/bodega-cartera-mobile.webp`}
          />
          <source
            type="image/avif"
            srcSet={`${base}media/works/bodega-vender-desktop.avif`}
          />
          <img
            src={`${base}media/works/bodega-vender-desktop.webp`}
            alt={
              locale === 'es'
                ? 'Pantalla real del sistema para bodega de repuestos mostrando una venta a crédito y el módulo de cartera.'
                : 'Live screenshot of the auto parts warehouse system showing a credit sale and receivables tracking.'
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
          <p className={styles.lead}>
            {locale === 'es'
              ? 'Una venta mueve el inventario, la factura y la cartera al mismo tiempo.'
              : 'One sale updates inventory, invoicing, and receivables at the same time.'}
          </p>
          <p className={styles.disclaimer}>
            {locale === 'es'
              ? 'Prototipo funcional con datos inventados.'
              : 'Functional prototype with sample data.'}
          </p>
        </div>

        <div className={styles.actions}>
          <a
            href={demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.primaryCta}
            data-cursor="visit"
          >
            <span>{locale === 'es' ? 'Probar la demo' : 'Try the live demo'}</span>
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
