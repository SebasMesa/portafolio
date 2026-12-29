import {
  ProcessStepSchema,
  ServiceRowSchema,
  type ProcessStep,
  type ServiceRow,
} from './services.schema.ts';

const RAW_SERVICES: readonly ServiceRow[] = [
  {
    id: 'website',
    index: '01',
    title: { es: 'Sitio web', en: 'Website' },
    outside: {
      es: 'Una página rápida que explica qué vendes y facilita que te escriban.',
      en: 'A fast website that clearly explains what you sell and makes it easy to reach you.',
    },
    inside: {
      es: 'React, Next.js, Tailwind, PHP',
      en: 'React, Next.js, Tailwind, PHP',
    },
  },
  {
    id: 'custom-system',
    index: '02',
    title: { es: 'Sistema a la medida', en: 'Custom business system' },
    outside: {
      es: 'Inventario, ventas, cartera o lo que hoy llevas en cuadernos y hojas de cálculo.',
      en: 'Inventory, sales, receivables, or whatever you currently track in notebooks and spreadsheets.',
    },
    inside: {
      es: 'TypeScript, PostgreSQL, Supabase, MySQL',
      en: 'TypeScript, PostgreSQL, Supabase, MySQL',
    },
  },
  {
    id: 'automation',
    index: '03',
    title: { es: 'Automatización', en: 'Automation' },
    outside: {
      es: 'Conectar las herramientas que ya usas para no repetir tareas a mano.',
      en: 'Connecting the tools you already use so your team stops repeating manual work.',
    },
    inside: {
      es: 'n8n, APIs REST, WhatsApp Cloud API',
      en: 'n8n, REST APIs, WhatsApp Cloud API',
    },
  },
  {
    id: 'fixes-upgrades',
    index: '04',
    title: { es: 'Arreglos y mejoras', en: 'Fixes and upgrades' },
    outside: {
      es: 'Tu página carga lento, se ve mal en el celular o dejó de funcionar.',
      en: 'Your site loads slowly, looks broken on phones, or stopped working properly.',
    },
    inside: {
      es: 'Diagnóstico, rendimiento, accesibilidad',
      en: 'Diagnostics, performance, accessibility',
    },
  },
];

const RAW_PROCESS_STEPS: readonly ProcessStep[] = [
  {
    id: 'listen',
    index: '01',
    lead: { es: 'Me cuentas', en: 'You tell me' },
    detail: {
      es: 'qué necesitas y qué te frena hoy.',
      en: 'what you need and what slows your business down today.',
    },
  },
  {
    id: 'prototype',
    index: '02',
    lead: { es: 'Te muestro', en: 'I show you' },
    detail: {
      es: 'una primera versión que puedes probar.',
      en: 'an early working version you can try yourself.',
    },
  },
  {
    id: 'launch',
    index: '03',
    lead: { es: 'Lo publico', en: 'I launch it' },
    detail: {
      es: 'y te explico cómo usarlo.',
      en: 'and walk you through how to use it.',
    },
  },
];

const SHOULD_VALIDATE = import.meta.env.DEV || import.meta.env.SSR || import.meta.env.MODE === 'test';

export const SERVICES: readonly ServiceRow[] = SHOULD_VALIDATE
  ? RAW_SERVICES.map((row) => ServiceRowSchema.parse(row))
  : RAW_SERVICES;

export const PROCESS_STEPS: readonly ProcessStep[] = SHOULD_VALIDATE
  ? RAW_PROCESS_STEPS.map((step) => ProcessStepSchema.parse(step))
  : RAW_PROCESS_STEPS;
