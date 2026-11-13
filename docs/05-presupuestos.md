# Presupuestos de Rendimiento, Gráficos y Accesibilidad — `portfolio-art`

> Toda métrica declarada al cierre de cada fase deberá ser **medida sobre build real** (`npm run build` + `vite preview` + `?debug=1` / navegador), nunca estimada.

---

## 1. Presupuesto Web Vitals y Arranque

| Indicador | Límite máximo aprobado | Estrategia técnica de cumplimiento |
| :--- | :---: | :--- |
| **LCP (Largest Contentful Paint)** | **< 2.2 s** | Póster arquitectónico CSS inmediato en `index.html` + titular Estancia I en DOM visible desde el primer paint; `<Canvas>` se carga tras el primer paint vía import dinámico |
| **CLS (Cumulative Layout Shift)** | **< 0.05** | `font-display: swap` con `size-adjust`/`ascent-override`, preloads limitados a 2 WOFF2 críticos y dimensiones `width`/`height` explícitas en cada imagen y contenedor |
| **INP (Interaction to Next Paint)** | **< 150 ms** | `CursorPhysicsBridge` con anillo prealocado sin GC; ficha `<ProjectDossier />` montada sobre DOM liviano sin `backdrop-filter` |

---

## 2. Presupuesto de Peso (Red Transferida / Gzip)

| Activo / Chunk | Presupuesto máximo (gzip) | Notas de control |
| :--- | :---: | :--- |
| **Entrada inicial crítica** (`index.html` + CSS base + `main/App` + `vendor-react`) | **≤ 85 KB** *(ratificado en Fase 4; `80.48 KiB` reales medidos)* | React 19 + ReactDOM + Scheduler + Hash + I18n + `audioBridge` + Poster CSS, manteniendo el código propio inicial (`index-*.js`) en **`≤ 12 KB`** gzip (`10.73 KiB` medidos) |
| **Chunk motor 3D diferido** (`vendor-r3f` + `vendor-three` + `PavilionScene`) | **≤ 260 KB** *(ratificado en Fase 2; `246.71 KiB` reales medidos)* | Cargado de forma diferida tras el primer paint (`LCP ~376 ms` medidos en frío), sin `<link rel="modulepreload">` bloqueante en `<head>` |
| **Chunk coreografía scroll** (`gsap` + `ScrollTrigger` + `lenis`) | **≤ 45 KB** *(`41.62 KiB` medidos)* | Importación modular de `ScrollTrigger` únicamente (sin plugins GSAP ociosos) |
| **Ficha editorial bajo demanda** (`ProjectDossier` + `Zod`) | **≤ 35 KB** *(`29.67 KiB` medidos)* | Cargada dinámicamente al entrar a Estancia II o navegar a `#obra/<slug>`, sin impacto en el arranque |
| **Fuentes WOFF2 autoalojadas** *(críticas de primer vistazo)* | **≤ 120 KB** *(4 archivos WOFF2)* | `MaziusDisplay-Regular` (20.03 KiB), `MaziusDisplay-Extraitalic` (19.08 KiB), `PlusJakartaSans` (26.73 KiB), `JetBrainsMono` (39.49 KiB) |
| **Audio runtime** | **0 KB de media** *(`2.20 KiB` chunk procedural diferido)* | 100 % procedural en `AcousticsEngine.ts` (cargado solo al activar audio por gesto del visitante) |

---

## 3. Presupuesto Gráfico en Tiempo Real (60 FPS Reales)

| Métrica GPU / Render | `high` | `medium` | `low` |
| :--- | :---: | :---: | :---: |
| **Velocidad de fotogramas objetivo** | **60 FPS** (`<= 16.6 ms/frame`) | **60 FPS** (`<= 16.6 ms/frame`) | **≥ 45–60 FPS** (`<= 22 ms`) |
| **DPR (Device Pixel Ratio)** | `[1, 2]` | `[1, 1.5]` | `1` |
| **Draw calls totales en escena visible** | **≤ 18** | **≤ 16** | **≤ 12** |
| **Triángulos activos en cámara** | **≤ 35.000** | **≤ 22.000** | **≤ 10.000** |
| **Render Targets / FBOs auxiliares** | **0** | **0** | **0** |
| **Luces dinámicas activas en escena** | **1 direccional solar + 1 hemisférica** (+ atenuación ocaso analítica) | **1 direccional + 1 hemisférica** | **Luz solar uniforme analítica en shader** |
| **Impulsos activos en `uRipples`** | Hasta **6** | Hasta **3** | **0** *(desactivado)* |
| **Descenso adaptativo automático** | Si FPS medio `< 45` durante `> 2 s` → baja a `medium` | Si FPS medio `< 42` durante `> 2 s` → baja a `low` | Estático optimizado |

---

## 4. Presupuesto de Accesibilidad y Movimiento

- **WCAG 2.2 AA verificado en 3 paletas (`jade`, `terracotta`, `garnet`):**
  - Contraste mínimo **≥ 4.5:1** en todo texto normal y **≥ 3.0:1** en display grande (≥ 24px), gráficos y contornos de foco (`focus-visible`).
  - Restricción documentada: `--color-glaze-mid` en `jade`/`terracotta` y `--color-caustic` sobre `--color-glaze-deep` en `terracotta` jamás llevarán texto de cuerpo.
- **Teclado y lectores de pantalla:**
  - `100 %` de estancias, vanos de proyecto, botones de copia (`sebasmesadev@gmail.com`), idioma (`ES/EN`) y audio operables con `Tab`, `Shift+Tab`, `Enter/Space` y `Escape`.
  - Trampa de foco obligatoria en `<ProjectDossier />` y anuncios `aria-live="polite"` al copiar correo o cambiar estancia/idioma.
- **Movimiento reducido (`prefers-reduced-motion: reduce`):**
  - `0` oscilaciones de agua o cáusticas continuas.
  - `0` transiciones de desplazamiento de cámara suavizadas (cortes estáticos inmediatos entre Estancias I–IV).
  - Silencio automático del motor de audio procedural.
- **Lectura tipográfica:** Ancho máximo de párrafo `<= 62ch`, `text-wrap: balance` en titulares, numerales tabulares `font-variant-numeric: tabular-nums` en índices y metadatos técnicos.
