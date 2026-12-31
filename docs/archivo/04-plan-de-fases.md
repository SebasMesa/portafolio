# Plan de Fases y Criterios de Aceptación — `portfolio-art`

> **Regla de compuertas:** Se trabaja estrictamente fase por fase sobre su rama Git convencional. Al finalizar cada fase se regenera `repomix-output.xml` limpio en raíz, se miden pesos/FPS reales y **se detiene la ejecución esperando `APROBADO FASE N`**.

---

## Resumen de Ramas y Entregables

| Fase | Rama Git | Foco principal | Compuerta de salida |
| :--- | :--- | :--- | :--- |
| **Fase 0** | `phase-0/fundacion` | Reglas, auditoría `legacy/`, entrevista `/grill-me`, arquitectura, presupuestos y documentación | `docs/*.md` + `repomix-output.xml` → `APROBADO FASE 0` |
| **Fase 1** | `phase-1/escena-y-shader` | Toolchain Vite/TS estricto, fuentes WOFF2 locales, póster LCP, `theme.config.ts`, `quality.config.ts`, Canvas único y shaders de azulejo + agua + cáusticas | `APROBADO FASE 1` |
| **Fase 2** | `phase-2/coreografia-y-ui` | 4 Estancias 3D, galería paramétrica extensible (`galleryLayout.ts`), cámara `Lenis + GSAP`, `I18nProvider` (`ES/EN`), `reduced-motion` | `APROBADO FASE 2` |
| **Fase 3** | `phase-3/contenido-y-fichas` | Esquema Zod (`Campus` + `Bonco`), `ProjectDossier` opaco en caliza (`#obra/<slug>` + dolly-in), Estancia III/IV reales, activos optimizados | `APROBADO FASE 3` |
| **Fase 4** | `phase-4/qa-audio-y-cierre` | `AcousticsEngine` Web Audio procedural (`muted`), QA WCAG 2.2 AA en las 3 paletas, profiling FPS/memoria/CWV y cierre | `APROBADO FASE 4` |

---

## Fase 1 — Fundación, Sistema Visual y Motor de Shaders

### Alcance técnico
1. Inicialización de proyecto (`Vite`, `React 19`, `TypeScript strict: true` + `noUncheckedIndexedAccess`, ESLint estricto con cero `any`, Vite `build.rollupOptions` para chunks limpios).
2. Autoalojamiento en `public/fonts/` de `.woff2` verificados (`MaziusDisplay-Regular`, `MaziusDisplay-Extraitalic`, `PlusJakartaSans-Variable`, `JetBrainsMono-Variable`, más respaldo `Piazzolla` y `LICENSE` `OFL-1.1`).
3. Implementación de `src/config/theme.config.ts` (`ACTIVE_PALETTE = 'jade'` por defecto; paridad completa `jade | terracotta | garnet`) e inyección temprana de Custom Properties en `:root`.
4. Implementación de `src/config/quality.config.ts` (detección hardware + ajuste dinámico FPS + `?tier=` y `?debug=1` con `<DebugHud />`).
5. Póster LCP inmediato en HTML/CSS puro antes del montaje diferido del `<Canvas>` WebGL2.
6. Spike y consolidación del motor de shaders (`src/shaders/`):
   - Baldosa vítrea con bisel/menisco, refracción tangente de paralaje interno, absorción Beer-Lambert, Fresnel Schlick y GGX solar rasante.
   - Cáusticas de agua en movimiento + superficie de estanque + `CursorPhysicsBridge` (`uRipples[6]` sin allocations por frame).

### Criterios de aceptación medibles
- [ ] `npm run typecheck` (`tsc --noEmit`) y `npm run build` terminan con código `0` y cero advertencias de `any`.
- [ ] Pesos reales medidos del bundle inicial vs. chunk 3D diferido documentados en el reporte de Fase 1 cumpliendo `docs/05-presupuestos.md`.
- [ ] En `?debug=1`, Estancia I de prueba mantiene `>= 58 FPS` estables en `high`/`medium`, `<= 12 draw calls`, y la variación `ACTIVE_PALETTE` (`jade`, `terracotta`, `garnet`) se valida visualmente.
- [ ] `?tier=low` y `prefers-reduced-motion: reduce` congelan ondas y reducen complejidad de shader correctamente.
- [ ] `repomix-output.xml` regenerado limpio en raíz.

---

## Fase 2 — Pabellón 4 Estancias, Cámara Paramétrica y Cascarón Editorial

### Alcance técnico
1. Construcción geométrica instanciada y modular de las 4 estancias en el único `<Canvas>`:
   - Estancia I (*Umbral Solar*), Estancia II (*Galería del Estanque* con Pabellón monumental para `featured: true` + vanos modulares), Estancia III (*Muro de Caliza / Oficio* con interpolación material esmalte→caliza) y Estancia IV (*Patinillo de Contacto* con descenso solar a `9°` e iluminación sumergida).
