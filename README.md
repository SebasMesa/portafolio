# Portafolio de Sebastian Mesa

Sitio en vivo: https://sebasmesa.github.io/portafolio/

Páginas web, sistemas y automatizaciones para negocios. React 19, TypeScript estricto, escultura 3D propia en WebGL2, GSAP y CSS Modules.

## Comandos

| Comando | Qué hace |
| :--- | :--- |
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Pruebas (incluye la validación de todo el contenido) |
| `npm run lint` | ESLint sin avisos |
| `npm run build` | Tipos, compilación, HTML prerenderizado y `404.html` |

Parámetros de diagnóstico: `?tier=low|medium|high`, `?debug=1`, `?lang=en`.

## Dónde está cada cosa

- `src/content/projects.ts`: proyectos (el primero es la demo de repuestos).
- `src/content/craft.ts`: "Qué puedo hacer", en palabras simples y en técnico.
- `src/i18n/es.ts` y `en.ts`: todos los textos.
- `src/sections/sectionsMeta.ts`: orden de secciones y cuáles salen en el encabezado.
- `scripts/prerender.mjs`: escribe el HTML generado en `dist/index.html`.
- `.agents/rules/`: reglas para agentes de código. Léelas antes de cambiar algo.

## Agregar un proyecto

1. Capturas `.webp` en `public/media/works/` (computador 1600×1000 y, si hay, celular 640 de ancho).
2. Un objeto nuevo en `src/content/projects.ts` con `line` (una frase simple) y `preview`.
3. `npm test && npm run build`.
