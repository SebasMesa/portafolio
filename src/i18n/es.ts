import type { Dictionary } from './types.ts';

/**
 * Diccionario principal en español (idioma por defecto).
 * Todo microcopy editorial generado lleva marca COPY-GEN y se registra en docs/copy-generado.md.
 */
export const ES_DICTIONARY: Dictionary = {
  localeCode: 'es',
  htmlTitle: 'Sebastian Mesa — Desarrollador Full Stack', // COPY-GEN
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
    statement: 'Desarrollador Full Stack · Aplicaciones web, arquitectura e interfaces interactivas', // COPY-GEN
    exploreCta: 'Ver proyectos', // COPY-GEN
    locationLabel: 'Medellín, Colombia',
    timeZoneLabel: 'Hora local', // COPY-GEN
    availabilityLabel: 'Freelance / Full-time',
  },
  works: {
    titleRegular: 'Proyectos', // COPY-GEN
    titleLight: 'destacados', // COPY-GEN
    openCaseStudy: 'Ver detalles', // COPY-GEN
    visitLive: 'Ir al sitio', // COPY-GEN
    featuredTag: 'Proyecto principal', // COPY-GEN
    projectSwitcherLabel: 'Selector de proyectos', // COPY-GEN
    campusWorkbench: {
      themeLight: 'Cámara clara',
      themeDark: 'Tinta fría',
      statusLabel: 'OKLCH en vivo', // COPY-GEN
      modeTopology: 'Módulos', // COPY-GEN
      modeLiveEditor: 'Editor', // COPY-GEN
      packagesHeading: 'Monorepo pnpm', // COPY-GEN
      topologyHint: 'Selecciona un paquete para ver qué resuelve.', // COPY-GEN
      livePreviewLabel: 'Práctica interactiva · 10° y 11°', // COPY-GEN
      livePassBadge: 'Pruebas OK', // COPY-GEN
      toggleLayoutLabel: 'Alternar Grid / Columna', // COPY-GEN
      lessons: [
        {
          id: 'semantic',
          label: '01 <main>',
          prompt: 'Estructura HTML semántica con cabecera, titular y contenido principal.', // COPY-GEN
          assertion: 'assertHtml("<main>") · PASS',
        },
        {
          id: 'grid',
          label: '02 CSS Grid',
          prompt: 'Retícula responsiva verificada directo sobre estilos computados.', // COPY-GEN
          assertion: 'assertCss("display: grid") · PASS',
        },
        {
          id: 'oklch',
          label: '03 OKLCH',
          prompt: 'Contraste calibrado entre los temas Cámara clara y Tinta fría.', // COPY-GEN
          assertion: 'assertContrast(>= 4.5:1) · PASS',
        },
      ],
    },
    boncoBlueprint: {
      statusLabel: 'Producción · bonco.com.co', // COPY-GEN
      layersHeading: 'Arquitectura web', // COPY-GEN
      detailsHint: 'La captura del sitio se muestra al ver detalles', // COPY-GEN
      layers: [
        {
          id: 'frontend',
          label: '01 Interfaz',
          tech: 'TailwindCSS',
          description:
            'Presentación responsiva del catálogo textil de moda íntima pensada para navegar colecciones de forma fluida.', // COPY-GEN
          snippet: `<section class="catalog-grid">\n  <!-- Colecciones textiles responsivas -->\n  <article>Bonco S.A.S</article>\n</section>`,
        },
        {
          id: 'backend',
          label: '02 Servidor',
          tech: 'PHP',
          description:
            'Lógica de servidor encargada de renderizar vistas del catálogo de productos y estructurar cada colección.', // COPY-GEN
          snippet: `<?php\n// Renderizado dinámico del catálogo\n$collections = $catalog->getActive();`,
        },
        {
          id: 'database',
          label: '03 Datos',
          tech: 'MySQL',
          description:
            'Almacenamiento relacional de productos, categorías y fichas del catálogo comercial de Bonco S.A.S.', // COPY-GEN
          snippet: `SELECT id, name, category\nFROM products\nWHERE published = 1;`,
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