2. Implementación de `src/scene/galleryLayout.ts` (generación paramétrica de vanos y segmentos spline por cada elemento en `src/content/projects.ts`) + prueba unitaria de extensibilidad (`Vitest`).
3. Sincronización única `Lenis + GSAP ScrollTrigger` (`useArchitecturalScroll.ts` + `CameraRig.tsx`), incluyendo transición instantánea a vistas estáticas limpias bajo `prefers-reduced-motion: reduce`.
4. `I18nProvider` (`ES` por defecto / `EN`, persistencia `localStorage` + `?lang=`), `SiteHeader` (navegación por estancias, selector `ES / EN`, espacio para toggle audio) y `RoomNarrativeOverlay`.

### Criterios de aceptación medibles
- [ ] Recorrido completo I → IV sin saltos de cámara ni desfase entre Lenis y ScrollTrigger.
- [ ] Test automatizado demuestra que añadir un tercer proyecto ficticio en memoria genera automáticamente un nuevo vano espacial y punto de cámara sin tocar escena ni CSS.
- [ ] Navegación directa a cada estancia funcional por teclado y clics, incluso con `prefers-reduced-motion: reduce`.
- [ ] `CLS < 0.05` y transición limpia del póster CSS al Canvas WebGL.
- [ ] `repomix-output.xml` regenerado limpio en raíz.

---

## Fase 3 — Curaduría Real, Fichas Arquitectónicas (`ProjectDossier`) y Contenido

### Alcance técnico
1. `src/content/projects.schema.ts` (Zod estricto) y `src/content/projects.ts` con **Campus** (`featured: true`) y **Bonco** (`Bonco S.A.S`), alimentado estrictamente con datos verificados (incorporando los que Sebastian apruebe previamente de [docs/pendientes.md](./pendientes.md); omitiendo cualquier campo aún ausente).
2. Optimización real de `legacy/bonco.png` a `public/media/works/bonco-hero.webp` (y `avif` si aporta ahorro neto) con dimensiones explícitas `width`/`height` anti-CLS.
3. Implementación de `<ProjectDossier />` (lámina opaca `--color-stone-elevated`, cero `backdrop-filter`):
   - Sincronía con `#obra/<slug>` (`hashchange` / carga inicial profunda directa a una ficha).
   - Coreografía de apertura (*dolly-in* suave 750ms + pausa de Lenis) y cierre (`ESC` o botón + retorno exacto de cámara, scroll y foco).
   - Renderizado estrictamente condicional por bloque (`summary/scope`, `role/year`, `architecture`, `engineeringDecisions`, `gallery`, `stack`, `links.live/repo`).
4. Contenido completo de Estancia III (`Medellín, Colombia`, `Freelance / Full-time`, síntesis `COPY-GEN` marcada en `docs/copy-generado.md`) y Estancia IV (`sebasmesadev@gmail.com` con copia en 1 clic + anuncio `aria-live`, GitHub `@SebasMesa`, Instagram `@lefiamma`).

### Criterios de aceptación medibles
- [ ] Pruebas unitarias de `ProjectSchema` validando omisión limpia cuando faltan campos opcionales (caso Bonco parcial / Campus mínimo).
- [ ] Copia en 1 clic de `sebasmesadev@gmail.com` confirmada funcional con fallback seguro si Clipboard API no está disponible y lectura correcta en lector de pantalla (`aria-live="polite"`).
- [ ] Auditoría textual confirma cero frases prohibidas, cero métricas inventadas y cero datos descartados del legado (`hotmail`, nacimiento, `/dev`, música).
- [ ] `repomix-output.xml` regenerado limpio en raíz.

---

## Fase 4 — Audio Generativo Procedural, QA Integral WCAG 2.2 AA y Cierre

### Alcance técnico
1. Implementación de `src/audio/AcousticsEngine.ts` (100 % procedural Web Audio API, `muted` por defecto, murmullo filtrado modulado por flujo + resonancia cerámica puntual, auto-suspensión en `document.hidden` o `prefers-reduced-motion`).
2. Auditoría real de contraste y foco en las 3 paletas (`jade`, `terracotta`, `garnet`), orden de tabulación completo, estados `aria-expanded` / `aria-modal` / `aria-live` y etiquetas semánticas.
3. Profiling de GPU/CPU y memoria WebGL (`dispose()` de geometrías/materiales/texturas si procede, cero crecimiento en heap tras 20 ciclos de apertura de ficha y scroll).
4. Medición real en build de producción (`vite preview` + herramientas DevTools / Lighthouse): LCP, CLS, INP, FPS en `high`/`medium`/`low` y tamaños gzipped finales.

### Criterios de aceptación medibles
- [ ] Todos los presupuestos de `docs/05-presupuestos.md` cumplidos y reportados con cifras medidas reales (sin estimaciones).
- [ ] Cero violaciones críticas o serias WCAG 2.2 AA en las 3 variantes de paleta.
- [ ] Audio confirmado `muted` al entrar y sin errores en consola si no existe interacción previa.
- [ ] `repomix-output.xml` final regenerado limpio en raíz y entrega lista para `APROBADO FASE 4`.
