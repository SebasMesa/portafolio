import type { Dictionary } from './types.ts';

/**
 * Diccionario principal en español (idioma por defecto).
 * Todo microcopy editorial generado lleva marca COPY-GEN y se registra en docs/copy-generado.md.
 */
export const ES_DICTIONARY: Dictionary = {
  localeCode: 'es',
  htmlTitle: 'Sebastian Mesa · Páginas web y sistemas para negocios',
  skipToContent: 'Saltar al contenido principal',
  header: {
    brandName: 'Sebastian Mesa',
    languageSwitchLabel: 'Cambiar idioma',
    languageChangedTo: 'Idioma cambiado a español',
    contactAction: 'Escríbeme',
    navAriaLabel: 'Secciones del portafolio',
    menuOpenLabel: 'Abrir el menú',
    menuCloseLabel: 'Cerrar el menú',
    menuLabel: 'Menú',
    menuSectionsLabel: 'Secciones',
    menuContactLabel: 'Hablemos',
  },
  cursor: {
    open: 'Ver',
    interact: 'Explorar',
    visit: 'Ir al sitio',
    copy: 'Copiar',
  },
  hero: {
    availability: 'Disponible para nuevos proyectos',
    locationLabel: 'Medellín, CO',
    firstName: 'Sebastian',
    lastName: 'Mesa',
    roleLead: 'Páginas web y sistemas para negocios.',
    statement:
      'Desde la página que presenta tu negocio hasta el sistema que lleva tu inventario y tus cuentas. Sólidos por dentro, cuidados por fuera.',
    whatsappCta: 'Escríbeme por WhatsApp',
    exploreCta: 'Ver proyectos',
  },
  works: {
    titleRegular: 'Proyectos',
    titleLight: 'reales',
    openCaseStudy: 'Ver el caso',
    visitLive: 'Ir al sitio',
    tryDemo: 'Probar la demo',
    indexHint: 'Tres proyectos con código propio. Abre cualquiera para ver qué resuelve y cómo está hecho por dentro.',
    bodegaFlow: {
      heading: 'Una venta, de principio a fin',
      intro:
        'Toca cada paso. Son las mismas cifras que verás en la demo cuando hagas la prueba guiada.',
      stepsLabel: 'Pasos de una venta a crédito',
      steps: [
        {
          id: 'sale',
          label: 'Vender',
          title: 'Se venden 2 filtros a crédito',
          detail:
            'El taller compra a precio mayorista con su descuento de cliente. El total incluye el IVA y es exactamente el que aparece en el botón de cobro.',
          figureLabel: 'Total de la venta',
          figureFrom: '$ 0',
          figureTo: '$ 79.587',
        },
        {
          id: 'stock',
          label: 'Inventario',
          title: 'El inventario baja solo',
          detail:
            'Nadie tiene que restar a mano. La venta queda como un movimiento con su número de factura, y el inventario nunca puede quedar en negativo.',
          figureLabel: 'Filtros en bodega',
          figureFrom: '48',
          figureTo: '46',
        },
        {
          id: 'debt',
          label: 'Cartera',
          title: 'La deuda aparece en la cartera',
          detail:
            'Como fue a crédito, la factura queda abierta con su fecha de vencimiento y se suma a lo que debe el cliente, sin pasar de su cupo.',
          figureLabel: 'Deuda nueva del taller',
          figureFrom: '$ 0',
          figureTo: '$ 79.587',
        },
        {
          id: 'payment',
          label: 'Abono',
          title: 'El cliente abona y la deuda baja',
          detail:
            'Se registra un abono parcial. El saldo se recalcula, la factura cambia de estado y todo sigue ahí aunque recargues la página.',
          figureLabel: 'Saldo después de abonar $ 40.000',
          figureFrom: '$ 79.587',
          figureTo: '$ 39.587',
        },
      ],
      rulesHeading: 'Lo que siempre se cumple',
      rules: [
        'El inventario nunca queda en negativo.',
        'La deuda de cada cliente es la suma de sus facturas abiertas.',
        'Lo que ves al cobrar es exactamente lo que se factura.',
      ],
    },
    campusWorkbench: {
      statusLabel: 'Campus · Grados 10° y 11°',
      modePractice: 'Cómo funciona',
      modeStructure: 'Cómo está hecho',
      stepsHint: 'Elige una etapa del aprendizaje para verla en acción:',
      livePreviewLabel: 'Ejemplo visual del resultado',
      livePassBadge: 'Comprobación automática lista',
      toggleLayoutLabel: 'Cambiar vista (1 o 2 columnas)',
      layoutColumnsLabel: 'Vista en dos columnas',
      layoutStackLabel: 'Vista en una columna',
      architectureIntro:
        'El proyecto está organizado en 5 partes independientes para que el diseño, el contenido de cada clase y los datos de los estudiantes funcionen en orden:',
      moduleTitles: {
        'apps/web': 'Aplicación web principal',
        'packages/ui': 'Diseño e interfaz accesible',
        'packages/config': 'Ajustes e idioma compartidos',
        'packages/db': 'Base de datos y seguridad',
        'packages/content': 'Lecciones y ejercicios guiados',
      },
      lessons: [
        {
          id: 'structure',
          index: '01',
          label: 'Estructura',
          title: 'El estudiante arma la página desde el navegador',
          prompt:
            'No necesita instalar nada: escribe el contenido principal directamente en la web y ve al momento cómo toma forma.',
          previewHeading: 'Mi primera página web',
          previewSubtitle: 'Práctica guiada en HTML real paso a paso.',
          checkLabel: '✓ Estructura principal correcta',
        },
        {
          id: 'design',
          index: '02',
          label: 'Diseño visual',
          title: 'Ajusta colores y distribución en tiempo real',
          prompt:
            'Prueba cómo organizar bloques en pantalla (en dos columnas o en una sola para celular) viendo el cambio de inmediato.',
          previewHeading: 'Diseño adaptable',
          previewSubtitle: 'Los bloques se reacomodan automáticamente.',
          checkLabel: '✓ Diseño ordenado y legible',
        },
        {
          id: 'verify',
          index: '03',
          label: 'Revisión al instante',
          title: 'Cada ejercicio se corrige automáticamente',
          prompt:
            'Al completar un paso, la plataforma comprueba el resultado real y guía al estudiante si hace falta ajustar algo.',
          previewHeading: 'Práctica verificada',
          previewSubtitle: 'Listo para avanzar a la siguiente lección.',
          checkLabel: '✓ Pruebas del ejercicio superadas',
        },
      ],
    },
    boncoBlueprint: {
      statusLabel: 'Bonco · Sitio web en vivo',
      layersHeading: 'Cómo funciona el sitio',
      flowHint: 'Recorre cada parte para ver qué resuelve en bonco.com.co:',
      detailsHint: 'La captura real del sitio se abre al ver detalles',
      layers: [
        {
          id: 'frontend',
          index: '01',
          label: 'Imagen e interfaz',
          tech: 'TailwindCSS',
          description:
            'Diseño limpio y adaptable a cualquier pantalla que presenta los servicios de bondeado y laminado textil con claridad.',
        },
        {
          id: 'backend',
          index: '02',
          label: 'Construcción de cada página',
          tech: 'PHP',
          description:
            'Arma cada página del sitio (inicio, nosotros, servicios y contacto) para que todo cargue con claridad y rapidez.',
        },
        {
          id: 'database',
          index: '03',
          label: 'Datos del sitio',
          tech: 'MySQL',
          description:
            'Base de datos que guarda y organiza el contenido del sitio de Bonco.',
        },
      ],
    },
  },
  craft: {
    titleRegular: 'Qué puedo',
    titleLight: 'hacer',
    manifesto:
      'Lo que recibe tu negocio, en palabras simples. Al lado, con qué lo construyo, para quien quiera mirar por dentro.',
    plainColumn: 'Lo que recibes',
    technicalColumn: 'Con qué lo construyo',
  },
  education: {
    titleRegular: 'Formación',
    titleLight: 'académica',
  },
  about: {
    titleRegular: 'Sobre',
    titleLight: 'mí',
  },
  contact: {
    titleRegular: '¿Trabajamos',
    titleLight: 'juntos?',
    lead: 'Cuéntame qué necesitas por WhatsApp o por correo. Te respondo yo, sin intermediarios.',
    whatsappMessage: 'Hola Sebastian, vi tu portafolio y quiero hablar de un proyecto.',
    stepsHeading: 'Cómo empezamos',
    steps: [
      { title: 'Me cuentas', detail: 'Qué necesitas y qué te frena hoy.' },
      { title: 'Te muestro', detail: 'Una primera versión que puedes probar desde tu celular.' },
      { title: 'Lo publicamos', detail: 'Y te explico cómo usarlo.' },
    ],
    orbCopy: 'Copiar correo',
    orbCopied: '¡Copiado!',
    orbCopiedAgain: '¡Otra vez!',
    orbCopiedThird: '¡Listo ya! :)',
    copyPrompt: 'Toca el correo para copiarlo',
    copiedFeedback: 'Correo copiado',
    copyErrorFeedback: 'Selecciona la dirección para copiarla',
    githubLabel: 'GitHub',
    instagramLabel: 'Instagram',
    emailLinkLabel: 'Escribir un correo',
    whatsappLabel: 'Escríbeme por WhatsApp',
    backToTop: 'Volver arriba',
  },
  caseStudy: {
    closeLabel: 'Cerrar',
    escHint: 'ESC para volver',
    yearLabel: 'Año',
    roleLabel: 'Rol',
    summaryLabel: 'Resumen',
    scopeLabel: 'Qué incluye',
    architectureLabel: 'Cómo está hecho',
    decisionsLabel: 'Decisiones técnicas',
    galleryLabel: 'Pantallas',
    stackLabel: 'Tecnologías',
    linksLabel: 'Enlaces',
    liveLinkLabel: 'Visitar el sitio',
    repositoryLinkLabel: 'Ver código en GitHub',
    tryDemoLabel: 'Probar la demo',
    mobileViewLabel: 'En el celular',
    nextWorkLabel: 'Siguiente proyecto',
    notFoundTitle: 'Proyecto no encontrado',
    notFoundBody: 'No hay ningún proyecto con ese nombre.',
  },
};
