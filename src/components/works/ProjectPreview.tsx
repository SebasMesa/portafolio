import type { ProjectRecord } from '../../content/projects.schema.ts';
import type { Locale } from '../../i18n/types.ts';
import { resolveAsset } from './assets.ts';
import styles from './ProjectPreview.module.css';

interface ProjectPreviewProps {
  readonly project: ProjectRecord;
  readonly locale: Locale;
  readonly variant: 'float' | 'inline';
  readonly loading?: 'lazy' | 'eager';
}

/**
 * Vista previa de un proyecto.
 * - Con captura: la imagen real del proyecto (en celular, la versión de celular si existe).
 * - Sin captura (Campus): el código que escribe un estudiante en su primera lección.
 */
export function ProjectPreview({ project, locale, variant, loading = 'lazy' }: ProjectPreviewProps) {
  const preview = project.preview;

  if (preview === undefined) {
    return (
      <div className={styles.snippet} data-variant={variant} aria-hidden="true">
        <pre className={styles.code}>
          <span className={styles.tag}>{'<main>'}</span>
          {'\n  '}
          <span className={styles.tag}>{'<h1>'}</span>
          {locale === 'es' ? 'Mi primera página web' : 'My first web page'}
          <span className={styles.tag}>{'</h1>'}</span>
          {'\n  '}
          <span className={styles.tag}>{'<p>'}</span>
          {locale === 'es' ? 'Hecha por mí, en el navegador.' : 'Made by me, in the browser.'}
          <span className={styles.tag}>{'</p>'}</span>
          {'\n'}
          <span className={styles.tag}>{'</main>'}</span>
        </pre>
        <p className={styles.check}>
          {locale === 'es' ? '✓ Estructura principal correcta' : '✓ Main structure is correct'}
        </p>
      </div>
    );
  }

  if (variant === 'float') {
    return (
      <img
        className={styles.image}
        src={resolveAsset(preview.src)}
        alt=""
        width={preview.width}
        height={preview.height}
        loading={loading}
        decoding="async"
      />
    );
  }

  return (
    <picture className={styles.inlinePicture}>
      {preview.mobileSrc !== undefined ? (
        <source media="(max-width: 600px)" srcSet={resolveAsset(preview.mobileSrc)} />
      ) : null}
      <img
        className={styles.image}
        src={resolveAsset(preview.src)}
        alt={preview.alt[locale]}
        width={preview.width}
        height={preview.height}
        loading={loading}
        decoding="async"
      />
    </picture>
  );
}
