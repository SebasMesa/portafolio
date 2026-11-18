# portfolio-art — Sebastian Mesa (`v2.0`)

Portafolio arquitectónico interactivo en WebGL2 (`GLSL 300 ES`) construido sobre React 19, TypeScript estricto y `@react-three/fiber`. Concebido como un **Santuario Monolítico de Penumbra y Luz Teñida** (90 % basalto volcánico y travertino sombreado; 10 % luz solar intensa filtrada a través de celosías y tragaluces 3D de bloques vítreos translúcidos) con coreografía de desplazamiento (`Lenis` + `GSAP ScrollTrigger`), pase único HDR (`HalfFloatType`), editorial bilingüe sin cajas (`ES / EN`), expedientes validados con Zod y síntesis sonora procedural con Web Audio API.

---

## 1. Requisitos y comandos

- **Entorno:** Node.js LTS con soporte ESM (`v24.16.0` verificado en desarrollo) y `npm`.
- **Instalación:** `npm install`

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo local Vite con recarga en caliente. |
| `npm run build` | Ejecuta `npm run typecheck` y compila el bundle de producción en `dist/`. |
| `npm run preview` | Sirve el build de producción en `http://127.0.0.1:4173`. |
| `npm test` | Ejecuta las pruebas unitarias con Vitest (`vitest run`). |
| `npm run typecheck` | Valida tipos en modo estricto (`tsconfig.json` y `tsconfig.node.json`). |
| `npm run lint` | Ejecuta ESLint con `--max-warnings 0` (prohibidos `any` y `@ts-ignore`). |

### Parámetros de diagnóstico por URL

- `?debug=1` *(o `?debug=true`)*: monta el panel `DebugHud` en tiempo real con paleta activa, nivel gráfico (`tier`), `FPS`, `frameTimeMs`, draw calls, triángulos, `DPR`, `gl.info.memory.geometries`, `gl.info.memory.textures` y estado de movimiento reducido.
- `?tier=low|medium|high`: fuerza el perfil de calidad de shaders, sombras `PCFSoftShadowMap`, post-procesado HDR `HalfFloatType`, motas de polvo y ondas `uRipples` por encima de la autodetección de hardware/FPS.
- `?lang=es|en`: define el idioma inicial de la interfaz y la placa 3D de galería (con prioridad sobre `localStorage['portfolio-art:lang']`).

---

## 2. Cambio de paleta cromática por código

El diseño no expone selector de tema en pantalla. La única fuente de verdad reside en **`src/config/theme.config.ts`**:

```ts
export const ACTIVE_PALETTE: PaletteId = 'jade'; // 'jade' | 'terracotta' | 'garnet'
```

Paletas calibradas en `PALETTES`:
- `'jade'` — *Jade Imperial Vítreo* (predeterminada).
- `'terracotta'` — *Terracota Solar Esmaltada*.
- `'garnet'` — *Granate Almandino Vítreo*.

Al modificar `ACTIVE_PALETTE` y compilar/iniciar (`npm run dev` o `npm run build`), tres capas se sincronizan automáticamente sin edición manual adicional:
1. `vite.config.ts` (`portfolio-art-theme-bootstrap`) inyecta las variables CSS de penumbra/caliza y el favicon en `<head>` antes del primer paint.
2. `src/config/bootstrapTheme.ts` escribe `data-palette` y las CSS Custom Properties en `:root`.
3. `getActivePalette()` alimenta los materiales de basalto/travertino, el gobo RGB de `SpotLight`, los bloques vítreos translúcidos, los haces volumétricos y las placas de Estancia II.

---

## 3. Cómo agregar un nuevo proyecto

La galería paramétrica de **Estancia II** escala a cualquier cantidad de proyectos `N` sin modificar la escena 3D ni la cámara. Cada obra nueva debe mantenerse sincronizada en **3 archivos tipados** (verificados automáticamente por `src/content/projects.test.ts`):

