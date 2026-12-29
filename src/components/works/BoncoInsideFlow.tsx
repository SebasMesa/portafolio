import { useState } from 'react';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './BodegaInsideDiagram.module.css';

interface VisitStage {
  readonly id: string;
  readonly index: string;
  readonly label: { readonly es: string; readonly en: string };
  readonly tech: string;
  readonly headline: { readonly es: string; readonly en: string };
  readonly detail: { readonly es: string; readonly en: string };
  readonly roleMetric: { readonly es: string; readonly en: string };
  readonly outputMetric: { readonly es: string; readonly en: string };
}

/**
 * Cara interior de Bonco: las 3 capas ya escritas en `boncoBlueprint` (PHP, MySQL, TailwindCSS)
 * presentadas como el recorrido real de una visita en bonco.com.co.
 */
const BONCO_VISIT_FLOW: readonly VisitStage[] = [
  {
    id: 'request',
    index: '01',
    label: { es: 'Visita', en: 'Visit' },
    tech: 'HTTPS',
    headline: {
      es: 'Alguien abre bonco.com.co desde el celular o el computador.',
      en: 'Someone opens bonco.com.co from a phone or desktop.',
    },
    detail: {
      es: 'El navegador pide la sección solicitada (inicio, nosotros, servicios o contacto) sin depender de una aplicación pesada del lado del cliente.',
      en: 'The browser requests the needed page (home, about, services, or contact) without shipping a heavy client bundle.',
    },
    roleMetric: { es: 'Entrada', en: 'Entry' },
    outputMetric: { es: 'Petición directa', en: 'Direct request' },
  },
  {
    id: 'php',
    index: '02',
    label: { es: 'Servidor', en: 'Server' },
    tech: 'PHP',
    headline: {
      es: 'PHP arma cada página del sitio antes de enviarla.',
      en: 'PHP builds every page on the server before sending it.',
    },
    detail: {
      es: 'Construye el HTML completo de inicio, nosotros, servicios y contacto para que cargue con claridad y rapidez en cualquier conexión.',
      en: 'Renders complete HTML for home, about, services, and contact so pages arrive clear and fast on any connection.',
    },
    roleMetric: { es: 'Ensamblado', en: 'Rendering' },
    outputMetric: { es: 'HTML listo', en: 'Ready HTML' },
  },
  {
    id: 'mysql',
    index: '03',
    label: { es: 'Datos', en: 'Data' },
    tech: 'MySQL',
    headline: {
      es: 'MySQL entrega el contenido organizado del sitio.',
      en: 'MySQL serves the organized website content.',
    },
    detail: {
      es: 'Base de datos relacional que guarda y ordena la información corporativa de Bondeados y Laminados Comerciales S.A.',
      en: 'Relational database storing and organizing the corporate content of Bondeados y Laminados Comerciales S.A.',
    },
    roleMetric: { es: 'Persistencia', en: 'Persistence' },
    outputMetric: { es: 'Contenido vivo', en: 'Structured data' },
  },
  {
    id: 'tailwind',
    index: '04',
    label: { es: 'Pantalla', en: 'Screen' },
    tech: 'TailwindCSS',
    headline: {
      es: 'Tailwind adapta los servicios textiles a cualquier pantalla.',
      en: 'Tailwind adapts the textile services layout to any screen.',
    },
    detail: {
      es: 'Diseño limpio y adaptable que presenta con claridad el bondeado y laminado para moda íntima y facilita escribirles desde celular o escritorio.',
      en: 'Clean responsive styling presenting intimate-apparel bonding and laminating services clearly on mobile and desktop.',
    },
    roleMetric: { es: 'Interfaz', en: 'Interface' },
    outputMetric: { es: 'Responsive', en: 'Responsive' },
  },
];

interface BoncoInsideFlowProps {
  readonly onOpenCaseStudy?: (() => void) | undefined;
  readonly caseStudyLabel?: string | undefined;
}

