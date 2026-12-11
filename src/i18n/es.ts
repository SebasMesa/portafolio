import type { Dictionary } from './types.ts';

/**
 * Diccionario principal en español (idioma por defecto).
 * Todo microcopy editorial generado lleva marca COPY-GEN y se registra en docs/copy-generado.md.
 */
export const ES_DICTIONARY: Dictionary = {
  localeCode: 'es',
  htmlTitle: 'Sebastian Mesa — Full Stack & Interfaces', // COPY-GEN
  skipToContent: 'Saltar al contenido principal', // COPY-GEN
  header: {
    brandName: 'Sebastian Mesa',
    languageSwitchLabel: 'Cambiar idioma', // COPY-GEN
    languageChangedTo: 'Idioma cambiado a español', // COPY-GEN
    contactAction: 'Contacto', // COPY-GEN
  },
  dock: {
    navAriaLabel: 'Capítulos del portafolio', // COPY-GEN
  },
  cursor: {
    open: 'Abrir', // COPY-GEN
    interact: 'Explorar', // COPY-GEN
    visit: 'Visitar', // COPY-GEN
    copy: 'Copiar', // COPY-GEN
  },
  hero: {
    firstName: 'SEBASTIAN',
    lastName: 'MESA',
    statement: 'Full Stack · Sistemas Web · Interfaces Interactivas', // COPY-GEN
    exploreCta: 'Explorar obra', // COPY-GEN
    locationLabel: 'Medellín, Colombia',
    coordinates: '6.2442° N · 75.5812° W',
    timeZoneLabel: 'Hora local', // COPY-GEN
    availabilityLabel: 'Freelance / Full-time',
  },
  works: {
    titleRegular: 'Obra', // COPY-GEN
    titleLight: 'seleccionada', // COPY-GEN
    openCaseStudy: 'Abrir caso completo', // COPY-GEN
    visitLive: 'Visitar sitio', // COPY-GEN
    featuredTag: 'Ingeniería principal', // COPY-GEN
    projectSwitcherLabel: 'Selector de proyectos exhibidos', // COPY-GEN
    campusWorkbench: {
      themeLight: 'Cámara clara',
      themeDark: 'Tinta fría',
      statusLabel: 'OKLCH en vivo', // COPY-GEN
      modeTopology: 'Topología', // COPY-GEN
      modeLiveEditor: 'Editor vivo', // COPY-GEN
      packagesHeading: 'Monorepo pnpm', // COPY-GEN
      topologyHint: 'Pulsa cualquier paquete para inspeccionar sus límites.', // COPY-GEN
      livePreviewLabel: 'Práctica interactiva · 10° y 11°', // COPY-GEN
      livePassBadge: 'Verificación aprobada', // COPY-GEN
      toggleLayoutLabel: 'Alternar Grid / Columna', // COPY-GEN
      lessons: [
        {
          id: 'semantic',
          label: '01 <main>',
          prompt: 'Estructura semántica accesible con cabecera, titular y región principal.', // COPY-GEN
          assertion: 'assertHtml("<main>") · PASS',
        },
        {
          id: 'grid',
          label: '02 CSS Grid',
          prompt: 'Retícula responsiva en navegador verificando propiedades computadas.', // COPY-GEN
          assertion: 'assertCss("display: grid") · PASS',
        },
        {
          id: 'oklch',
          label: '03 OKLCH',
          prompt: 'Contraste perceptual calibrado entre Cámara clara y Tinta fría.', // COPY-GEN
          assertion: 'assertContrast(>= 4.5:1) · PASS',
        },
      ],
    },
  },
  craft: {
    titleRegular: 'Oficio', // COPY-GEN
    titleLight: 'técnico', // COPY-GEN
    manifesto:
      'Arquitectura Full Stack desde el esquema de base de datos hasta el último fotograma en pantalla.', // COPY-GEN
    expandLabel: 'Ver detalle', // COPY-GEN
    collapseLabel: 'Ocultar', // COPY-GEN
  },
  about: {
    titleRegular: 'Sobre', // COPY-GEN
    titleLight: 'mí', // COPY-GEN
    coordinatesLabel: 'Coordenadas', // COPY-GEN
    extensionNote:
      'Arquitectura modular lista para seguir añadiendo capítulos sobre mi historia, notas y experimentos.', // COPY-GEN
  },
  contact: {
    titleRegular: 'Hablemos de', // COPY-GEN
    titleLight: 'proyectos', // COPY-GEN
    orbCopy: 'Copiar correo', // COPY-GEN
    orbCopied: '¡Copiado!', // COPY-GEN
    copyPrompt: 'Pulsa el orbe o el correo para copiar', // COPY-GEN
    copiedFeedback: 'sebasmesadev@gmail.com copiado al portapapeles', // COPY-GEN
    copyErrorFeedback: 'Selecciona la dirección para copiarla manualmente', // COPY-GEN
    githubLabel: 'GitHub',
    instagramLabel: 'Instagram',
    backToTop: 'Volver al inicio', // COPY-GEN
  },
  caseStudy: {
    closeLabel: 'Cerrar', // COPY-GEN
    escHint: 'Pulsa ESC para volver', // COPY-GEN
    yearLabel: 'Año', // COPY-GEN
    roleLabel: 'Rol', // COPY-GEN
    summaryLabel: 'Síntesis', // COPY-GEN
    scopeLabel: 'Alcance', // COPY-GEN
    architectureLabel: 'Arquitectura modular', // COPY-GEN
    decisionsLabel: 'Decisiones de ingeniería', // COPY-GEN
    galleryLabel: 'Registro visual', // COPY-GEN
    stackLabel: 'Tecnologías', // COPY-GEN
    linksLabel: 'Enlaces', // COPY-GEN
    liveLinkLabel: 'Visitar sitio en vivo', // COPY-GEN
    repositoryLinkLabel: 'Ver repositorio', // COPY-GEN
    nextWorkLabel: 'Siguiente obra', // COPY-GEN
    notFoundTitle: 'Obra no catalogada', // COPY-GEN
    notFoundBody: 'No existe ningún proyecto registrado bajo este identificador.', // COPY-GEN
  },
};