1. **Índice ligero de arranque (`src/content/projectsIndex.ts`):**
   Agrega un descriptor `ProjectGalleryDescriptor` dentro de `INITIAL_PROJECTS`:
   ```ts
   {
     slug: 'mi-obra', // debe cumplir /^[a-z0-9]+(?:-[a-z0-9]+)*$/
     title: 'Mi Obra',
     featured: false, // solo Campus usa monolito principal (featured: true)
     order: 2,
   }
   ```
   `galleryLayout.ts` calcula automáticamente la posición en planta, los tramos de scroll y las poses `camera.pose` / `camera.dollyPose` de Estancia II sin importar Zod en el bundle inicial.

2. **Expediente editorial bilingüe (`src/content/projects.ts`):**
   Agrega el registro completo en `RAW_PROJECTS` con el mismo `slug`, respetando `ProjectSchema` (`src/content/projects.schema.ts`):
   - Obligatorios: `slug`, `title`, `featured`, `order`, `category` (`es`/`en`), `summary` (`es`/`en`), `stack`.
   - Opcionales (solo si existen datos reales verificables): `year`, `role`, `scope`, `architecture` (`overview` + `modules`), `engineeringDecisions`, `links` (`live` y/o `repository` como URLs válidas).
   - `gallery`: arreglo de imágenes `.webp` alojadas en `public/media/works/` con `src` (`"/media/works/..."`), `alt` (`es`/`en`), y dimensiones enteras reales `width` y `height` (`> 0`).

3. **Representación 3D en la estela (`src/scene/bayMediaCatalog.ts`) + imagen optimizada (`public/media/works/`):**
   - Coloca la imagen optimizada en `public/media/works/<slug>-hero.webp`.
   - Registra el mismo `slug` en `BAY_MEDIA_CATALOG` con `imageSrc`, `imageWidth` y `imageHeight` (para renderizar `BayImagePlate` dentro de la estela modular) o con `plaque: BayArchitecturalPlaqueSpec` (para generar una placa tipográfica bilingüe en `<canvas>`).

4. **Validación obligatoria tras añadir el proyecto:**
   ```bash
   npm test && npm run typecheck && npm run lint && npm run build
   ```
   Vitest comprobará la validez estricta con Zod, slugs únicos sin duplicados, paridad entre `INITIAL_PROJECTS`, `PROJECTS` y `BAY_MEDIA_CATALOG`, y el cálculo paramétrico en `galleryLayout.ts`.

---

## 4. Estructura por dominio del repositorio (`v2.0`)

```text
public/
  fonts/          Tipografías WOFF2 autoalojadas (Mazius Display, Plus Jakarta Sans, JetBrains Mono) y licencia OFL-1.1
  media/works/    Activos visuales optimizados de proyectos (.webp)
src/
  scene/          Contexto WebGL2 único (<Canvas>), 4 estancias (rooms/*), componentes 3D (TranslucentTileScreen, ColoredSunShafts, DarkMirrorWater, CinematicPostProcessing), cámara rig y layout paramétrico
  shaders/        Shaders GLSL 300 ES (translucentBlock.*, waterSurface.*, sunShaft.*, dustMotes.*, noise.glsl) y materialRegistry.ts tipado
  config/         Paletas físicas + tokens de penumbra/caliza (theme.config.ts, bootstrapTheme.ts) y calidad adaptativa/telemetría (quality.config.ts)
  content/        Índice de arranque ligero, esquema Zod, curaduría factual bilingüe y pruebas de integridad
  i18n/           Proveedor ES/EN, carga diferida del diccionario en inglés, tipos y textos etiquetados COPY-GEN
  scroll/         Store de progreso/dusk y runtime diferido de Lenis + GSAP ScrollTrigger
  audio/          Motor procedural Web Audio API (AcousticsEngine.ts, audioBridge.ts) cargado solo tras gesto del visitante y pruebas unitarias
  components/     Cabecera transparente, póster de penumbra, composición editorial sin cajas, ProjectDossier opaco en caliza y DebugHud
docs/             Especificaciones arquitectónicas, presupuestos medidos y registro COPY-GEN
```
