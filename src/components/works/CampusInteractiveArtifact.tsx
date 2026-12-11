import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectArchitectureModule } from '../../content/projects.schema.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './CampusInteractiveArtifact.module.css';

interface CampusInteractiveArtifactProps {
  readonly modules: readonly ProjectArchitectureModule[];
}

type CampusThemeMode = 'dark' | 'light';

const CODE_PREVIEW_BY_PACKAGE: Readonly<Record<string, string>> = {
  'apps/web': `<header>\n  <h1>Campus · 10° & 11°</h1>\n</header>\n// CSP nonce activo por petición HTTP`,
  'packages/ui': `--camara-clara: #F6F7F4;\n--tinta-fria: #090B0F;\n// 15 componentes @base-ui/react`,
  'packages/config': `export const locales = ['es'] as const;\n// Configuración e i18n compartida`,
  'packages/db': `create policy "student_own_rows"\n  on progress for select\n  using (auth.uid() = user_id);`,
  'packages/content': `assertHtmlContains('<main>', source);\nassertCssRule('display', 'grid');`,
};

/**
 * Demostración interactiva viva del sistema real de Campus:
 * - Alterna entre sus dos temas OKLCH reales (#F6F7F4 Cámara clara y #090B0F Tinta fría)
 * - Explora los 5 paquetes reales del monorepo pnpm con AnimatePresence popLayout
 */
export function CampusInteractiveArtifact({ modules }: CampusInteractiveArtifactProps) {
  const { locale, dict } = useI18n();
  const [themeMode, setThemeMode] = useState<CampusThemeMode>('dark');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const activeModule = modules[selectedIndex] ?? modules[0];
  if (activeModule === undefined) return null;

  const snippet =
    CODE_PREVIEW_BY_PACKAGE[activeModule.path] ?? `// ${activeModule.path}`;

  return (
    <div
      className={styles.artifact}
      data-campus-theme={themeMode}
      data-cursor="interact"
    >
      <div className={styles.topBar}>
        <span className={styles.statusCluster}>
          <span aria-hidden="true" className={styles.statusDot} />
          <span>
            {dict.works.campusArtifact.statusLabel} ·{' '}
            {themeMode === 'light' ? '#F6F7F4' : '#090B0F'}
          </span>
        </span>

        <div role="group" aria-label={dict.works.campusArtifact.statusLabel} className={styles.themeSwitch}>
          <button
            type="button"
            className={styles.themeBtn}
            data-active={themeMode === 'light' ? 'true' : 'false'}
            aria-pressed={themeMode === 'light'}
            onClick={() => {
              setThemeMode('light');
            }}
          >
            {dict.works.campusArtifact.themeLight}
          </button>
          <button
            type="button"
            className={styles.themeBtn}
            data-active={themeMode === 'dark' ? 'true' : 'false'}
            aria-pressed={themeMode === 'dark'}
            onClick={() => {
              setThemeMode('dark');
            }}
          >
            {dict.works.campusArtifact.themeDark}
          </button>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.packageRail} role="tablist" aria-label={dict.works.campusArtifact.packagesHeading}>
          <span className={styles.railCaption}>{dict.works.campusArtifact.packagesHeading}</span>
          {modules.map((mod, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={mod.path}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={styles.pkgBtn}
                data-active={isSelected ? 'true' : 'false'}
                onClick={() => {
                  setSelectedIndex(idx);
                }}
              >
                <span>{mod.path}</span>
                <span aria-hidden="true" className={styles.pkgArrow}>
                  {isSelected ? '→' : ''}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.inspectorPane} role="tabpanel">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={activeModule.path}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
              className={styles.moduleDetail}
            >
              <code className={styles.modulePath}>{activeModule.path}</code>
              <p className={styles.moduleCopy}>{activeModule.responsibility[locale]}</p>
            </motion.div>
          </AnimatePresence>

          <div className={styles.verificationCard}>
            <div className={styles.verifHeader}>
              <span>{dict.works.campusArtifact.verificationLabel}</span>
            </div>
            <pre className={styles.codeSnippet}>
              <code>{snippet}</code>
            </pre>
            <div className={styles.verifPass}>
              <span aria-hidden="true">✓</span>
              <span>{dict.works.campusArtifact.verificationCheck}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
