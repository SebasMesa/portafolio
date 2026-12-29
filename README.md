# portafolio — Sebastian Mesa (`v2`)

Portafolio personal de **Sebastian Mesa** (`https://sebasmesa.github.io/portafolio/`).
Construido con **React 19**, **TypeScript estricto**, **prerrenderizado SSR (`vite build --ssr` + `hydrateRoot`)**, **escultura 3D Raymarched SDF en WebGL2 (`GLSL 300 ES`) con vista interna sincronizada (`uInside`)**, **GSAP (`gsap.ticker`)**, **Lenis diferido en escritorio**, **CSS Modules** sobre tokens OKLCH y tipografía autoalojada (**Cabinet Grotesk** + **Satoshi** + **JetBrains Mono** + recorte de cifras **Syne-Digits**).

> **Idea rectora:** *Sólido por dentro, cuidado por fuera.*
> Cada proyecto, los servicios y la propia página tienen un control **Por fuera | Por dentro** sincronizado con la malla estructural de la escultura 3D (y con imágenes WebP de respaldo en calidad baja).

---

## 1. Comandos principales

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo Vite. |
| `npm test` | Ejecuta las pruebas unitarias con Vitest (`vitest run`). |
| `npm run typecheck` | Valida TypeScript estricto en `tsconfig.json` y `tsconfig.node.json`. |
| `npm run lint` | Ejecuta ESLint (`--max-warnings 0`, cero `any` o `@ts-ignore`). |
| `npm run build` | Valida tipos, compila cliente + SSR, valida todos los esquemas Zod en tiempo de compilación, inyecta el HTML prerrenderizado + CSS crítico en `dist/index.html` y comprueba los presupuestos de peso (`scripts/check-budget.mjs`). |
| `npm run preview` | Sirve el build de producción en `http://127.0.0.1:4173`. |

### Parámetros de diagnóstico por URL
- `?debug=1`: muestra `DebugHud` diferido con FPS, frame time, `tier`, `DPR`, estado WebGL2 (`RAYMARCH-3D` / `image-fallback`), polaridad y mood activo.
- `?tier=low|medium|high`: fuerza el perfil gráfico por encima de la autodetección.
- `?lang=es|en`: fuerza el idioma inicial (`es` por defecto).
- `?cara=dentro` (o `?cara=inside`): abre las piezas de proyectos directamente por su cara interna.

---

## 2. Presupuestos automatizados (CI)

El script `scripts/check-budget.mjs` corre automáticamente en cada `npm run build` (y en GitHub Actions) y falla el build si se supera cualquiera de estos límites:

| Recurso | Presupuesto máximo |
| :--- | ---: |
| JavaScript inicial (gzip) | `<= 170 KB` |
| CSS inicial (gzip) | `<= 16 KB` |
| Fuentes WOFF2 totales | `<= 132 KB` |

Calidad adaptativa (`src/config/quality.config.ts`):
- `high`: escritorio con puntero fino y `>= 8` núcleos (`DPR 1.25`, `80` pasos, `60 FPS`).
- `medium`: otros equipos y celulares capaces (`DPR 1.0`, `72` pasos, `60 FPS` escritorio / **`30 FPS` celular**).
- `low`: ahorro de datos, `<= 2 GB` RAM, `<= 2` núcleos, movimiento reducido o sin WebGL2 → usa 6 imágenes WebP transparentes (`paper`/`obsidian`/`stone`, `outside`/`inside`) que alternan al voltear cada pieza.
- Degrada automáticamente si durante `2 s` el promedio cae por debajo de `45 FPS` (escritorio) o `24 FPS` (celular), y nunca vuelve a subir en la sesión. Se pausa cuando la pestaña está oculta, la ficha o el índice móvil están abiertos o el lienzo no está visible.

---

## 3. Arquitectura modular

