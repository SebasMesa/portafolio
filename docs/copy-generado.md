# Registro de Copy Generado (`COPY-GEN`) — `portfolio-art` v5.6

> **Regla `00-no-negociables.md` §1:** Todo texto redactado por el agente (microcopy editorial, etiquetas de navegación, descripciones breves de capítulos) lleva etiqueta `COPY-GEN` en código y queda inventariado aquí hasta aprobación o reemplazo por texto definitivo de Sebastian Mesa.

---

## Diccionarios Bilingües (`src/i18n/es.ts`, `src/i18n/en.ts`) y Contenidos Modulares (`src/content/`)

Los nombres propios (`Sebastian Mesa`, `Campus`, `Bonco S.A.S`), la ubicación (`Medellín, Colombia`), la disponibilidad (`Freelance / Full-time`), los canales permitidos (`sebasmesadev@gmail.com`, `@SebasMesa`, `@lefiamma`) y los hechos técnicos verificados de `src/content/projects.ts` **no** son `COPY-GEN`.

| Clave / Módulo | Ubicación | Texto `ES` (`COPY-GEN`) | Texto `EN` (`COPY-GEN`) |
| :--- | :--- | :--- | :--- |
| `htmlTitle` | `<title>` | `Sebastian Mesa — Desarrollador Full Stack` | `Sebastian Mesa — Full Stack Developer` |
| `skipToContent` | Accesibilidad | `Saltar al contenido principal` | `Skip to main content` |
| `header.contactAction` | Cabecera | `Contacto` | `Contact` |
| `sectionsMeta` (`navLabel`) | `ChapterDock` | `Inicio`, `Proyectos`, `Stack`, `Sobre mí`, `Contacto` | `Home`, `Projects`, `Stack`, `About`, `Contact` |
| `cursor.*` | `OpticalCursor` | `Ver`, `Explorar`, `Ir al sitio`, `Copiar` | `View`, `Explore`, `Visit`, `Copy` |
| `hero.statement` / `exploreCta` | Sección 01 | `Desarrollador Full Stack · Aplicaciones web, arquitectura e interfaces interactivas`, `Ver proyectos` | `Full Stack Developer · Web apps, architecture, and interactive interfaces`, `View projects` |
| `works.*`, `campusWorkbench.*` & `boncoBlueprint.*` | Sección 02 | `Proyectos destacados`, `Ver detalles`, vista clara `Cómo funciona` / `Cómo está hecho` de `Campus` (sin temas internos ni jerga de terminal) y filas editoriales `Bonco S.A.S` | `Featured projects`, `View details`, plain-language `How it works` / `Under the hood` stages for `Campus` and editorial ledger rows for `Bonco S.A.S` |
| `craft.*` & `CRAFT_BANDS` | Sección 03 | `Stack técnico`, texto directo Full Stack y 3 bloques (`Frontend & Interfaces`, `Backend & Bases de datos`, `Arquitectura & Calidad`) | `Tech stack`, Full Stack copy and 3 expandable stack groups |
| `about.*` & `ABOUT_BLOCKS` | Sección 04 | `Sobre mí`, nota modular y dos bloques breves sobre arquitectura y código claro | `About me`, modular note and two concise engineering blocks |
| `contact.*` | Sección 05 | `¿Trabajamos juntos?`, `Copiar correo` / `¡Copiado!`, `Volver arriba` | `Let’s work together`, `Copy email` / `Copied!`, `Back to top` |
| `caseStudy.*` | `CaseStudyPortal` | `Cerrar`, `ESC para volver`, `Siguiente proyecto`, etiquetas estructurales | `Close`, `ESC to return`, `Next project`, section labels |
