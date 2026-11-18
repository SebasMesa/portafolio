import type { Dictionary } from './types.ts';

/**
 * Diccionario principal en espanol (idioma por defecto).
 * Todo microcopy editorial generado por agente lleva etiqueta COPY-GEN y esta listado en docs/copy-generado.md.
 */
export const ES_DICTIONARY: Dictionary = {
  localeCode: 'es',
  htmlTitle: 'Sebastian Mesa · Pabellón Arquitectónico Web', // COPY-GEN
  skipToContent: 'Saltar al recorrido editorial', // COPY-GEN
  header: {
    brandName: 'Sebastian Mesa',
    navAriaLabel: 'Estancias del pabellón', // COPY-GEN
    languageSwitchLabel: 'Selector de idioma', // COPY-GEN
    languageChangedTo: 'Idioma cambiado a español', // COPY-GEN
    audioToggle: 'Acústica del recinto', // COPY-GEN
    audioActiveState: 'Activa', // COPY-GEN
    audioMutedState: 'En silencio', // COPY-GEN
    audioReducedNote: 'Desactivada por movimiento reducido', // COPY-GEN
    audioEnabledAnnouncement: 'Acústica generativa del recinto activada', // COPY-GEN
    audioMutedAnnouncement: 'Acústica del recinto silenciada', // COPY-GEN
    audioReducedAnnouncement: 'Acústica desactivada por preferencia de movimiento reducido', // COPY-GEN
  },
  rooms: {
    I: {
      index: '01',
      shortLabel: 'Umbral', // COPY-GEN
      fullTitle: 'Umbral de Luz Filtrada', // COPY-GEN
    },
    II: {
      index: '02',
      shortLabel: 'Espejo', // COPY-GEN
      fullTitle: 'Sala del Espejo y los Monolitos', // COPY-GEN
    },
    III: {
      index: '03',
      shortLabel: 'Caliza', // COPY-GEN
      fullTitle: 'Muro de Caliza y Materia', // COPY-GEN
    },
    IV: {
      index: '04',
      shortLabel: 'Ocaso', // COPY-GEN
      fullTitle: 'Patio del Ocaso', // COPY-GEN
    },
  },
  threshold: {
    eyebrow: 'Sebastian Mesa · Arquitectura Web', // COPY-GEN
    firstName: 'Sebastian',
    lastName: 'Mesa',
    headline: 'Sistemas digitales pensados con rigor estructural y oficio visual.', // COPY-GEN
    location: 'Medellín, Colombia',
    cta: 'Explorar la sala', // COPY-GEN
    waterPromptActive: 'Desplaza el cursor o pulsa sobre el espejo de agua', // COPY-GEN
    waterPromptReduced: 'Movimiento reducido activo', // COPY-GEN
  },
  gallery: {
    eyebrow: 'Estancia II · Sala del Espejo y los Monolitos', // COPY-GEN
    heading: 'Obra seleccionada', // COPY-GEN
    baySelectorLabel: 'Selección de monolitos en galería', // COPY-GEN
    featuredBadge: 'Monolito principal', // COPY-GEN
    modularBadge: 'Estela modular', // COPY-GEN
    openProject: 'Abrir expediente', // COPY-GEN
    ctaNext: 'Ir a Muro de Caliza', // COPY-GEN
  },
  craft: {
    eyebrow: 'Estancia III · Caliza y Materia', // COPY-GEN
    heading: 'Materia y oficio', // COPY-GEN
    summary:
      'Desarrollo Full Stack centrado en interfaces claras y arquitecturas web sostenibles.', // COPY-GEN
    practiceLabel: 'Enfoque', // COPY-GEN
    practiceValue: 'Desarrollo Full Stack · React, Node.js y arquitectura web',
    locationLabel: 'Ubicación', // COPY-GEN
    locationValue: 'Medellín, Colombia',
    availabilityLabel: 'Disponibilidad', // COPY-GEN
    availabilityValue: 'Freelance / Full-time',
    ctaNext: 'Ir al patio del ocaso', // COPY-GEN
  },
  contact: {
    eyebrow: 'Estancia IV · Patio del Ocaso', // COPY-GEN
    heading: 'Conversación directa', // COPY-GEN
    emailLabel: 'Correo', // COPY-GEN
    copyEmailLabel: 'Copiar correo', // COPY-GEN
    emailCopiedFeedback: 'Correo copiado al portapapeles', // COPY-GEN
    emailCopyErrorFeedback: 'No se pudo copiar automáticamente', // COPY-GEN
    githubLabel: 'GitHub',
    instagramLabel: 'Instagram',
    returnTop: 'Volver al umbral', // COPY-GEN
  },
  dossier: {
    closeLabel: 'Volver a la galería', // COPY-GEN
    yearLabel: 'Año', // COPY-GEN
    roleLabel: 'Rol', // COPY-GEN
    summaryLabel: 'Síntesis', // COPY-GEN
    scopeLabel: 'Alcance y flujo formativo', // COPY-GEN
    architectureLabel: 'Arquitectura modular', // COPY-GEN
    decisionsLabel: 'Decisiones de ingeniería', // COPY-GEN
    galleryLabel: 'Registro visual', // COPY-GEN
    stackLabel: 'Tecnologías', // COPY-GEN
    linksLabel: 'Acceso externo', // COPY-GEN
    liveLinkLabel: 'Visitar sitio en vivo', // COPY-GEN
    repositoryLinkLabel: 'Ver repositorio', // COPY-GEN
    featuredTag: 'Pabellón principal · Expediente', // COPY-GEN
    modularTag: 'Vano modular · Expediente', // COPY-GEN
    notFoundTitle: 'Obra no catalogada', // COPY-GEN
    notFoundBody: 'No existe ningún proyecto publicado bajo este identificador.', // COPY-GEN
  },
};
