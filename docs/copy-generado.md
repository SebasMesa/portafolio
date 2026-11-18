# Registro de Copy Generado (`COPY-GEN`) — `portfolio-art`

> **Regla `00-no-negociables.md` §1:** Todo texto redactado por el agente (microcopy, etiquetas de navegación, descripciones provisionales o encabezados editoriales no provenientes literalmente de `legacy/`) debe etiquetarse `COPY-GEN` y mantenerse inventariado aquí hasta que el dueño lo apruebe o lo reemplace por texto definitivo.

---

## Estado Actual (Fase 3 — Diccionarios tipados `src/i18n/es.ts`, `src/i18n/en.ts` y lámina `<ProjectDossier />`)

Todos los textos de interfaz viven en los diccionarios bilingües `ES / EN`. Los nombres reales (`Sebastian Mesa`, `Campus`, `Bonco S.A.S`), la ubicación (`Medellín, Colombia`), la disponibilidad (`Freelance / Full-time`), los canales permitidos (`sebasmesadev@gmail.com`, `@SebasMesa`, `@lefiamma`) y los hechos técnicos/funcionales de [`blueprint/BLUEPRINT-PORTFOLIO-ART.md`](../blueprint/BLUEPRINT-PORTFOLIO-ART.md) §6 son datos verificados y **no** se etiquetan como `COPY-GEN` (las versiones en inglés de `src/content/projects.ts` son traducciones fieles de dichos hechos verificados).

