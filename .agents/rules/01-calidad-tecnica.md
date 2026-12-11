# Estándares de Calidad Técnica y Rendimiento — `portfolio-art` v3.0

## 1. Presupuestos de rendimiento (60–120 FPS reales)
- **Reloj único `rAF`:** Un único callback en `gsap.ticker` (`lagSmoothing(0)`) coordina **Lenis (`autoRaf: false`)**, `ScrollTrigger.update()` y el `<canvas>` único WebGL2 (`OpticalFieldEngine`). Prohibido montar múltiples bucles `requestAnimationFrame` competidores.
- **Aislamiento GSAP vs. Motion:** GSAP (`@gsap/react` `useGSAP`) gobierna transiciones ligadas al scroll; Motion (`motion/react`) gobierna resortes interrumpibles, gestos y micro-interacciones. Prohibido animar el mismo nodo DOM con ambos.
- **LCP < 1.8 s / CLS < 0.02 / INP < 120 ms:** Fondo crítico en HTML/CSS antes de hidratar React/WebGL2; cero allocations en el render loop ni `setState` dentro de `rAF`, `scroll` o `pointermove`.
- **Tiers adaptativos (`tier: 'high' | 'medium' | 'low'`):**
  - Detección automática por hardware (`deviceMemory`, `hardwareConcurrency`, software renderer), `prefers-reduced-motion` y FPS reales, con override por query param (`?tier=low|medium|high` y `?debug=1`).
  - DPR acotado a `1.5` en `high` y `1.0` en `medium`/`low`. Respaldo CSS puro OKLCH en `low`, `reduced-motion` o ausencia de WebGL2.
- **Presupuesto de peso:** JS inicial comprimido objetivo `<= 95 KB` gzip, medido con cifras reales tras `npm run build`.

## 2. Tipografía, Motion y Sistema de Diseño
- Fuentes autoalojadas en `public/fonts/` en formato WOFF2 con `font-display: swap` y ajuste métrico de respaldo:
  - **Display:** *Mazius Display* (Regular + Extraitalic, SIL OFL 1.1).
  - **Cuerpo:** *Plus Jakarta Sans*.
  - **Técnica/Mono:** *JetBrains Mono* (`font-variant-numeric: tabular-nums`).
- Escala tipográfica fluida con `clamp()`, tracking óptico inverso al tamaño (`-0.035em` en hero, `0` en cuerpo, `+0.03em` en mono) y `max-inline-size: 62ch` en lectura.
- Disciplina de animación (Emil Kowalski + Apple Fluid Interfaces):
  - Solo propiedades de compositor (`transform`, `opacity`, `clip-path`, `filter: blur(<= 4px)`). Prohibido `transition: all`, `scale(0)` y `ease-in` en UI.
  - Feedback inmediato al presionar (`:active { transform: scale(0.97) }`) y estados `:hover` protegidos con `@media (hover: hover) and (pointer: fine)`.

## 3. Accesibilidad y preferencias de usuario
- Cumplimiento **WCAG 2.2 AA** en contraste texto/fondo en polaridades `obsidian` y `stone` (`>= 7:1` texto principal, `>= 3:1` foco visible), navegabilidad íntegra por teclado, foco visible y ARIA semántico.
- Soporte estricto para `prefers-reduced-motion: reduce` (fades suaves de opacidad, fondo óptico estático, sin secuestro de scroll), `prefers-reduced-transparency: reduce` (superficies sólidas en dock) y `prefers-contrast: more`.

## 4. Higiene de código, Git y entregables
- Estructura modular por dominio (`src/webgl/`, `src/motion/`, `src/sections/`, `src/config/`, `src/content/`, `src/i18n/`, `src/components/`, `src/styles/`).
- Commits convencionales (`chore:`, `feat:`, `fix:`, `perf:`, `docs:`) sobre `feat/v3-redesign`.
- Ningún script de auditoría o servidor temporal (`vite preview`, Chromium/Playwright, etc.) puede ejecutarse sin un *watchdog timeout* duro (`<= 90 s`), limpieza explícita del árbol de procesos hijos en Windows (`taskkill /F /T /PID`) dentro de `finally` y `process.exit(0)`.
