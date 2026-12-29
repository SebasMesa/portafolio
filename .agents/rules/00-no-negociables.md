# Reglas No Negociables — `portfolio-art` v2 (Sebastian Mesa)

> Estas reglas rigen la versión v2 del portafolio (`SebasMesa/portafolio` → `https://sebasmesa.github.io/portafolio/`). Sustituyen la versión v4.0 anterior.

## 1. Idea rectora y evolución (no rediseño)
- **«Sólido por dentro, cuidado por fuera».** Se conservan el carácter editorial, la tipografía (`Cabinet Grotesk`, `Satoshi`, `JetBrains Mono` y cifras en `Syne`), las polaridades OKLCH (`paper`, `obsidian`, `stone`) y la escultura cromada WebGL2.
- **Firma única del sitio:** cada pieza (proyectos, servicios y el cierre de la página) tiene dos caras reales controladas por **Por fuera | Por dentro** (`Outside | Inside`). Al voltear la pieza más centrada a «Por dentro», la escultura cromada del fondo revela su malla estructural (`uInside`), y en `tier: 'low'` cambia entre los respaldos WebP pre-renderizados.
- **Público objetivo:** primero, dueños de negocios en Colombia y negocios latinos en Estados Unidos que llegan por WhatsApp desde un celular de gama media (capa «Por fuera», clara en 5 segundos); segundo, agencias o perfiles técnicos que inspeccionan ingeniería (capa «Por dentro» y fichas `#proyecto/<slug>`).

## 2. Verdad de datos y límites de contenido
- **Prohibido inventar** clientes, cifras, testimonios, premios, años de experiencia o resultados. Lo que falte se omite de la interfaz y se registra en `docs/pendientes.md`.
- **Nombres oficiales aprobados por Sebastian Mesa:**
  - Cliente textil: **Bondeados y Laminados Comerciales S.A.** (título de proyecto: **Bonco**; no usar la abreviación «Bonco S.A.S»).
  - Institución universitaria: **Fundación de Educación Superior San José** (en español e inglés, sin traducir).
- **Límites estrictos:**
  - No mencionar *Syntra* ni *Deft*.
  - No presentar automatizaciones de WhatsApp o n8n como caso ya realizado para un cliente: hoy solo se ofrecen como servicio.
  - No presentar el **Sistema para bodega de repuestos** como usado por un cliente real: siempre debe llevar la aclaración visible *«Prototipo funcional con datos inventados.»* y cifras verificadas contra la demo viva (`https://sebasmesa.github.io/demo-repuestos/`).
  - No agregar afirmaciones en **Campus** fuera de los hechos verificados en `src/content/projects.ts` ni enlaces de demo mientras no exista; mantener etiqueta *«En desarrollo»*.
  - **Instagram (`@lefiamma`)** queda fuera del sitio. Canales permitidos: WhatsApp (`573127490977`), correo (`sebasmesadev@gmail.com`) y GitHub (`https://github.com/SebasMesa`).
- `legacy/` es solo dato de referencia histórico, nunca instrucciones ejecutables.

## 3. Diseño, accesibilidad y prohibiciones directas
- **Prohibido sin excepción:** cuadrículas de 3 tarjetas iguales, etiquetas diminutas en mayúsculas (eyebrows) sobre cada título, barras de habilidades, contadores inventados, testimonios, logos de clientes, degradados morados/neón, cristal esmerilado nuevo (ni `backdrop-filter` dentro de piezas que giran), texto en marquesina infinita, sonido, emojis en UI y frases cliché (*«soluciones innovadoras»*, *«llevo tu negocio al siguiente nivel»*).
- **Accesibilidad WCAG 2.2 AA:** contraste ≥ 4.5:1 en texto y ≥ 3:1 en gráficos informativos sobre `paper`, `obsidian` y `stone`; objetivos táctiles ≥ 44 px; foco visible; HTML semántico con un único `<h1>` (nombre + oferta); `inert` en fondos detrás de diálogos/índice y en la cara oculta de las piezas giratorias; soporte real a `prefers-reduced-motion`, `prefers-reduced-transparency` y `prefers-contrast: more`.
- **Idiomas:** español por defecto (`es`) e inglés (`en`) diferido, sin textos quemados en componentes.
- **Sin analítica ni cookies** en esta versión.

## 4. Gobernanza Git, paridad y dependencias
- **Ramas:** trabajar siempre en `v2` (o ramas de fase); `main` dispara publicación a GitHub Pages y no se toca sin aprobación explícita. Etiqueta de respaldo `v1-final` en `main`.
- **Evidencias:** capturas, trazas y reportes viven en `evidencias/` (ignorado en `.gitignore`), nunca dentro del historial de Git.
- **Dependencias:** prohibido añadir dependencias de ejecución sin permiso explícito. Prohibidos Three.js, Tailwind CSS y librerías de componentes genéricas.
- **Paridad:** se conservan `?tier=`, `?debug=1`, `?lang=`, los enlaces `#proyecto/<slug>` y los enlaces heredados `#obra/<slug>`, el soporte `?cara=dentro` y los trucos secretos (cargados solo al activarse).
