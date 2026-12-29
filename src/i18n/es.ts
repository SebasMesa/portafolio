import type { Dictionary } from './types.ts';

/**
 * Diccionario principal en español (idioma por defecto).
 * Todo microcopy editorial generado lleva marca COPY-GEN y se registra en docs/copy-generado.md.
 */
export const ES_DICTIONARY: Dictionary = {
  localeCode: 'es',
  htmlTitle: 'Sebastian Mesa · Desarrollo web y automatización', // COPY-GEN
  skipToContent: 'Saltar al contenido principal', // COPY-GEN
  header: {
    brandName: 'Sebastian Mesa',
    languageSwitchLabel: 'Cambiar idioma',
    languageChangedTo: 'Idioma cambiado a español',
    contactAction: 'Escríbeme',
  },
  nav: {
    primaryNavLabel: 'Navegación principal',
    indexButton: 'Índice',
    indexTitle: 'Índice del portafolio',
    closeIndex: 'Cerrar',
    sectionsGroup: 'Secciones',
    projectsGroup: 'Proyectos',
  },
  cursor: {
    open: 'Ver', // COPY-GEN
    interact: 'Explorar', // COPY-GEN
    visit: 'Ir al sitio', // COPY-GEN
    copy: 'Copiar', // COPY-GEN
  },
  hero: {
    availability: 'Disponible para nuevos proyectos',
    locationLabel: 'Medellín',
    firstName: 'Sebastian',
    lastName: 'Mesa',
    offer: 'Hago sitios web y sistemas para negocios.',
    support:
      'Páginas, inventarios, facturación y automatizaciones. Sólidos por dentro, cuidados por fuera.',
    whatsappCta: 'Escríbeme por WhatsApp',
    whatsappDefaultMessage:
      'Hola Sebastian, vi tu portafolio y quiero hablar sobre un proyecto para mi negocio.',
    exploreCta: 'Ver proyectos',
  },
  works: {
    titleRegular: 'Proyectos',
    titleLight: 'reales',
    openCaseStudy: 'Ver proyecto',
    viewFullProject: 'Ver el proyecto completo',
    visitLive: 'Ir al sitio',
    outsideLabel: 'Por fuera',
    insideLabel: 'Por dentro',
    viewOfPrefix: 'Vista de',
    indexHint:
      'Cada pieza tiene dos caras: por fuera lo que usa la gente, por dentro cómo está construido.',
    campusWorkbench: {
      statusLabel: 'Campus · Grados 10° y 11°', // COPY-GEN
      modePractice: 'Cómo funciona', // COPY-GEN
      modeStructure: 'Cómo está hecho', // COPY-GEN
      stepsHint: 'Elige una etapa del aprendizaje para verla en acción:', // COPY-GEN
      livePreviewLabel: 'Ejemplo visual del resultado', // COPY-GEN
      livePassBadge: 'Comprobación automática lista', // COPY-GEN
      toggleLayoutLabel: 'Cambiar vista (1 o 2 columnas)', // COPY-GEN
      layoutColumnsLabel: 'Vista en dos columnas', // COPY-GEN
      layoutStackLabel: 'Vista en una columna', // COPY-GEN
      architectureIntro:
        'El proyecto está organizado en 5 partes independientes para que el diseño, el contenido de cada clase y los datos de los estudiantes funcionen en orden:', // COPY-GEN
      moduleTitles: {
        'apps/web': 'Aplicación web principal', // COPY-GEN
        'packages/ui': 'Diseño e interfaz accesible', // COPY-GEN
        'packages/config': 'Ajustes e idioma compartidos', // COPY-GEN
        'packages/db': 'Base de datos y seguridad', // COPY-GEN
        'packages/content': 'Lecciones y ejercicios guiados', // COPY-GEN
      },
      lessons: [
        {
          id: 'structure',
          index: '01',
          label: 'Estructura',
          title: 'El estudiante arma la página desde el navegador', // COPY-GEN
          prompt:
            'No necesita instalar nada: escribe el contenido principal directamente en la web y ve al momento cómo toma forma.', // COPY-GEN
          previewHeading: 'Mi primera página web', // COPY-GEN
          previewSubtitle: 'Práctica guiada en HTML real paso a paso.', // COPY-GEN
          checkLabel: '✓ Estructura principal correcta', // COPY-GEN
        },
        {
          id: 'design',
          index: '02',
          label: 'Diseño visual',
          title: 'Ajusta colores y distribución en tiempo real', // COPY-GEN
          prompt:
            'Prueba cómo organizar bloques en pantalla (en dos columnas o en una sola para celular) viendo el cambio de inmediato.', // COPY-GEN
          previewHeading: 'Diseño adaptable', // COPY-GEN
          previewSubtitle: 'Los bloques se reacomodan automáticamente.', // COPY-GEN
          checkLabel: '✓ Diseño ordenado y legible', // COPY-GEN
        },
        {
          id: 'verify',
          index: '03',
          label: 'Revisión al instante',
          title: 'Cada ejercicio se corrige automáticamente', // COPY-GEN
          prompt:
            'Al completar un paso, la plataforma comprueba el resultado real y guía al estudiante si hace falta ajustar algo.', // COPY-GEN
          previewHeading: 'Práctica verificada', // COPY-GEN
          previewSubtitle: 'Listo para avanzar a la siguiente lección.', // COPY-GEN
          checkLabel: '✓ Pruebas del ejercicio superadas', // COPY-GEN
        },
      ],
    },
    boncoBlueprint: {
      statusLabel: 'Bonco · Sitio web en vivo', // COPY-GEN
      layersHeading: 'Cómo funciona el sitio', // COPY-GEN
      flowHint: 'Recorre cada parte para ver qué resuelve en bonco.com.co:', // COPY-GEN
      detailsHint: 'La captura real del sitio se abre al ver detalles', // COPY-GEN
      layers: [
        {
          id: 'frontend',
          index: '01',
          label: 'Imagen e interfaz',
          tech: 'TailwindCSS',
          description:
            'Diseño limpio y adaptable a cualquier pantalla que presenta los servicios de bondeado y laminado textil con claridad.', // COPY-GEN
        },
        {
          id: 'backend',
          index: '02',
          label: 'Construcción de cada página',
          tech: 'PHP',
          description:
            'Arma cada página del sitio (inicio, nosotros, servicios y contacto) para que todo cargue con claridad y rapidez.', // COPY-GEN
        },
        {
          id: 'database',
          index: '03',
          label: 'Datos del sitio',
          tech: 'MySQL',
          description:
            'Base de datos que guarda y organiza el contenido del sitio de Bonco.', // COPY-GEN
        },
      ],
    },
  },
  services: {
    titleRegular: 'Qué puedo hacer',
    titleHighlight: 'por tu negocio',
    outsideHint: 'Lo que recibe tu negocio',
    insideHint: 'Con qué se construye',
    switchLegend: 'Cambiar vista de servicios entre resultado y tecnología',
    fullStackLabel: 'Ver todo el stack',
    hideStackLabel: 'Ocultar el stack',
  },
  process: {
    titleRegular: 'Cómo',
    titleLight: 'trabajo',
  },
  education: {
    titleRegular: 'Formación', // COPY-GEN
    titleLight: 'académica', // COPY-GEN
  },
  about: {
    titleRegular: 'Sobre', // COPY-GEN
    titleLight: 'mí', // COPY-GEN
  },
  contact: {
    titleRegular: '¿Trabajamos', // COPY-GEN
    titleLight: 'juntos?', // COPY-GEN
    needPrompt: '¿Qué necesitas?',
    whatsappNeeds: [
      {
        id: 'website',
        label: 'Sitio web',
        template:
          'Hola Sebastian, vi tu portafolio. Necesito un sitio web para mostrar mi negocio y recibir consultas.',
      },
      {
        id: 'custom-system',
        label: 'Sistema a la medida',
        template:
          'Hola Sebastian, vi tu portafolio. Necesito un sistema a la medida para mi negocio.',
      },
      {
        id: 'automation',
        label: 'Automatización',
        template:
          'Hola Sebastian, vi tu portafolio. Quiero automatizar tareas repetitivas en mi negocio.',
      },
      {
        id: 'fix',
        label: 'Arreglar algo',
        template:
          'Hola Sebastian, vi tu portafolio. Necesito arreglar o mejorar una página o sistema que ya tenemos.',
      },
    ],
    messageFieldLabel: 'Mensaje que se abrirá en WhatsApp (puedes editarlo)',
    openWhatsappCta: 'Abrir WhatsApp',
    privacyNote: 'El sitio no envía ni guarda nada.',
    orbCopy: 'Copiar correo', // COPY-GEN
    orbCopied: '¡Copiado!', // COPY-GEN
    orbCopiedAgain: '¡Otra vez!', // COPY-GEN
    orbCopiedThird: '¡Listo ya! :)', // COPY-GEN
    copyPrompt: 'Haz clic en el botón o en el correo para copiarlo', // COPY-GEN
    copiedFeedback: 'sebasmesadev@gmail.com copiado al portapapeles', // COPY-GEN
    copyErrorFeedback: 'Selecciona la dirección para copiarla manualmente', // COPY-GEN
    githubLabel: 'GitHub',
    emailLinkLabel: 'Escribir un correo', // COPY-GEN
    whatsappLabel: 'Escribir por WhatsApp', // COPY-GEN
    backToTop: 'Volver arriba', // COPY-GEN
  },
  xray: {
    title: 'Esta página',
    subtitle: 'Transparencia técnica',
    switchLegend: 'Voltear esta página para ver sus mediciones en vivo',
    outsideLine: 'Este sitio también tiene un lado de adentro.',
    outsideHint:
      'Gira esta pieza para ver cuánto tardó en cargar en tu dispositivo y revisar el código fuente.',
    insideHeading: 'Medido en tu dispositivo, ahora mismo.',
    lcpLabel: 'Tiempo hasta ver el contenido principal',
    transferLabel: 'Datos descargados',
    cachedLabel: 'Ya estaba guardada en tu dispositivo',
    fpsLabel: 'Cuadros por segundo de la escultura',
    sourceCodeCta: 'Ver código en GitHub',
  },
  caseStudy: {
    closeLabel: 'Cerrar', // COPY-GEN
    escHint: 'ESC para volver', // COPY-GEN
    yearLabel: 'Año', // COPY-GEN
    roleLabel: 'Rol', // COPY-GEN
    summaryLabel: 'Resumen', // COPY-GEN
    scopeLabel: 'Qué incluye', // COPY-GEN
    architectureLabel: 'Arquitectura', // COPY-GEN
    decisionsLabel: 'Decisiones técnicas', // COPY-GEN
    galleryLabel: 'Vista del sitio', // COPY-GEN
    stackLabel: 'Tecnologías', // COPY-GEN
    linksLabel: 'Enlaces', // COPY-GEN
    liveLinkLabel: 'Visitar sitio web', // COPY-GEN
    repositoryLinkLabel: 'Ver código en GitHub', // COPY-GEN
    nextWorkLabel: 'Siguiente proyecto', // COPY-GEN
    notFoundTitle: 'Proyecto no encontrado', // COPY-GEN
    notFoundBody: 'No existe ningún proyecto registrado con ese identificador.', // COPY-GEN
  },
};
