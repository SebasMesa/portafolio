# Registro de Copy Generado (`COPY-GEN`) — `portfolio-art` v7.0

> **Regla `00-no-negociables.md` §1:** Todo texto redactado por el agente (microcopy editorial, etiquetas de navegación, descripciones breves de capítulos) lleva etiqueta `COPY-GEN` en código y queda inventariado aquí hasta aprobación o reemplazo por texto definitivo de Sebastian Mesa.

---

## Diccionarios Bilingües (`src/i18n/es.ts`, `src/i18n/en.ts`) y Contenidos Modulares (`src/content/`)

Los nombres propios (`Sebastian Mesa`, `Campus`, `Bonco S.A.S`), la ubicación (`Medellín, Colombia`), la disponibilidad (`Freelance / Full-time`), los canales permitidos (`sebasmesadev@gmail.com`, `@SebasMesa`, `@lefiamma`) y los hechos técnicos verificados de `src/content/projects.ts` **no** son `COPY-GEN`.

| Clave / Módulo | Ubicación | Texto `ES` (`COPY-GEN`) | Texto `EN` (`COPY-GEN`) |
| :--- | :--- | :--- | :--- |
| `htmlTitle` | `<title>` | `Sebastian Mesa · Desarrollador Full Stack` | `Sebastian Mesa · Full Stack Developer` |
| `skipToContent` | Accesibilidad | `Saltar al contenido principal` | `Skip to main content` |
| `header.contactAction` | Cabecera | `Contacto` | `Contact` |
| `sectionsMeta` (`navLabel`) | `ChapterDock` | `Inicio`, `Proyectos`, `Stack`, `Sobre mí`, `Contacto` | `Home`, `Projects`, `Stack`, `About`, `Contact` |
| `cursor.*` | `OpticalCursor` | `Ver`, `Explorar`, `Ir al sitio`, `Copiar` | `View`, `Explore`, `Visit`, `Copy` |
| `hero.*` | Sección 01 (Portada blanca) | Propuesta de valor en 5 s (`Construyo productos web completos, rápidos y listos para producción.`), subtítulo claro, bloque de enfoque técnico y accesos directos a `Campus` / `Bonco S.A.S`, CTAs `Ver proyectos` y `Contactar` | 5-second value headline (`I build complete, fast, production-ready web products.`), plain-language subtitle, core focus block, direct links to `Campus` / `Bonco S.A.S`, `View projects` & `Contact me` CTAs |
| `works.*`, `campusWorkbench.*` & `boncoBlueprint.*` | Sección 02 & Portal | Índice limpio `Proyectos destacados` (1 línea por proyecto + `Ver proyecto`), mientras la vista interactiva de `Campus`, el desglose y captura de `Bonco S.A.S` y la arquitectura viven dentro del modal | Clean `Featured projects` editorial index (1 line per project + `View project`), moving `Campus` interactive workbench, `Bonco S.A.S` breakdown/screenshot, and architecture into the project portal |
| `craft.*` & `CRAFT_BANDS` | Sección 03 | `Stack técnico`, texto directo Full Stack y 3 bloques (`Frontend & Interfaces`, `Backend & Bases de datos`, `Arquitectura & Calidad`) | `Tech stack`, Full Stack copy and 3 expandable stack groups |
| `about.*` & `ABOUT_BLOCKS` | Sección 04 | `Sobre mí`, nota modular y dos bloques breves sobre arquitectura y código claro | `About me`, modular note and two concise engineering blocks |
| `contact.*` | Sección 05 | `¿Trabajamos juntos?`, `Copiar correo` / `¡Copiado!`, `Volver arriba` | `Let’s work together`, `Copy email` / `Copied!`, `Back to top` |
| `caseStudy.*` | `CaseStudyPortal` | `Cerrar`, `ESC para volver`, `Siguiente proyecto`, etiquetas estructurales | `Close`, `ESC to return`, `Next project`, section labels |
