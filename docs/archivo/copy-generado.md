# Registro de Copy Generado (`COPY-GEN`) — `portfolio-art` v9.0

> **Regla `00-no-negociables.md` §1:** Todo texto redactado por el agente (microcopy editorial, etiquetas de navegación, descripciones breves de capítulos) lleva etiqueta `COPY-GEN` en código y queda inventariado aquí hasta aprobación o reemplazo por texto definitivo de Sebastian Mesa.

---

## Diccionarios Bilingües (`src/i18n/es.ts`, `src/i18n/en.ts`) y Contenidos Modulares (`src/content/`)

Los nombres propios (`Sebastian Mesa`, `Campus`, `Bonco S.A.S`), la ubicación (`Medellín, Colombia`), la disponibilidad (`Freelance / Full-time`), los canales permitidos (`sebasmesadev@gmail.com`, `@SebasMesa`, `@lefiamma`) y los hechos técnicos verificados de `src/content/projects.ts` **no** son `COPY-GEN`.

| Clave / Módulo | Ubicación | Texto `ES` (`COPY-GEN`) | Texto `EN` (`COPY-GEN`) |
| :--- | :--- | :--- | :--- |
| `htmlTitle` | `<title>` | `Sebastian Mesa · Desarrollador Full Stack` | `Sebastian Mesa · Full Stack Developer` |
| `skipToContent` | Accesibilidad | `Saltar al contenido principal` | `Skip to main content` |
| `header.contactAction` | Cabecera | `Contacto` | `Contact` |
| `sectionsMeta` (`navLabel`) | `ChapterDock` | `Inicio`, `Proyectos`, `Stack`, `Formación`, `Sobre mí`, `Contacto` | `Home`, `Projects`, `Stack`, `Education`, `About`, `Contact` |
| `cursor.*` | `OpticalCursor` | `Ver`, `Explorar`, `Ir al sitio`, `Copiar` | `View`, `Explore`, `Visit`, `Copy` |
| `hero.*` | Sección 01 (Portada blanca minimalista) | `Desarrollador Full Stack.` + `Construyo productos web completos, desde la base de datos hasta interfaces claras y memorables.` + CTA `Ver proyectos` (sin eyebrows, sin reloj, sin proyectos duplicados) | `Full Stack Developer.` + `I build complete web products, from database architecture to clear, memorable interfaces.` + `View projects` CTA (no eyebrows, no clock, no duplicate projects) |
| `works.*`, `campusWorkbench.*` & `boncoBlueprint.*` | Sección 02 & Portal | Índice limpio `Proyectos destacados` (1 línea por proyecto + `Ver proyecto`), mientras la vista interactiva de `Campus`, el desglose y captura de `Bonco S.A.S` y la arquitectura viven dentro del modal | Clean `Featured projects` editorial index (1 line per project + `View project`), moving `Campus` interactive workbench, `Bonco S.A.S` breakdown/screenshot, and architecture into the project portal |
| `craft.*` & `CRAFT_BANDS` | Sección 03 | `Stack técnico`, texto directo Full Stack y 4 bloques (`Frontend & Interfaces`, `Backend & Bases de datos`, `Arquitectura & Calidad`, `Automatización & APIs` con n8n, flujos JSON y APIs REST) | `Tech stack`, Full Stack copy and 4 expandable stack groups (`Frontend & Interfaces`, `Backend & Databases`, `Architecture & Quality`, `Automation & APIs`) |
| `education.*` & `EDUCATION_MILESTONES` | Sección 04 | `Formación académica`, etiquetas de estado (`En curso` / `Graduado`) y resúmenes breves sobre hechos verificados (`Universidad San José` 2025, `Pascual Bravo` Técnico de Software 2024, `Colegio Gilberto Alzate Avendaño` 2024) | `Academic journey`, status labels (`In progress` / `Completed` / `Graduated`), and brief factual summaries |
| `about.*` & `ABOUT_BLOCKS` | Sección 05 | `Sobre mí`, nota modular y dos bloques breves sobre arquitectura y código claro | `About me`, modular note and two concise engineering blocks |
| `contact.*` | Sección 06 | `¿Trabajamos juntos?`, `Copiar correo` / `¡Copiado!`, `Volver arriba` | `Let’s work together`, `Copy email` / `Copied!`, `Back to top` |
| `caseStudy.*` | `CaseStudyPortal` | `Cerrar`, `ESC para volver`, `Siguiente proyecto`, etiquetas estructurales | `Close`, `ESC to return`, `Next project`, section labels |
