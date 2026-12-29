# Estándares de Calidad Técnica y Rendimiento — `portfolio-art` v2

## 1. Arquitectura y carga inicial
- **Stack:** React 19, TypeScript estricto (`strict: true`, cero `any` ni `@ts-ignore`), Vite 8, CSS Modules con tokens OKLCH, Zod en contenidos, GSAP (`ScrollTrigger`), Lenis (apagado en pantallas táctiles) y motor WebGL2 propio (`GLSL 300 ES`) sin Three.js.
- **Pre-renderizado SSR + hidratación limpia:** `vite build --ssr` + `react-dom/server` genera HTML completo en español dentro de `dist/index.html`; el navegador hidrata con `hydrateRoot`. El primer render del cliente debe coincidir 1:1 con el servidor (`useSyncExternalStore` con snapshot de servidor fijo `medium` sin movimiento reducido; hora de Medellín y lecturas de `window` solo tras montar). Cero avisos de hidratación.
- **Motion fuera de la carga inicial:** `motion/react` no entra en el bundle inicial; las transiciones y gestos de portada, secciones y controles usan CSS o GSAP. Solo puede cargarse de forma diferida si una vista lazy lo necesita (o reemplazarse por CSS puro donde sea más limpio y ligero).
- **Carga diferida obligatoria:** ficha de proyecto (`CaseStudyPortal`), terminal secreta, cursor óptico (solo `(pointer: fine)`), diccionario en inglés (`en.ts`) y motor WebGL2 (después de `load` y en tiempo libre).
- **Sin cortina de carga (`CurvedPreloader`):** el texto de portada debe ser legible desde el primer cuadro (`transform` en entrada ≤ 600 ms, nunca bloqueado con `opacity: 0`).

## 2. Presupuestos estrictos (verificados en CI y Chrome real)
Método de comparación estándar: `dist/` servido con gzip, Chrome a `390 × 844`, `1,6 Mbps`, `150 ms` de latencia, `CPU × 4`, `?tier=low`, mediana de 3 corridas.

| Métrica | Máximo v2 |
| :--- | ---: |
| JavaScript inicial (gzip) | **170 KB** (bloquea CI si se excede) |
| CSS inicial (gzip) | **16 KB** |
| Fuentes WOFF2 totales | **132 KB** (Cabinet Grotesk, Satoshi, JetBrains Mono + recorte de Syne solo cifras `0-9`) |
| FCP móvil simulado | **1,2 s** |
| LCP móvil simulado | **1,8 s** |
| CLS | **0,02** |
| Respuesta al tocar `Por fuera \| Por dentro` | **100 ms** hasta cambio visible |
| Lighthouse móvil (Perf / A11y / BP / SEO) | **90 / 100 / 95 / 100** |

## 3. Motor WebGL2, calidad adaptable y respaldo
- **Reloj único:** un solo callback en `gsap.ticker` (`lagSmoothing(0)`) coordina Lenis (solo en puntero fino/desktop), `ScrollTrigger.update()` y WebGL2. Cero allocations ni `setState` dentro de `rAF`/`scroll`/`pointermove`.
- **Niveles (`quality.config.ts`):**
  - `high`: escritorio con puntero fino (`!coarse` y `>= 900 px`) y `>= 8` núcleos → DPR `1.25`, `80` pasos, `60 FPS`.
  - `medium`: otros computadores y celulares capaces (cap máximo para `(pointer: coarse)` o `< 900 px`) → DPR `1.0`, `72` pasos, `60 FPS` escritorio / **`30 FPS` en celular**.
  - `low`: `saveData`, `<= 2 GB` RAM, `<= 2` núcleos, `prefers-reduced-motion` o sin WebGL2 → imágenes WebP transparentes pre-renderizadas (`paper`/`obsidian`/`stone` × `outside`/`inside`, 900 px, ≤ 35 KB c/u).
- **Degradación automática:** baja un nivel si durante `2 s` el promedio cae de `45 FPS` (escritorio) o `24 FPS` (celular), sin volver a subir en la sesión.
- **Pausas obligatorias:** la escultura detiene el render cuando la pestaña está oculta (`document.hidden`), hay una ficha abierta, el Índice está abierto a pantalla completa o el canvas no es visible.
- **Malla sincronizada:** `FRAME_INPUT.inside` (`0..1`) alimenta `uInside` independiente de `uEasterWireframe`; la malla usa `max(uInside, uEasterWireframe)` con línea calibrada `#05694E` en claro y `#8EDCB9` en oscuro.

## 4. Navegación, piezas giratorias y movimiento
- **Escalabilidad de navegación:** `SectionMeta` exige `nav: 'primary' | 'index'`; una prueba unitaria falla si existen más de 3 elementos `primary`. El crecimiento de secciones o proyectos se absorbe en el panel Índice.
- **Giro 3D (`Por fuera | Por dentro`):** dos `input[type="radio"]` dentro de `<fieldset>` + `<legend>`, altura ≥ 44 px; `rotateY(0 → 180deg)`, `perspective: 1800px` solo durante el giro, `620 ms`, `cubic-bezier(0.77, 0, 0.175, 1)`, `scale(0.975)` a mitad de recorrido, transición CSS interrumpible por `data-cara`, ambas caras en la misma celda de CSS Grid (CLS 0), cara oculta con `inert` y `visibility: hidden` al terminar; con `prefers-reduced-motion`, fundido de `160 ms`.
- **Propiedades permitidas:** solo `transform`, `opacity` y `clip-path`. Prohibido `transition: all`, `scale(0)` y `ease-in` en UI. Duraciones: pulsar `140 ms`, interfaz `200 ms`, hojas `420 ms`, giro `620 ms`. Hover siempre protegido con `@media (hover: hover) and (pointer: fine)`.

## 5. SEO, compartición y pruebas
- Metadatos completos en `index.html`: `og:title`, `og:description`, `og:image` (`1200 × 630`, < 300 KB, URL absoluta), `og:url`, `twitter:card`, `canonical`, JSON-LD `Person` (solo hechos comprobables), más `public/sitemap.xml`, `public/robots.txt` y `public/404.html`.
- Imágenes de proyectos servidas con `<picture>` (AVIF + WebP), `srcset`, `width`/`height` explícitos y `loading="lazy"` fuera del primer pantallazo.
- Antes de cerrar cualquier fase: `npm test && npm run typecheck && npm run lint && npm run build` en verde y verificación visual en Chrome real.