```text
public/
  fonts/             WOFF2 autoalojadas (CabinetGrotesk, Satoshi, JetBrainsMono-Latin, Syne-Digits)
  media/sculpture/   6 WebP de respaldo transparentes (paper/obsidian/stone x outside/inside)
  media/works/       Capturas AVIF + WebP desktop y móvil (Bodega y Bonco)
  og-image.png       Imagen Open Graph 1200 x 630 (< 130 KB)
  sitemap.xml        Mapa del sitio
  robots.txt         Directivas para buscadores
  404.html           Página de ruta no encontrada
scripts/
  prerender.mjs      Inyecta SSR HTML en español y CSS crítico en dist/index.html
  check-budget.mjs   Verifica límites de JS gzip, CSS gzip y fuentes WOFF2
src/
  entry-server.tsx   Valida todos los esquemas Zod y renderiza el HTML inicial en español
  webgl/             Motor WebGL2 Raymarched SDF 3D con uniforme uInside (diferido tras load)
  motion/            Reloj único gsap.ticker, Lenis diferido (solo escritorio fino), insideCoordinator y atmosphereStore
  sections/          Registro tipado de 7 secciones (hero, works, services, process, education, about, contact)
  components/
    ui/              SiteHeader (<= 3 enlaces + barra 2 px), IndexPanel, FlipSwitch, TwoSidedPiece,
                     MobileWhatsAppBar, SiteXrayPiece, HeroName, HeroStatus, KineticHeadline, MagneticButton,
                     OpticalCursor (diferido), DebugHud (diferido)
    works/           BodegaOutsideFace, BodegaInsideDiagram, BoncoOutsideFace, BoncoInsideFlow,
                     CampusWorkbench, CaseStudyPortal (diferido, rutas #proyecto/<slug> y #obra/<slug>)
  content/           Datos verificados y esquemas Zod separados (*.schema.ts) para projects, services, craft, education, about
  i18n/              Español inicial + inglés diferido (en.ts) con prueba de paridad ES/EN
  config/            Tokens OKLCH (theme.config.ts) y calidad adaptativa (quality.config.ts)
  styles/            reset.css, fonts.css, tokens.css, global.css
```

---

## 4. Cómo extender secciones o proyectos

### Añadir una nueva sección
1. Crea tu componente en `src/sections/MiSeccion.tsx` recibiendo `SectionComponentProps`.
2. Agrega su metadata (`id`, `index`, `polarity`, `mood`, `nav: 'index'` o `'primary'`, `enabled`, `navLabel`) en `src/sections/sectionsMeta.ts`. La cabecera principal acepta máximo `3` enlaces (`MAX_PRIMARY_NAV_ITEMS = 3`, validado por Zod); las secciones extra viven automáticamente en el cajón **Índice**.
3. Registra el componente en `SECTION_COMPONENTS` dentro de `src/sections/registry.tsx`.

### Añadir un nuevo proyecto
1. Agrega capturas AVIF y WebP en `public/media/works/`.
2. Agrega el proyecto en `RAW_PROJECTS` dentro de `src/content/projects.ts` (validado en tests y en el build SSR mediante `src/content/projects.schema.ts`).
3. Ejecuta `npm test && npm run lint && npm run build`.

---

## 5. Despliegue y regreso seguro a `v1-final`

El sitio se despliega automáticamente en GitHub Pages al hacer push a `main` (`.github/workflows/deploy.yml`, compilando con `VITE_BASE_PATH=/portafolio/`).

La última versión previa a v2 quedó respaldada con la etiqueta anotada **`v1-final`**.

### Para publicar `v2` en producción (cuando esté aprobada)
```bash
git checkout main
git pull --ff-only
git merge --no-ff v2 -m "release: publish portfolio v2"
git push origin main
```

### Para volver a `v1-final` si algo fallara en producción
```bash
# Opción segura sin reescribir historial (recomendada):
git checkout main
git revert --no-commit v1-final..HEAD
git commit -m "revert: restore portfolio v1-final"
git push origin main
```