| ID de clave i18n | Estancia / Ubicación | Texto `ES` (`COPY-GEN`) | Texto `EN` (`COPY-GEN`) | Base factual |
| :--- | :--- | :--- | :--- | :--- |
| `htmlTitle` | Documento `<title>` | `Sebastian Mesa · Pabellón Arquitectónico Web` *(COPY-GEN)* | `Sebastian Mesa · Architectural Web Pavilion` *(COPY-GEN)* | Identidad de la obra arquitectónica |
| `skipToContent` | Cabecera accesible | `Saltar al recorrido editorial` *(COPY-GEN)* | `Skip to editorial narrative` *(COPY-GEN)* | Requisito WCAG 2.2 AA |
| `header.navAriaLabel` | `<nav>` cabecera | `Estancias del pabellón` *(COPY-GEN)* | `Pavilion rooms` *(COPY-GEN)* | Estructura espacial I–IV |
| `header.languageSwitchLabel` | Selector idioma | `Selector de idioma` *(COPY-GEN)* | `Language selector` *(COPY-GEN)* | Bilingüismo nativo ES/EN |
| `header.languageChangedTo` | Región `aria-live` | `Idioma cambiado a español` *(COPY-GEN)* | `Language switched to English` *(COPY-GEN)* | Retroalimentación accesible |
| `header.audioToggle` | Botón cabecera | `Acústica del recinto` *(COPY-GEN)* | `Room acoustics` *(COPY-GEN)* | Control interactivo Web Audio API (muted por defecto) |
| `header.audioActiveState` / `audioMutedState` / `audioReducedNote` | Cabecera `aria-label` / `title` | `Activa` / `En silencio` / `Desactivada por movimiento reducido` *(COPY-GEN)* | `Active` / `Muted` / `Disabled by reduced motion` *(COPY-GEN)* | Estado accesible del motor de acústica procedural |
| `header.audioEnabledAnnouncement` / `audioMutedAnnouncement` / `audioReducedAnnouncement` | Cabecera `role="status"` (`aria-live`) | `Acústica generativa del recinto activada` / `Acústica del recinto silenciada` / `Acústica desactivada por preferencia de movimiento reducido` *(COPY-GEN)* | `Generative room acoustics enabled` / `Room acoustics muted` / `Room acoustics disabled while reduced motion is active` *(COPY-GEN)* | Anuncios accesibles al alternar el audio |
| `rooms.I` | Navegación `01` | `Umbral` · `Umbral de Luz Filtrada` *(COPY-GEN)* | `Threshold` · `Filtered Light Threshold` *(COPY-GEN)* | Arquitectura Estancia I (`v2.0`) |
| `rooms.II` | Navegación `02` | `Espejo` · `Sala del Espejo y los Monolitos` *(COPY-GEN)* | `Mirror` · `Mirror & Monolith Chamber` *(COPY-GEN)* | Arquitectura Estancia II (`v2.0`) |
| `rooms.III` | Navegación `03` | `Caliza` · `Muro de Caliza y Materia` *(COPY-GEN)* | `Limestone` · `Limestone & Craft Wall` *(COPY-GEN)* | Arquitectura Estancia III (`v2.0`) |
| `rooms.IV` | Navegación `04` | `Ocaso` · `Patio del Ocaso` *(COPY-GEN)* | `Dusk` · `Dusk Patio` *(COPY-GEN)* | Arquitectura Estancia IV (`v2.0`) |
| `threshold.eyebrow` | Estancia I | `Sebastian Mesa · Arquitectura Web` *(COPY-GEN)* | `Sebastian Mesa · Web Architecture` *(COPY-GEN)* | Nombre oficial + oficio Full Stack |
| `threshold.headline` | Estancia I | `Sistemas digitales pensados con rigor estructural y oficio visual.` *(COPY-GEN)* | `Digital systems shaped with structural rigor and visual craft.` *(COPY-GEN)* | Síntesis conceptual sin clichés |
| `threshold.cta` | Estancia I | `Explorar la sala` *(COPY-GEN)* | `Enter the chamber` *(COPY-GEN)* | Desplazamiento a Estancia II |
| `threshold.waterPromptActive` | Estancia I — Pie táctil | `Desplaza el cursor o pulsa sobre el espejo de agua` *(COPY-GEN)* | `Move cursor or tap over the water mirror` *(COPY-GEN)* | Indicación de ondas en vivo |
| `threshold.waterPromptReduced` | Estancia I — Pie accesible | `Movimiento reducido activo` *(COPY-GEN)* | `Reduced motion active` *(COPY-GEN)* | Estado `prefers-reduced-motion` |
| `gallery.eyebrow` / `heading` | Estancia II | `Estancia II · Sala del Espejo y los Monolitos` / `Obra seleccionada` *(COPY-GEN)* | `Room II · Mirror & Monolith Chamber` / `Selected work` *(COPY-GEN)* | Curaduría `Campus` + `Bonco S.A.S` |
| `gallery.baySelectorLabel` | Estancia II — Grupo | `Selección de monolitos en galería` *(COPY-GEN)* | `Gallery monolith selection` *(COPY-GEN)* | Navegación accesible entre estelas |
| `gallery.featuredBadge` | Estancia II — Campus | `Monolito principal` *(COPY-GEN)* | `Primary monolith` *(COPY-GEN)* | Propiedad `featured: true` |
| `gallery.modularBadge` | Estancia II — Bonco/+N | `Estela modular` *(COPY-GEN)* | `Modular stele` *(COPY-GEN)* | Distribución longitudinal |
| `gallery.openProject` | Estancia II — Disparador | `Abrir expediente` *(COPY-GEN)* | `Open dossier` *(COPY-GEN)* | Enlace accesible `#obra/<slug>` |
| `gallery.ctaNext` | Estancia II — Siguiente | `Ir a Muro de Caliza` *(COPY-GEN)* | `Continue to Limestone Wall` *(COPY-GEN)* | Paso a Estancia III |
| `craft.eyebrow` / `heading` | Estancia III | `Estancia III · Caliza y Materia` / `Materia y oficio` *(COPY-GEN)* | `Room III · Limestone & Craft` / `Craft & practice` *(COPY-GEN)* | Encabezado de perfil sobrio |
| `craft.summary` | Estancia III — Resumen | `Desarrollo Full Stack centrado en interfaces claras y arquitecturas web sostenibles.` *(COPY-GEN)* | `Full Stack engineering focused on clear interfaces and maintainable web architectures.` *(COPY-GEN)* | Basado en `legacy/About.jsx:4652-4653` |
| `craft.practiceLabel` / `locationLabel` / `availabilityLabel` | Estancia III — Etiquetas | `Enfoque` / `Ubicación` / `Disponibilidad` *(COPY-GEN)* | `Practice` / `Location` / `Availability` *(COPY-GEN)* | Rótulos tabulares de ficha |
| `craft.ctaNext` | Estancia III — Siguiente | `Ir al patio del ocaso` *(COPY-GEN)* | `Continue to dusk patio` *(COPY-GEN)* | Paso a Estancia IV |
| `contact.eyebrow` / `heading` | Estancia IV | `Estancia IV · Patio del Ocaso` / `Conversación directa` *(COPY-GEN)* | `Room IV · Dusk Patio` / `Direct inquiry` *(COPY-GEN)* | Cierre directo sin formularios falsos |
| `contact.emailLabel` / `returnTop` | Estancia IV | `Correo` / `Volver al umbral` *(COPY-GEN)* | `Email` / `Return to threshold` *(COPY-GEN)* | Retorno accesible y enlace directo |
| `contact.copyEmailLabel` | Estancia IV — Botón copia | `Copiar correo` *(COPY-GEN)* | `Copy email` *(COPY-GEN)* | Acción explícita en 1 clic |
| `contact.emailCopiedFeedback` / `emailCopyErrorFeedback` | Estancia IV — `aria-live` | `Correo copiado al portapapeles` / `No se pudo copiar automáticamente` *(COPY-GEN)* | `Email copied to clipboard` / `Could not copy automatically` *(COPY-GEN)* | Retroalimentación accesible `role="status"` |
| `dossier.closeLabel` | `<ProjectDossier />` | `Volver a la galería` *(COPY-GEN)* | `Return to gallery` *(COPY-GEN)* | Regreso a Estancia II |
| `dossier.*` (rótulos de ficha) | `<ProjectDossier />` | `Síntesis`, `Alcance y flujo formativo`, `Arquitectura modular`, `Decisiones de ingeniería`, `Registro visual`, `Tecnologías`, `Acceso externo`, `Visitar sitio en vivo`, `Ver repositorio`, `Pabellón principal · Expediente`, `Vano modular · Expediente` *(COPY-GEN)* | `Overview`, `Scope & learning flow`, `Modular architecture`, `Engineering decisions`, `Visual record`, `Stack`, `External links`, `Visit live site`, `View repository`, `Main pavilion · Dossier`, `Modular bay · Dossier` *(COPY-GEN)* | Etiquetas estructurales bilingües |
| `bayMediaCatalog` (`Campus` placa 3D) | Estancia II — Canvas 3D | `01 · PABELLÓN PRINCIPAL · ESTANCIA II` · `Expediente técnico · #obra/campus` | `01 · MAIN PAVILION · ROOM II` · `Technical dossier · #obra/campus` | Placa bilingüe dinámica en `<canvas>` mientras llega captura real |
