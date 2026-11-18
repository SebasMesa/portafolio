# Presupuestos de Rendimiento, Gráficos y Accesibilidad (`v2.0`) — `portfolio-art`

> Toda métrica declarada al cierre de `v2.0` deberá ser **medida sobre build real** (`npm run build` + `vite preview` + `?debug=1` / navegador), nunca estimada.

---

## 1. Presupuesto Web Vitals y Arranque

| Indicador | Límite máximo aprobado | Estrategia técnica de cumplimiento (`v2.0`) |
| :--- | :---: | :--- |
| **LCP (Largest Contentful Paint)** | **< 2.2 s** | Póster arquitectónico de penumbra CSS inmediato + titular monumental `Sebastian Mesa` en Estancia I visible desde el primer paint; `<Canvas>` y post-procesado se cargan diferidos tras el primer paint |
| **CLS (Cumulative Layout Shift)** | **< 0.05** | `font-display: swap` con ajuste métrico de respaldo, preloads limitados a 2 WOFF2 críticos y dimensiones `width`/`height` explícitas |
| **INP (Interaction to Next Paint)** | **< 150 ms** | `CursorPhysicsBridge` prealocado sin GC; interfaz editorial sin cajas con `backdrop-filter` ni recalculos pesados de layout |

---

## 2. Presupuesto de Peso (Red Transferida / Gzip)

| Activo / Chunk | Presupuesto máximo (gzip) | Notas de control (`v2.0`) |
| :--- | :---: | :--- |
| **Entrada inicial crítica** (`index.html` + CSS base + `main/App` + `vendor-react`) | **≤ 85 KiB** | React 19 + ReactDOM + I18n + `audioBridge` + póster de penumbra + Estancia I sin cajas, manteniendo fuera del arranque `Three.js`, `GSAP`, `Lenis` y `Zod` |
| **Módulo de post-procesado HDR** (`CinematicPostProcessing.tsx` dentro del chunk diferido `<Canvas>`) | **≤ 15 KiB** | Implementado en GLSL 300 ES puro sobre `THREE.WebGLRenderTarget` (`HalfFloatType`) sin librerías externas de post-procesado |
| **Chunk motor 3D diferido** (`vendor-r3f` + `vendor-three` + `PavilionScene`) | **≤ 280 KiB** | Cargado de forma diferida tras el primer paint, sin `<link rel="modulepreload">` bloqueante en `<head>` |
| **Chunk coreografía scroll** (`gsap` + `ScrollTrigger` + `lenis`) | **≤ 45 KiB** | Importación modular exclusiva de `ScrollTrigger` |
| **Ficha editorial bajo demanda** (`ProjectDossier` + `Zod`) | **≤ 35 KiB** | Cargada dinámicamente al entrar a Estancia II o navegar a `#obra/<slug>` |
| **Fuentes WOFF2 autoalojadas** *(4 archivos)* | **≤ 120 KiB** | `MaziusDisplay-Regular`, `MaziusDisplay-Extraitalic`, `PlusJakartaSans`, `JetBrainsMono` |
| **Audio runtime** | **0 KiB de media** *(chunk procedural diferido)* | 100 % procedural en `AcousticsEngine.ts` (`muted` por defecto) |

---

## 3. Presupuesto Gráfico en Tiempo Real (60 FPS Reales)

| Métrica GPU / Render | `high` | `medium` | `low` |
| :--- | :---: | :---: | :---: |
| **Velocidad de fotogramas objetivo** | **60 FPS** (`<= 16.6 ms/frame`) | **60 FPS** (`<= 16.6 ms/frame`) | **≥ 58–60 FPS** (`<= 17.2 ms`) |
| **DPR (Device Pixel Ratio)** | `[1, 2]` | `[1, 1.5]` | `1` |
| **Draw calls de escena base** | **≤ 32** *(incluyendo instancias 3D biseladas, haces y motas)* | **≤ 28** | **≤ 18** |
| **Post-procesado HDR (`HalfFloatType`)** | **1 pase único** *(ACES + Bloom `>= 0.88` + grano 35mm + viñeta)* | **1 pase compacto** | **Desactivado (`0 FBOs`)** |
| **Luz proyectada + sombras suaves** | **1 `SpotLight` RGB (`1024²`, `PCFSoftShadowMap`)** + acentos sin sombra | **1 `SpotLight` RGB (`512²`, `PCFSoftShadowMap`)** | **Desactivada (`castShadow = false`)** |
| **Motas de polvo atmosférico (`Points`)** | **≤ 220** (`200`) | **≤ 100** (`90`) | **0** *(también `0` en `reduced-motion`)* |
| **Impulsos activos en `uRipples`** | Hasta **6** | Hasta **3** | **0** *(desactivado)* |
| **Descenso adaptativo automático** | Si FPS medio `< 45` durante `> 2 s` → baja a `medium` | Si FPS medio `< 42` durante `> 2 s` → baja a `low` | Estático optimizado |

---

## 4. Presupuesto de Accesibilidad y Movimiento

- **WCAG 2.2 AA / AAA en las 3 paletas (`jade`, `terracotta`, `garnet`):**
  - Contraste mínimo **≥ 7:1** en la tipografía monumental y editorial de Estancias I–IV sobre la penumbra volcánica respaldada por gradientes invisibles de lectura (**sin `backdrop-filter: blur`**).
  - Contraste mínimo **≥ 4.5:1** en todo texto normal y **≥ 3.0:1** en display grande, componentes UI y anillos `:focus-visible` (incluyendo soporte `@media (forced-colors: active)`).
  - Ficha `<ProjectDossier />` sobre piedra caliza opaca (`--color-stone-elevated`) manteniendo contraste `17.5:1` / `7.78:1`.
- **Teclado y lectores de pantalla:**
  - Navegación integral por teclado, trampa de foco en `<ProjectDossier />`, retorno de foco y anuncios `aria-live="polite"`.
- **Movimiento reducido (`prefers-reduced-motion: reduce`):**
  - `0` motas de polvo en movimiento, `0` ondas continuas en el espejo de agua, grano fílmico congelado (sin parpadeo) y cortes de cámara estáticos (`0 ms`).
- **Lectura tipográfica:** Ancho máximo de párrafo `<= 62ch`, `text-wrap: balance` en titulares y numerales tabulares `font-variant-numeric: tabular-nums`.
