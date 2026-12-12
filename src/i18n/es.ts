import type { Dictionary } from './types.ts';

/**
 * Diccionario principal en español (idioma por defecto).
 * Todo microcopy editorial generado lleva marca COPY-GEN y se registra en docs/copy-generado.md.
 */
export const ES_DICTIONARY: Dictionary = {
  localeCode: 'es',
  htmlTitle: 'Sebastian Mesa · Desarrollador Full Stack', // COPY-GEN
  skipToContent: 'Saltar al contenido principal', // COPY-GEN
  header: {
    brandName: 'Sebastian Mesa',
    languageSwitchLabel: 'Cambiar idioma', // COPY-GEN
    languageChangedTo: 'Idioma cambiado a español', // COPY-GEN
    contactAction: 'Contacto', // COPY-GEN
  },
  dock: {
    navAriaLabel: 'Secciones del portafolio', // COPY-GEN
  },
  cursor: {
    open: 'Ver', // COPY-GEN
    interact: 'Explorar', // COPY-GEN
    visit: 'Ir al sitio', // COPY-GEN
    copy: 'Copiar', // COPY-GEN
  },
  hero: {
    firstName: 'Sebastian',
    lastName: 'Mesa',
    roleBadge: 'Desarrollador Full Stack', // COPY-GEN
    headline: 'Construyo productos web completos, rápidos y listos para producción.', // COPY-GEN
    statement:
      'Uno arquitectura de datos sólida con interfaces claras e interactivas que cualquier persona entiende y disfruta usar.', // COPY-GEN
    exploreCta: 'Ver proyectos', // COPY-GEN
    contactCta: 'Contactar', // COPY-GEN
    specialtyLabel: 'Enfoque técnico', // COPY-GEN
    specialtyValue: 'Frontend, Backend & Bases de datos', // COPY-GEN
    specialtyStack: 'React · Next.js · TypeScript · PostgreSQL · PHP', // COPY-GEN
    projectsLabel: 'Proyectos recientes', // COPY-GEN
    locationLabel: 'Medellín, Colombia',
    timeZoneLabel: 'Hora local', // COPY-GEN
    availabilityLabel: 'Freelance / Full-time',
  },
  works: {
    titleRegular: 'Proyectos', // COPY-GEN
    titleLight: 'destacados', // COPY-GEN
    openCaseStudy: 'Ver proyecto', // COPY-GEN
    visitLive: 'Ir al sitio', // COPY-GEN
    featuredTag: 'Proyecto principal', // COPY-GEN
    projectSwitcherLabel: 'Selector de proyectos', // COPY-GEN
    stackNoteLabel: 'Tecnologías utilizadas', // COPY-GEN
    indexHint: 'Selecciona un proyecto para explorar cómo funciona por dentro.', // COPY-GEN
    shortSummaries: {
      campus:
        'Plataforma interactiva para aprender programación web escribiendo código real en el navegador.', // COPY-GEN
      bonco: 'Catálogo web y presencia digital para exhibir colecciones textiles.', // COPY-GEN
    },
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
      statusLabel: 'Bonco S.A.S · Sitio web en vivo', // COPY-GEN
      layersHeading: 'Cómo funciona el sitio', // COPY-GEN
      flowHint: 'Recorre cada parte para ver qué resuelve en bonco.com.co:', // COPY-GEN
      detailsHint: 'La captura real del sitio se abre al ver detalles', // COPY-GEN
      layers: [
        {
          id: 'frontend',
          index: '01',
          label: 'Imagen y catálogo visual',
          tech: 'TailwindCSS',
          description:
            'Diseño limpio y adaptable a cualquier pantalla para mostrar colecciones textiles de moda íntima de forma ordenada y atractiva.', // COPY-GEN
        },
        {
          id: 'backend',
          index: '02',
          label: 'Construcción de cada página',
          tech: 'PHP',
          description:
            'Se encarga de armar dinámicamente las vistas de cada colección para que todo cargue con claridad y rapidez.', // COPY-GEN
        },
        {
          id: 'database',
          index: '03',
          label: 'Catálogo organizado',
          tech: 'MySQL',
          description:
            'Base de datos donde se guardan y estructuran los productos y categorías comerciales de Bonco S.A.S.', // COPY-GEN
        },
      ],
    },
  },
  craft: {
    titleRegular: 'Stack', // COPY-GEN
    titleLight: 'técnico', // COPY-GEN
    manifesto:
      'Desarrollo Full Stack de punta a punta: desde el diseño de bases de datos hasta interfaces rápidas y bien cuidadas.', // COPY-GEN
    expandLabel: 'Ver más', // COPY-GEN
    collapseLabel: 'Ocultar', // COPY-GEN
  },
  about: {
    titleRegular: 'Sobre', // COPY-GEN
    titleLight: 'mí', // COPY-GEN
    extensionNote:
      'Estructura modular lista para ir sumando más proyectos, notas técnicas y experimentos.', // COPY-GEN
  },
  contact: {
    titleRegular: '¿Trabajamos', // COPY-GEN
    titleLight: 'juntos?', // COPY-GEN
    orbCopy: 'Copiar correo', // COPY-GEN
    orbCopied: '¡Copiado!', // COPY-GEN
    orbCopiedAgain: '¡Otra vez!', // COPY-GEN
    orbCopiedThird: '¡Listo ya! :)', // COPY-GEN
    copyPrompt: 'Haz clic en el botón o en el correo para copiarlo', // COPY-GEN
    copiedFeedback: 'sebasmesadev@gmail.com copiado al portapapeles', // COPY-GEN
    copyErrorFeedback: 'Selecciona la dirección para copiarla manualmente', // COPY-GEN
    githubLabel: 'GitHub',
    instagramLabel: 'Instagram',
    backToTop: 'Volver arriba', // COPY-GEN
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