export function BoncoInsideFlow({ onOpenCaseStudy, caseStudyLabel }: BoncoInsideFlowProps) {
  const { locale } = useI18n();
  const [activeIdx, setActiveIdx] = useState<number>(0);

  const stage = BONCO_VISIT_FLOW[activeIdx] ?? BONCO_VISIT_FLOW[0];
  if (stage === undefined) return null;

  const progressRatio = activeIdx / (BONCO_VISIT_FLOW.length - 1);

  return (
    <div className={styles.wrap}>
      <div className={styles.topMeta}>
        <span className={styles.flowTitle}>
          {locale === 'es'
            ? 'Camino de una visita en bonco.com.co'
            : 'Path of a visit on bonco.com.co'}
        </span>
        <span className={styles.disclaimer}>
          Bondeados y Laminados Comerciales S.A.
        </span>
      </div>

      <div className={styles.trackArea}>
        <div aria-hidden="true" className={styles.railTrack}>
          <span className={styles.railBase} />
          <span
            className={styles.railActive}
            style={{ transform: `scaleX(${progressRatio.toFixed(4)})` }}
          />
          <div className={styles.nodesRow}>
            {BONCO_VISIT_FLOW.map((item, idx) => (
              <span
                key={item.id}
                className={styles.railNode}
                data-state={idx === activeIdx ? 'active' : idx < activeIdx ? 'passed' : 'idle'}
              />
            ))}
          </div>
        </div>

        <div
          role="tablist"
          aria-label={
            locale === 'es'
              ? 'Etapas de una visita en Bonco'
              : 'Stages of a Bonco visit'
          }
          className={styles.stepsGrid}
        >
          {BONCO_VISIT_FLOW.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={styles.stepBtn}
                data-active={isActive ? 'true' : 'false'}
                data-passed={idx < activeIdx ? 'true' : 'false'}
                onClick={() => {
                  setActiveIdx(idx);
                }}
              >
                <span className={styles.stepIdx}>{item.index}</span>
                <span className={styles.stepLabel}>{item.label[locale]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.readout} role="tabpanel" aria-live="polite">
        <div className={styles.readoutCopy}>
          <div className={styles.readoutHeader}>
            <span className={styles.statusPill}>{stage.tech}</span>
          </div>
          <h4 className={styles.stepHeadline}>{stage.headline[locale]}</h4>
          <p className={styles.stepDetail}>{stage.detail[locale]}</p>
        </div>

        <dl className={styles.metricsLedger}>
          <div className={styles.metricCell} data-highlight="true">
            <dt className={styles.metricLabel}>
              {locale === 'es' ? 'Capa activa' : 'Active layer'}
            </dt>
            <dd className={styles.metricVal}>{stage.tech}</dd>
            <dd className={styles.metricNote}>{stage.roleMetric[locale]}</dd>
          </div>

          <div className={styles.metricCell}>
            <dt className={styles.metricLabel}>
              {locale === 'es' ? 'Resultado' : 'Output'}
            </dt>
            <dd className={styles.metricVal}>{stage.outputMetric[locale]}</dd>
            <dd className={styles.metricNote}>bonco.com.co</dd>
          </div>

          <div className={styles.metricCell}>
            <dt className={styles.metricLabel}>
              {locale === 'es' ? 'Flujo' : 'Pipeline'}
            </dt>
            <dd className={styles.metricVal}>
              {stage.index} / 04
            </dd>
            <dd className={styles.metricNote}>
              {locale === 'es' ? 'Servidor → Pantalla' : 'Server → Screen'}
            </dd>
          </div>
        </dl>
      </div>

      <footer className={styles.footer}>
        <div className={styles.techBlock}>
          <ul className={styles.stackRow}>
            <li>PHP</li>
            <li>MySQL</li>
            <li>TailwindCSS</li>
          </ul>
          <p className={styles.storageNote}>
            {locale === 'es'
              ? 'Alguien abre la página → PHP la arma → MySQL entrega el contenido → Tailwind la adapta a la pantalla.'
              : 'Visitor opens the page → PHP builds it → MySQL serves the content → Tailwind adapts it to the screen.'}
          </p>
        </div>

        {onOpenCaseStudy !== undefined && caseStudyLabel !== undefined ? (
          <button
            type="button"
            className={styles.caseBtn}
            data-cursor="open"
            onClick={onOpenCaseStudy}
          >
            <span>{caseStudyLabel}</span>
            <span aria-hidden="true">↗</span>
          </button>
        ) : null}
      </footer>
    </div>
  );
}
