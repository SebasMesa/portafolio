# Calidad técnica · Portafolio v3

## Rendimiento (medido el 30 dic 2026)
- JavaScript inicial: ~148 KB gzip (React 68, app 35, GSAP 45). No agregar dependencias de ejecución sin permiso.
- Motion solo dentro de la ficha de proyecto y los trucos ocultos (carga diferida). Zod nunca en el cliente.
- Lenis solo con mouse; en pantallas táctiles, desplazamiento nativo.
- `dist/index.html` se genera con React en el servidor (`scripts/prerender.mjs`) y trae todo el contenido en español; la hoja de estilos principal va incrustada.
- El primer render debe coincidir con el del servidor: nada de leer `window`, `matchMedia` ni la hora durante el render. Usar efectos. Cero avisos de hidratación.
- La portada se anima solo con CSS (no espera a React). Su texto nunca empieza con `opacity: 0`.
- Lighthouse de referencia: escritorio 100/100/100/100; celular accesibilidad, buenas prácticas y SEO en 100.

## Animación
- Un solo reloj (`gsap.ticker`). Solo `transform`, `opacity` y `clip-path`. Respetar `prefers-reduced-motion`.
- En secciones de lectura la escultura se atenúa (`OpticalCanvas.module.css`) y se aleja (`theme.config.ts`): nunca debe tapar un párrafo.

## Accesibilidad
- WCAG 2.2 AA en los tres fondos. Usar `var(--ink-primary)` y `var(--ink-secondary)`, no colores fijos, porque el fondo cambia al desplazarse.
- Objetivos táctiles de 44 px. Menú con foco atrapado, Escape y `inert` en el contenido de fondo.
