# Estándares de Calidad Técnica y Rendimiento — portfolio-art

## 1. Presupuestos de rendimiento (60 FPS reales)
- **Canvas único persistente:** Un solo `<Canvas>` **WebGL2 (`WebGLRenderer` + shaders modulares `GLSL 300 ES` tipados, descartando `three/webgpu` para proteger `<= 215 KB` gzip)** sincronizado con el scroll de Lenis y GSAP ScrollTrigger. Prohibido montar múltiples contextos WebGL.
- **LCP < 2.2 s / CLS < 0.05 / INP < 150 ms:** Renderizar póster/fondo arquitectónico CSS inmediato antes de fundir el `<Canvas>` para garantizar LCP instantáneo.
- **Tiers adaptativos de calidad (`tier: 'high' | 'medium' | 'low'`):**
  - Detección automática según GPU, `deviceMemory`, `hardwareConcurrency` y FPS reales, con override disponible solo por query param de desarrollo (`?tier=low|medium|high` y `?debug=1`).
  - DPR acotado a `[1, 2]` en `high`, `[1, 1.5]` en `medium` y `1` en `low`.
  - Prohibido `MeshPhysicalMaterial` con `transmission` en tiempo real sobre geometrías complejas; simular refracción vítrea, espesor cerámico, Fresnel y cáusticas mediante shaders `GLSL 300 ES` personalizados de bajo costo.
- **Presupuesto de peso:** JS inicial comprimido (sin chunks diferidos de Three.js si se cargan tras primer paint, o bundle total inicial) optimizado y medido con cifras reales en cada fase.

## 2. Tipografía y sistema de diseño
- Fuentes autoalojadas en `public/fonts/` en formato WOFF2 con `font-display: swap` y métricas de reserva para CLS ~ 0:
  - **Display (títulos):** *Mazius Display* (OFL) o *Boska* (Fontshare), con *Piazzolla* (OFL variable) como respaldo editorial verificado.
  - **Cuerpo:** *Plus Jakarta Sans*.
  - **Técnica/Mono:** *JetBrains Mono* (numerales tabulares `font-variant-numeric: tabular-nums`).
- Escala tipográfica fluida con `clamp()`, `text-wrap: balance` en titulares y ancho de lectura `<= 62ch`.

## 3. Accesibilidad y movimiento
- Cumplimiento **WCAG 2.2 AA** en contraste texto/fondo en las 3 paletas (`jade`, `terracotta`, `garnet`), navegabilidad completa por teclado, foco visible arquitectónico y etiquetas ARIA semánticas.
- Soporte estricto para `prefers-reduced-motion: reduce`: congela la cámara en vistas estáticas limpias, detiene ondas continuas y mantiene el contenido 100 % legible y navegable.
- Audio generativo (Web Audio API): estrictamente opcional, silenciado al entrar (`muted` por defecto) y activable mediante control explícito.

## 4. Higiene de código, Git y entregables
- Estructura modular por dominio (`src/scene/`, `src/shaders/`, `src/config/`, `src/content/`, `src/i18n/`, `src/components/`, `src/styles/`).
- Commits convencionales (`chore:`, `feat:`, `fix:`, `perf:`, `docs:`) sobre ramas por fase (`phase-0/fundacion`, `phase-1/escena-y-shader`, etc.).
- Ningún script de auditoría o servidor temporal (`vite preview`, Chromium/Playwright, etc.) puede ejecutarse sin un *watchdog timeout* duro (`<= 90 s`), limpieza explícita del árbol de procesos hijos en Windows (`taskkill /F /T /PID`) dentro de un bloque `finally` y salida explícita con `process.exit(0)` para evitar procesos huérfanos bloqueados.
- Al cierre de cada fase, eliminar cualquier `repomix-output*.xml` previo en la raíz y regenerar un `repomix-output.xml` limpio (excluyendo `node_modules`, `dist`, `.git`, `legacy` y binarios) para auditoría externa.
