# Registro de Copy Generado (`COPY-GEN`) — `portfolio-art`

> **Regla `00-no-negociables.md` §1:** Todo texto redactado por el agente (microcopy, etiquetas de navegación, descripciones provisionales o encabezados editoriales no provenientes literalmente de `legacy/`) debe etiquetarse `COPY-GEN` y mantenerse inventariado aquí hasta que el dueño lo apruebe o lo reemplace por texto definitivo.

---

## Estado Actual (Fase 2 — Diccionarios tipados `src/i18n/es.ts` y `src/i18n/en.ts`)

Todos los textos provisionales migraron del módulo de estudio de Fase 1 a los diccionarios bilingües `ES / EN`. Los nombres reales (`Sebastian Mesa`, `Campus`, `Bonco S.A.S`), la ubicación (`Medellín, Colombia`), la disponibilidad (`Freelance / Full-time`) y los canales permitidos (`sebasmesadev@gmail.com`, `@SebasMesa`, `@lefiamma`) son hechos verificados y **no** se etiquetan como `COPY-GEN`.

| ID de clave i18n | Estancia / Ubicación | Texto `ES` (`COPY-GEN`) | Texto `EN` (`COPY-GEN`) | Base factual |
| :--- | :--- | :--- | :--- | :--- |
| `htmlTitle` | Documento `<title>` | `Sebastian Mesa · Pabellón Arquitectónico Web` *(COPY-GEN)* | `Sebastian Mesa · Architectural Web Pavilion` *(COPY-GEN)* | Identidad de la obra arquitectónica |
| `skipToContent` | Cabecera accesible | `Saltar al recorrido editorial` *(COPY-GEN)* | `Skip to editorial narrative` *(COPY-GEN)* | Requisito WCAG 2.2 AA |
| `header.navAriaLabel` | `<nav>` cabecera | `Estancias del pabellón` *(COPY-GEN)* | `Pavilion rooms` *(COPY-GEN)* | Estructura espacial I–IV |
| `header.languageSwitchLabel` | Selector idioma | `Selector de idioma` *(COPY-GEN)* | `Language selector` *(COPY-GEN)* | Bilingüismo nativo ES/EN |
| `header.languageChangedTo` | Región `aria-live` | `Idioma cambiado a español` *(COPY-GEN)* | `Language switched to English` *(COPY-GEN)* | Retroalimentación accesible |
| `header.audioToggle` | Botón cabecera | `Acústica del recinto` *(COPY-GEN)* | `Room acoustics` *(COPY-GEN)* | Ranura reservada para Fase 4 |
| `header.audioDisabledNote` | Tooltip / ARIA | `En silencio por defecto` *(COPY-GEN)* | `Muted by default` *(COPY-GEN)* | Política sin autoplay sonoro |
| `rooms.I` | Navegación `01` | `Umbral` · `Umbral Solar` *(COPY-GEN)* | `Threshold` · `Solar Threshold` *(COPY-GEN)* | Arquitectura Estancia I |
| `rooms.II` | Navegación `02` | `Galería` · `Galería del Estanque` *(COPY-GEN)* | `Gallery` · `Basin Gallery` *(COPY-GEN)* | Arquitectura Estancia II |
| `rooms.III` | Navegación `03` | `Oficio` · `Muro de Caliza` *(COPY-GEN)* | `Craft` · `Limestone Wall` *(COPY-GEN)* | Arquitectura Estancia III |
| `rooms.IV` | Navegación `04` | `Patinillo` · `Patinillo de Contacto` *(COPY-GEN)* | `Patio` · `Contact Patio` *(COPY-GEN)* | Arquitectura Estancia IV |
| `threshold.eyebrow` | Estancia I | `Sebastian Mesa · Arquitectura Web` *(COPY-GEN)* | `Sebastian Mesa · Web Architecture` *(COPY-GEN)* | Nombre oficial + oficio Full Stack |
| `threshold.headline` | Estancia I | `Sistemas digitales pensados con rigor estructural y oficio visual.` *(COPY-GEN)* | `Digital systems shaped with structural rigor and visual craft.` *(COPY-GEN)* | Síntesis conceptual sin clichés |
| `threshold.cta` | Estancia I | `Recorrer el estanque` *(COPY-GEN)* | `Enter the basin` *(COPY-GEN)* | Desplazamiento a Estancia II |
| `threshold.waterPromptActive` | Estancia I — Pie táctil | `Desplaza el cursor o pulsa sobre el agua` *(COPY-GEN)* | `Move cursor or tap over the water` *(COPY-GEN)* | Indicación de ondas en vivo |
| `threshold.waterPromptReduced` | Estancia I — Pie accesible | `Movimiento reducido activo` *(COPY-GEN)* | `Reduced motion active` *(COPY-GEN)* | Estado `prefers-reduced-motion` |
| `gallery.eyebrow` / `heading` | Estancia II | `Estancia II · Galería del Estanque` / `Obra seleccionada` *(COPY-GEN)* | `Room II · Basin Gallery` / `Selected work` *(COPY-GEN)* | Curaduría `Campus` + `Bonco S.A.S` |
| `gallery.baySelectorLabel` | Estancia II — Grupo | `Selección de vanos en galería` *(COPY-GEN)* | `Gallery bay selection` *(COPY-GEN)* | Navegación accesible entre vanos |
| `gallery.featuredBadge` | Estancia II — Campus | `Pabellón principal` *(COPY-GEN)* | `Main pavilion` *(COPY-GEN)* | Propiedad `featured: true` |
| `gallery.modularBadge` | Estancia II — Bonco/+N | `Vano modular` *(COPY-GEN)* | `Modular bay` *(COPY-GEN)* | Distribución longitudinal |
| `gallery.openProject` | Estancia II — Disparador | `Abrir expediente` *(COPY-GEN)* | `Open dossier` *(COPY-GEN)* | Enlace accesible `#obra/<slug>` |
| `gallery.ctaNext` | Estancia II — Siguiente | `Ir a Muro de Caliza` *(COPY-GEN)* | `Continue to Limestone Wall` *(COPY-GEN)* | Paso a Estancia III |
| `craft.eyebrow` / `heading` | Estancia III | `Estancia III · Oficio` / `Materia y oficio` *(COPY-GEN)* | `Room III · Practice` / `Craft & practice` *(COPY-GEN)* | Encabezado de perfil sobrio |
| `craft.summary` | Estancia III — Resumen | `Desarrollo Full Stack centrado en interfaces claras y arquitecturas web sostenibles.` *(COPY-GEN)* | `Full Stack engineering focused on clear interfaces and maintainable web architectures.` *(COPY-GEN)* | Basado en `legacy/About.jsx:4652-4653` |
| `craft.practiceLabel` / `locationLabel` / `availabilityLabel` | Estancia III — Etiquetas | `Enfoque` / `Ubicación` / `Disponibilidad` *(COPY-GEN)* | `Practice` / `Location` / `Availability` *(COPY-GEN)* | Rótulos tabulares de ficha |
| `craft.ctaNext` | Estancia III — Siguiente | `Ir al patinillo` *(COPY-GEN)* | `Continue to patio` *(COPY-GEN)* | Paso a Estancia IV |
| `contact.eyebrow` / `heading` | Estancia IV | `Estancia IV · Patinillo al Ocaso` / `Conversación directa` *(COPY-GEN)* | `Room IV · Dusk Contact Patio` / `Direct inquiry` *(COPY-GEN)* | Cierre directo sin formularios falsos |
| `contact.emailLabel` / `returnTop` | Estancia IV | `Correo` / `Volver al umbral` *(COPY-GEN)* | `Email` / `Return to threshold` *(COPY-GEN)* | Retorno accesible y enlace directo |

---

## Reservadas para Fase 3 (cuando ingresen `<ProjectDossier />` y copia en 1 clic)
- `gallery.campusPendingNote` (`Expediente técnico en documentación.` / `Technical dossier under documentation.`)
- `contact.copyEmail` / `contact.copiedToast` (`Copiar correo` / `Correo copiado al portapapeles`)
- `dossier.close` (`Volver a la galería` / `Return to gallery`)
