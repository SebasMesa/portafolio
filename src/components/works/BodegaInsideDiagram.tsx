import { useState } from 'react';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './BodegaInsideDiagram.module.css';

interface BodegaStepData {
  readonly id: 'sale' | 'inventory' | 'receivables' | 'payment';
  readonly index: string;
  readonly label: { readonly es: string; readonly en: string };
  readonly headline: { readonly es: string; readonly en: string };
  readonly detail: { readonly es: string; readonly en: string };
  readonly inventoryValue: string;
  readonly inventoryDelta: { readonly es: string; readonly en: string };
  readonly invoiceValue: string;
  readonly balanceValue: string;
  readonly statusPill: { readonly es: string; readonly en: string };
}

/**
 * Recorrido exacto verificado contra `SebasMesa/demo-repuestos`:
 * - Producto `prod_01` (FIL-NOR-001): Filtro de Aceite Blindado Norvel P3314, mayorista $ 38.000, stock inicial 48.
 * - Cliente `cust_01`: Taller Los Cedros, tarifa mayorista con 12 % desc. y 30 días de crédito.
 * - Cálculo real (`pricing.ts`): 2 × 38.000 = 76.000 -> -12 % (9.120) = 66.880 -> +19 % IVA (12.707) = $ 79.587.
 * - Abono de $ 40.000 -> saldo restante = $ 39.587.
 */
const BODEGA_STEPS: readonly BodegaStepData[] = [
  {
    id: 'sale',
    index: '01',
    label: { es: 'Venta', en: 'Sale' },
    headline: {
      es: '2 filtros a Taller Los Cedros. Total $ 79.587.',
      en: '2 filters to Taller Los Cedros. Total $ 79,587.',
    },
    detail: {
      es: 'Tarifa mayorista ($ 38.000 c/u), 12 % de descuento del cliente e IVA del 19 % calculados en enteros sin pérdida de centavos.',
      en: 'Wholesale tier ($ 38,000 each), 12% customer discount and 19% VAT computed in exact integer pesos.',
    },
    inventoryValue: '48 u.',
    inventoryDelta: { es: 'por descontar', en: 'pending deduction' },
    invoiceValue: '$ 79.587',
    balanceValue: '$ 79.587',
    statusPill: { es: 'A crédito · 30 días', en: 'On credit · 30 days' },
  },
  {
    id: 'inventory',
    index: '02',
    label: { es: 'Inventario', en: 'Inventory' },
    headline: {
      es: '48 → 46 unidades en el mismo movimiento.',
      en: '48 → 46 units in the same transaction.',
    },
    detail: {
      es: 'Se registra la salida en el kárdex ligada a la factura. La existencia siempre iguala la suma de sus movimientos.',
      en: 'A stock-out ledger entry links to the invoice. On-hand stock always equals the sum of its movements.',
    },
    inventoryValue: '46 u.',
    inventoryDelta: { es: '−2 filtros (FIL-NOR-001)', en: '−2 filters (FIL-NOR-001)' },
    invoiceValue: '$ 79.587',
    balanceValue: '$ 79.587',
    statusPill: { es: 'Kárdex actualizado', en: 'Stock ledger synced' },
  },
  {
    id: 'receivables',
    index: '03',
    label: { es: 'Cartera', en: 'Receivables' },
    headline: {
      es: 'Deuda nueva de $ 79.587 en la cuenta del taller.',
      en: 'New $ 79,587 balance added to the workshop account.',
    },
    detail: {
      es: 'El saldo de cartera se deriva directamente de las facturas abiertas del cliente: nunca existe un total duplicado aparte.',
      en: 'Customer debt is derived directly from open invoices: no duplicate manual total can drift out of sync.',
    },
    inventoryValue: '46 u.',
    inventoryDelta: { es: 'sin cambios', en: 'unchanged' },
    invoiceValue: '$ 79.587',
    balanceValue: '$ 79.587',
    statusPill: { es: 'Pendiente de cobro', en: 'Open balance' },
  },
  {
    id: 'payment',
    index: '04',
    label: { es: 'Abono', en: 'Payment' },
    headline: {
      es: 'Paga $ 40.000. Quedan $ 39.587.',
      en: 'Pays $ 40,000. Remaining balance: $ 39,587.',
    },
    detail: {
      es: 'La factura pasa a estado parcial y la cartera recalcula el saldo exacto al instante (total = pagado + saldo).',
      en: 'The invoice moves to partial status and receivables immediately recompute the exact balance (total = paid + balance).',
    },
    inventoryValue: '46 u.',
    inventoryDelta: { es: '46 unidades firmes', en: '46 units locked' },
    invoiceValue: '$ 40.000',
    balanceValue: '$ 39.587',
    statusPill: { es: 'Pago parcial', en: 'Partial payment' },
  },
];

const INVARIANTS = {
  es: [
    'El inventario nunca queda negativo.',
    'La deuda del cliente es la suma de sus facturas.',
    'Lo que ves al cobrar es lo que se factura.',
  ],
  en: [
    'Inventory never drops below zero.',
    'Customer debt always equals the sum of their invoices.',
    'What you see at checkout is exactly what gets invoiced.',
  ],
} as const;

