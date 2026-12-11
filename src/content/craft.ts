import { z } from 'zod';
import { LocalizedTextSchema } from './projects.schema.ts';

export const CraftBandSchema = z
  .object({
    id: z.string().min(1),
    index: z.string().min(2),
    title: LocalizedTextSchema,
    description: LocalizedTextSchema,
    technologies: z.array(z.string().min(1)).min(1),
  })
  .strict();

export type CraftBand = z.output<typeof CraftBandSchema>;

const RAW_CRAFT_BANDS: readonly CraftBand[] = [
  {
    id: 'interfaces-motion',
    index: '01',
    title: {
      es: 'Interfaces, Tipografía & Motion',
      en: 'Interfaces, Typography & Motion',
    },
    description: {
      es: 'Sistemas de diseño propios, física de resortes interrumpible, accesibilidad real y gráficos WebGL2 sin peso innecesario.',
      en: 'Custom design systems, interruptible spring physics, real accessibility, and lean WebGL2 graphics.',
    }, // COPY-GEN
    technologies: [
      'React 19',
      'TypeScript',
      'Next.js',
      'CSS Modules / OKLCH',
      'Tailwind CSS',
      'Angular',
      'WebGL2 / GLSL',
      'GSAP / Motion',
    ],
  },
  {
    id: 'systems-backend',
    index: '02',
    title: {
      es: 'Sistemas, Datos & Backend',
      en: 'Systems, Data & Backend',
    },
    description: {
      es: 'Modelado relacional, seguridad a nivel de fila y APIs claras pensadas para sostener productos en producción.',
      en: 'Relational modeling, row-level security, and clean APIs built to sustain products in production.',
    }, // COPY-GEN
    technologies: [
      'Node.js',
      'PostgreSQL',
      'Supabase (RLS)',
      'MySQL',
      'PHP',
      'Python',
      'Firebase',
    ],
  },
  {
    id: 'quality-architecture',
    index: '03',
    title: {
      es: 'Calidad, Seguridad & Arquitectura',
      en: 'Quality, Security & Architecture',
    },
    description: {
      es: 'Monorepos mantenibles, políticas CSP estrictas, pruebas automatizadas y presupuestos medidos de rendimiento.',
      en: 'Maintainable monorepos, strict CSP headers, automated testing, and measured performance budgets.',
    }, // COPY-GEN
    technologies: [
      'pnpm Workspaces',
      'Base UI / WCAG 2.2 AA',
      'CSP Nonces',
      'Zod',
      'Vitest',
      'Core Web Vitals',
    ],
  },
];

export const CRAFT_BANDS: readonly CraftBand[] = RAW_CRAFT_BANDS.map((band) =>
  CraftBandSchema.parse(band),
);
