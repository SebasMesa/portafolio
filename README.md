# portfolio-art — Sebastian Mesa (`v3.0`)

Portafolio editorial cinematográfico construido con **React 19**, **TypeScript estricto**, **motor WebGL2 (`GLSL 300 ES`) propio** de refracción óptica, **Motion**, **GSAP (`ScrollTrigger`)**, **Lenis** y **CSS Modules** sobre tokens OKLCH.

---

## 1. Comandos principales

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo Vite. |
| `npm test` | Ejecuta las pruebas unitarias con Vitest (`vitest run`). |
| `npm run typecheck` | Valida TypeScript estricto en `tsconfig.json` y `tsconfig.node.json`. |
| `npm run lint` | Ejecuta ESLint (`--max-warnings 0`, cero `any` o `@ts-ignore`). |
| `npm run build` | Valida tipos y genera el bundle de producción en `dist/`. |
| `npm run preview` | Sirve el build de producción en `http://127.0.0.1:4173`. |

### Parámetros de diagnóstico por URL
- `?debug=1`: muestra `DebugHud` con FPS, frame time, `tier`, `DPR`, formato del FBO (`RGBA16F` / `RGBA8` / `css-fallback`), polaridad y mood activo.
- `?tier=low|medium|high`: fuerza el perfil gráfico por encima de la autodetección.
- `?lang=es|en`: fuerza el idioma inicial (`es` por defecto).
- `?no-intro=1`: omite la cortina inicial de apertura.

---

## 2. Arquitectura modular

```text
public/
  fonts/          WOFF2 autoalojadas (Mazius Display, Plus Jakarta Sans, JetBrains Mono)
  media/works/    Activos visuales optimizados de proyectos (.webp)
src/
  webgl/          Motor WebGL2 propio de 2 pases (FBO ping-pong + shader óptico seda-vidrio)
  motion/         Reloj único gsap.ticker (Lenis + ScrollTrigger + WebGL2), física Apple y store atmosférico
  sections/       Registro tipado de capítulos (sectionsMeta.ts + registry.tsx) y los 5 capítulos
  components/
    ui/           OpeningCurtain, KineticHeadline, OpticalCursor, SiteHeader, ChapterDock, DebugHud
    works/        CampusInteractiveArtifact y CaseStudySheet (#obra/<slug> arrastrable)
  content/        Esquemas Zod y datos verificados (projects.ts, craft.ts, about.ts)
  i18n/           Soporte bilingüe ES / EN con carga diferida del diccionario inglés
  config/         Paletas OKLCH (theme.config.ts) y calidad adaptativa (quality.config.ts)
  styles/         reset.css, fonts.css, tokens.css y global.css
```

---

## 3. Cómo añadir nuevas secciones sobre ti o nuevos proyectos

### Añadir una nueva sección (p. ej. *Notas*, *Fotografía* o *Lab*)
1. Crea tu componente en `src/sections/MiSeccion.tsx` recibiendo `SectionComponentProps`.
2. Agrega su metadata (`id`, `index`, `polarity: 'obsidian' | 'stone'`, `mood`, `enabled`, `navLabel`) en `src/sections/sectionsMeta.ts`.
3. Registra el componente en `SECTION_COMPONENTS` dentro de `src/sections/registry.tsx`.
El `ChapterDock`, el scroll suave y las transiciones de atmósfera oscura/clara se actualizan automáticamente.

### Añadir un nuevo bloque dentro de *Sobre mí*
Agrega un objeto validado por Zod en `RAW_ABOUT_BLOCKS` dentro de `src/content/about.ts`.

### Añadir un nuevo proyecto
1. Coloca su imagen optimizada `.webp` en `public/media/works/`.
2. Agrega el proyecto en `RAW_PROJECTS` dentro de `src/content/projects.ts` (validado con `ProjectSchema` en `src/content/projects.schema.ts`).
3. Ejecuta `npm test && npm run typecheck && npm run lint && npm run build`.