interface BodegaInsideDiagramProps {
  readonly onOpenCaseStudy?: (() => void) | undefined;
  readonly caseStudyLabel?: string | undefined;
}

/**
 * Cara interior interactiva de la pieza 1 (Sistema para bodega de repuestos).
 * Diagrama arquitectónico SVG de líneas de 1 px con texto real, sin cajas con iconos.
 */
export function BodegaInsideDiagram({
  onOpenCaseStudy,
  caseStudyLabel,
}: BodegaInsideDiagramProps) {
  const { locale } = useI18n();
  const [activeIdx, setActiveIdx] = useState<number>(0);

  const step = BODEGA_STEPS[activeIdx] ?? BODEGA_STEPS[0];
  if (step === undefined) return null;

  const progressRatio = activeIdx / (BODEGA_STEPS.length - 1);

  return (
    <div className={styles.wrap}>
      <div className={styles.topMeta}>
        <span className={styles.flowTitle}>
          {locale === 'es'
            ? 'Recorrido de una venta a crédito'
            : 'Trace of a credit sale'}
        </span>
        <span className={styles.disclaimer}>
          {locale === 'es'
            ? 'Prototipo funcional con datos inventados.'
            : 'Functional prototype with sample data.'}
        </span>
      </div>

      {/* Tramo arquitectónico de 1 px con nodos geométricos perfectos + pasos */}
      <div className={styles.trackArea}>
        <div aria-hidden="true" className={styles.railTrack}>
          <span className={styles.railBase} />
          <span
            className={styles.railActive}
            style={{ transform: `scaleX(${progressRatio.toFixed(4)})` }}
          />
          <div className={styles.nodesRow}>
            {BODEGA_STEPS.map((item, idx) => (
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
              ? 'Pasos de una venta a crédito'
              : 'Steps of a credit sale'
          }
          className={styles.stepsGrid}
        >
          {BODEGA_STEPS.map((item, idx) => {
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

      {/* Panel vivo que cambia cifras con tabular-nums al elegir cada paso */}
      <div className={styles.readout} role="tabpanel" aria-live="polite">
        <div className={styles.readoutCopy}>
          <div className={styles.readoutHeader}>
            <span className={styles.statusPill}>{step.statusPill[locale]}</span>
          </div>
          <h4 className={styles.stepHeadline}>{step.headline[locale]}</h4>
          <p className={styles.stepDetail}>{step.detail[locale]}</p>
        </div>

        <dl className={styles.metricsLedger}>
          <div
            className={styles.metricCell}
            data-highlight={step.id === 'inventory' ? 'true' : 'false'}
          >
            <dt className={styles.metricLabel}>
              {locale === 'es' ? 'Stock · FIL-NOR-001' : 'Stock · FIL-NOR-001'}
            </dt>
            <dd className={styles.metricVal}>{step.inventoryValue}</dd>
            <dd className={styles.metricNote}>{step.inventoryDelta[locale]}</dd>
          </div>

          <div
            className={styles.metricCell}
            data-highlight={step.id === 'sale' || step.id === 'payment' ? 'true' : 'false'}
          >
            <dt className={styles.metricLabel}>
              {step.id === 'payment'
                ? locale === 'es'
                  ? 'Abono aplicado'
                  : 'Payment applied'
                : locale === 'es'
                  ? 'Total factura'
                  : 'Invoice total'}
            </dt>
            <dd className={styles.metricVal}>{step.invoiceValue}</dd>
            <dd className={styles.metricNote}>
              {step.id === 'payment'
                ? locale === 'es'
                  ? 'sobre $ 79.587'
                  : 'against $ 79,587'
                : locale === 'es'
                  ? 'IVA 19 % incluido'
                  : '19% VAT included'}
            </dd>
          </div>

          <div
            className={styles.metricCell}
            data-highlight={step.id === 'receivables' || step.id === 'payment' ? 'true' : 'false'}
          >
            <dt className={styles.metricLabel}>
              {locale === 'es' ? 'Saldo cartera' : 'Receivables balance'}
            </dt>
            <dd className={styles.metricVal}>{step.balanceValue}</dd>
            <dd className={styles.metricNote}>Taller Los Cedros</dd>
          </div>
        </dl>
      </div>

      {/* Invariantes del dominio */}
      <div className={styles.invariantsRow}>
        <span className={styles.invariantsTitle}>
          {locale === 'es' ? 'Lo que siempre se cumple' : 'What always holds true'}
        </span>
        <ul className={styles.invariantsList}>
          {INVARIANTS[locale].map((rule) => (
            <li key={rule} className={styles.invariantItem}>
              {rule}
            </li>
          ))}
        </ul>
      </div>

      <footer className={styles.footer}>
        <div className={styles.techBlock}>
          <ul className={styles.stackRow}>
            <li>React</li>
            <li>TypeScript</li>
            <li>TanStack</li>
            <li>Zod</li>
          </ul>
          <p className={styles.storageNote}>
            {locale === 'es'
              ? 'Los datos viven en tu navegador; la capa de datos está separada para conectar un servidor.'
              : 'Data lives in your browser; the repository layer is decoupled to connect a real server.'}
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
            <span aria-hidden="true">→</span>
          </button>
        ) : null}
      </footer>
    </div>
  );
}
