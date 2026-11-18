# BLUEPRINT MAESTRO · `portfolio-art` (`v2.0` — Sebastian Mesa)

> **Propósito de este documento:** Memoria viva y norte creativo, sensorial, arquitectónico y técnico de `portfolio-art`. Siempre que el agente necesite recordar la intención profunda del dueño, el tono emocional de la obra, el comportamiento de la luz/agua/vidrio/piedra, las reglas de curaduría o los estándares de ingeniería, **debe leer este archivo completo antes de tomar decisiones o escribir código**.
>
> **Gobernanza:** Complementa (y nunca contradice) a `.agents/rules/00-no-negociables.md`, `.agents/rules/01-calidad-tecnica.md` y `docs/*`. Ante cualquier vacío no resuelto aquí, el agente debe aplicar `/grill-me` (una pregunta a la vez con opción recomendada por defecto) en lugar de improvisar.

---

## 1. El Alma de la Obra: Santuario Monolítico de Penumbra y Luz Teñida (`v2.0`)

### 1.1 Evolución desde `v1.0.0` y ambición real
Tras la evaluación de `v1.0.0`, el dueño descartó el concepto literal de "piscina abierta clara", los planos lisos de apariencia plana/caricaturesca y las tarjetas blancas repetidas en la esquina inferior izquierda.

El norte creativo de **`v2.0`** transforma el portafolio en un **Santuario Monolítico de Penumbra y Luz Teñida**: una obra arquitectónica terminada e introspectiva pensada para que cualquier director creativo, jurado de premios internacionales o cliente técnico exigente se detenga en los primeros **dos segundos** con asombro genuino.

El principio rector es absoluto:
> **90 % penumbra monolítica en piedra volcánica/basalto oscuro y travertino sombreado; 10 % luz solar intensa filtrada a través de celosías y tragaluces 3D de bloques vítreos translúcidos que tiñen el aire, la piedra y el espejo de agua oscura con el color mineral de la paleta activa.**

### 1.2 La materialidad central (Penumbra mineral, vidrio colado y espejo obsidiana)
1. **Basalto volcánico y travertino sombreado:** Masas arquitectónicas pesadas, juntas profundas de sombra (*shadow gaps*), pilares monolíticos y sillares con relieve mineral real. No es un espacio doméstico ni una piscina al aire libre; es un recinto monumental silencioso.
2. **Bloques vítreos translúcidos en 3D (`TranslucentTileScreen`):** Muros-celosía y tragaluces compuestos por piezas gruesas biseladas de vidrio/cerámica esmaltada translúcida (`InstancedMesh`) alojadas en bastidores profundos de piedra oscura y bronce patinado. Cuando el sol incide por detrás, los bloques **brillan desde dentro como vidrio colado real** mediante transmisión subsuperficial direccional (`dot(-L, N)`), espesor Beer-Lambert (centro luminoso y translúcido, bordes biselados densos y saturados), micro-burbujas internas con paralaje tangente, Fresnel Schlick (`IOR ~ 1.54`) y destello especular GGX.
3. **Luz proyectada y haces volumétricos (`ColoredSunShafts`):** Una `THREE.SpotLight` con mapa cromático RGB procedural (`CanvasTexture` de la retícula activa) y sombras suaves (`PCFSoftShadowMap`, desactivada en `tier: 'low'`) proyecta patrones reales de luz coloreada y sombras arquitectónicas sobre la piedra, los monolitos y el agua, acompañada de haces volumétricos aditivos (*God rays*) y una nube sutil de motas de polvo atmosférico (`<= 200–220` partículas en `high`, `0` en `low` / `reduced-motion`) que solo se encienden al cruzar el haz coloreado.
4. **Espejo de agua oscura (`DarkMirrorWater`):** Lámina de agua mineral oscura (espejo obsidiana) a ras del suelo monolítico, con ondas interactivas de cursor (`uRipples[6]`), reflejo Fresnel profundo de los bloques luminosos y cáusticas cromáticas proyectadas únicamente donde incide el haz solar.

### 1.3 Referentes de actitud (Principios, nunca copias)
- **Luis Barragán (Casa Gilardi / Capilla de las Capuchinas):** Claroscuro emocional donde un muro en penumbra se transfigura al recibir un único haz de luz teñida.
- **Peter Zumthor (Termas de Vals) & Tadao Ando (Iglesia de la Luz):** Gravedad material, masa pétrea honesta, juntas de sombra precisas y encuentro silencioso entre piedra, agua oscura y luz rasante.
- **Estado del arte web (Awwwards SOTY / Developer Award):**
  - *Igloo Inc:* Someter toda la experiencia a una ley física y material ejecutada con obsesión cinematográfica.
  - *Lando Norris:* Continuidad espacial gobernada por un eje que evoluciona la atmósfera lumínica por capítulo sin cortes bruscos.
  - *fromanother:* Hacer que la refracción óptica y la transmisión vítrea sean la firma de identidad misma del sitio.

---

## 2. Sistema Cromático Exótico Configurable por Código

### 2.1 Regla de control
- La atmósfera completa del sitio (Custom Properties CSS, póster de penumbra, proyección RGB del `SpotLight`, haces volumétricos, absorción Beer-Lambert de bloques vítreos y luminarias del ocaso) se gobierna desde **una única constante** en `src/config/theme.config.ts`:
  ```ts
  export const ACTIVE_PALETTE: PaletteId = 'jade'; // 'jade' | 'terracotta' | 'garnet'
  ```
- **Prohibido incluir un selector de color en la interfaz pública.** El cambio de paleta es una decisión curatorial del dueño por código.

### 2.2 Las tres paletas minerales sobre penumbra volcánica
Cada paleta combina un cuerpo de penumbra volcánica oscura (nunca `#000` plano) con luz mineral intensa y láminas de piedra caliza opaca para expedientes `<ProjectDossier />`, verificadas matemáticamente bajo **WCAG 2.2 AA**:

1. **`jade` *(Por defecto — Jade Imperial Vítreo)*:**
   - **Penumbra:** Basalto volcánico profundo (`#0B100E`) y travertino en sombra (`#161D1A`) con tipografía piedra luminosa (`#F4EFE6`).
   - **Luz teñida:** Vidrio nefrita profundo (`#0A4A3C` → `#177E65`) atravesado por haces y cáusticas aguamarina-esmeralda (`#5CE1B8`).
2. **`terracotta` *(Variante 2 — Terracota Solar Esmaltada)*:**
   - **Penumbra:** Basalto espresso volcánico (`#120D0B`) y estuco sombreado (`#201713`) con piedra luminosa (`#F6EFE6`).
   - **Luz teñida:** Vidrio ámbar-terracota quemado (`#8F2D0E` → `#D94E1F`) con haces solares miel incandescente (`#FFA45B`).
3. **`garnet` *(Variante 3 — Granate Almandino Vítreo)*:**
   - **Penumbra:** Basalto almandino oscuro (`#110B0D`) y pizarra sombreada (`#1D1316`) con marfil luminoso (`#F5EFEA`).
   - **Luz teñida:** Vidrio rubí-granate translúcido (`#4D0F1C` → `#8F1D35`) que tiñe el aire de destellos rosado-ámbar (`#F28B82`).

---

## 3. Arquitectura Espacial: El Santuario de 4 Estancias Continuas

Un único `<Canvas>` persistente (WebGL2 + GLSL 300 ES + 1 pase único de post-procesado HDR `HalfFloatType` degradado en `low`, `60 FPS`) sincronizado con **Lenis + GSAP ScrollTrigger** guía al visitante por 4 estancias continuas:

| Estancia | Nombre | Escala, Luz y Material | Propósito y Emoción |
| :--- | :--- | :--- | :--- |
| **I** | **Umbral de Luz Filtrada** *(Hero)* | Pasaje estrecho y alto en penumbra volcánica; celosía 3D lateral/cenital de bloques vítreos filtrando sol rasante (`22°`) con haces volumétricos y polvo iluminado | **Asombro inmediato.** Tipografía monumental `Sebastian Mesa` integrada directamente en la sombra arquitectónica sin tarjetas ni cajas UI |
| **II** | **Sala del Espejo y los Monolitos** *(Obras)* | Cámara monumental de doble altura sobre el espejo de agua oscura con tragaluz cenital vítreo; **Campus** (`featured: true`) suspendido como monolito escultórico y **Bonco S.A.S** (`+N`) en estelas alineadas en perspectiva | **Reverencia curatorial.** Arquitectura paramétrica (`galleryLayout.ts`) que refleja obras reales en el agua oscura sin aspecto de tarjetas ni piscina |
| **III** | **Muro de Caliza y Materia** *(Perfil)* | Transición táctil hacia un muro monolítico de travertino/caliza cálida en sombra suave, tallado con sillares y bañado por luz rasante y rebote tenue del agua | **Claridad y verdad.** Criterio Full Stack, ubicación (`Medellín, Colombia`) y disponibilidad (`Freelance / Full-time`) con filetes finos de `1px` |
| **IV** | **Patio del Ocaso** *(Cierre)* | El sol desciende a `6°`; la arquitectura entra en penumbra crepuscular y se encienden **luminarias minerales sumergidas bajo los bloques vítreos del patio**, proyectando luz coloreada ascendente | **Cercanía sin fricción.** Invitación directa: copiado en 1 clic de `sebasmesadev@gmail.com`, GitHub `@SebasMesa` e Instagram `@lefiamma` |

### Extensibilidad paramétrica de la Estancia II (`galleryLayout.ts`)
- Añadir una nueva obra en `src/content/projectsIndex.ts`, `src/content/projects.ts` y `src/scene/bayMediaCatalog.ts` (con su captura en `public/media/works/`) genera automáticamente su estela arquitectónica en el espejo de agua, calcula `pose` y `dollyPose` y redistribuye el tramo de scroll sin editar la escena 3D ni el CSS.

---

## 4. Lenguaje Visual Cinematográfico, Tipografía y Prohibiciones Absolutas

### 4.1 Tipografía de autor y UI sin cajas
- **Display monumental:** **Mazius Display** (*Collletttivo*, `SIL OFL 1.1`, autoalojada `.woff2`). En Estancia I despliega `Sebastian Mesa` en `clamp(3.25rem, 7.5vw, 8.25rem)` en tono piedra luminosa (`#F4EFE6`) directamente sobre el área sombreada, respaldado por un gradiente atmosférico invisible (`linear-gradient` / `radial-gradient`, **prohibido `backdrop-filter: blur`**) garantizando contraste **WCAG 2.2 AA (`>= 7:1`)**.
- **Cuerpo y lectura:** **Plus Jakarta Sans** (`<= 62ch`).
- **Coordenadas, índices y metadatos:** **JetBrains Mono** (`font-variant-numeric: tabular-nums`).
- **Cabecera minimalista:** Sin fondo ni bordes de caja; firma `Sebastian Mesa`, índices `01`–`04`, conmutador `ES / EN` y control de `Acústica del recinto` (`muted` por defecto).
- **Lista negra tipográfica:** Prohibidas *Instrument Serif*, *Playfair Display*, *Cormorant Garamond*, *Fraunces*, *Cinzel*, *Inter*, *Space Grotesk*, *Poppins* y *Montserrat*.

### 4.2 Pipeline cinematográfico (`CinematicPostProcessing.tsx`)
- **1 pase único HDR (`HalfFloatType`):** *ACES Filmic Tone Mapping* + *Bloom* selectivo de umbral alto (`>= 0.88`, intensidad `~0.35`, solo sobre los bloques translúcidos retroiluminados y especulares puros) + micro-grano fílmico 35mm (`~0.028`) + viñeteado óptico sutil (`<= 15 KB` gzip dentro del chunk diferido del `<Canvas>`).
- En `tier: 'low'` o `prefers-reduced-motion: reduce`, el post-procesado se simplifica o desactiva automáticamente para sostener `>= 58–60 FPS`.

### 4.3 Lo que está prohibido sin excepción ("Cero AI Slop")
- Tarjetas blancas rectangulares superpuestas al lienzo 3D, barras sólidas de cabecera tipo SaaS, `backdrop-filter: blur`, fondos `#000` puros sin matiz mineral, degradados neón/morado/cian, blobs 3D genéricos, contadores inventados y restos de `legacy/` (`/dev`, `.glb` anteriores, música con copyright, correo hotmail, nacimiento).
- **Excepción editorial preservada:** El expediente `<ProjectDossier />` (`#obra/<slug>`) mantiene intacta su lámina editorial opaca en piedra caliza (`--color-stone-elevated`), su validación Zod, trampa de foco y cierre con `ESC`.

---

## 5. Experiencia Sensorial e Interacción

1. **Física del cursor sobre el espejo de agua (`CursorPhysicsBridge`):** Ondas amortiguadas (`uniform vec4 uRipples[6]`, cero allocations por frame) y sesgo solar suavizado; desactivadas en `low` y `reduced-motion`.
2. **Apertura de expediente (`#obra/<slug>` -> `<ProjectDossier />`):** Pausa Lenis, ejecuta *dolly-in* de `750 ms` hacia la estela seleccionada, abre lámina opaca con trampa de foco y retorna limpiamente a la galería al cerrar.
3. **Bilingüismo nativo (`ES` / `EN`):** Español por defecto, conmutador instantáneo en cabecera y diccionarios tipados sin texto quemado.
4. **Acústica generativa procedural (`AcousticsEngine.ts`):** `muted` por defecto, 100 % procedural Web Audio API, suspendida automáticamente en `document.hidden` o `prefers-reduced-motion`.
5. **Accesibilidad (`WCAG 2.2 AA`) y `prefers-reduced-motion: reduce`:** Navegación íntegra por teclado (`Tab`, `Enter`, `ESC`), foco visible `>= 3:1` y cortes estáticos limpios (`0 ms`) con cámara y agua congeladas cuando `reduced-motion` está activo.

---

## 6. Inventario Factual Verificado (Cero Invención)

> Todo dato aquí listado proviene de fuentes reales verificadas del dueño. Lo que aún falte se mantiene en `docs/pendientes.md` y **jamás se inventa**.

### 6.1 Autor y contacto permitido
- **Nombre público:** `Sebastian Mesa`
- **Ubicación:** `Medellín, Colombia`
- **Enfoque:** Desarrollador Full Stack (arquitectura web, interfaces y sistemas interactivos)
- **Disponibilidad:** `Freelance / Full-time`
- **Canales autorizados:**
  - Email (copia en 1 clic): `sebasmesadev@gmail.com`
  - GitHub: `https://github.com/SebasMesa` (`@SebasMesa`)
  - Instagram: `https://instagram.com/lefiamma` (`@lefiamma`)

### 6.2 Proyecto 1 (Obra Mayor · `featured: true`): **Campus (`Syntra Campus` / `campus-v2`)**
- **Naturaleza del proyecto:** Plataforma educativa práctica de programación web en español enfocada en educación media (grados 10° y 11°), donde el estudiante aprende escribiendo código real (`HTML`, `CSS` y `JavaScript`) directamente en el navegador con retroalimentación paso a paso y verificación automática.
- **Arquitectura e ingeniería verificada:**
  - **Monorepo modular (`pnpm`):** Separación estricta entre aplicación web (`apps/web`), sistema de diseño accesible (`packages/ui`), configuración transversal e i18n (`packages/config`), capa de datos (`packages/db`) y contenido curricular tipado (`packages/content`).
  - **Sistema de diseño propio sobre tokens OKLCH:** Dos temas calibrados (*Cámara clara* `#F6F7F4` y *Tinta fría* `#090B0F`), 15 componentes accesibles sobre `@base-ui/react`, 5 primitivos adaptados al hardware y tipografía autoalojada.
  - **Seguridad y gobernanza automatizada:** Cabeceras HTTP CSP con *nonces* criptográficos por petición, aislamiento de rutas internas, arquitectura preparada para Supabase/PostgreSQL con Row Level Security (RLS) y verificación continua en CI (WCAG, lint anti-plantilla, presupuesto JS, `gitleaks`).
- **Stack verificado:** `Next.js 16`, `React 19`, `TypeScript`, `Base UI`, `OKLCH Tokens`, `Supabase`, `PostgreSQL RLS`, `Vitest`.

### 6.3 Proyecto 2 (Estela Modular 1 · `featured: false`): **Bonco (`Bonco S.A.S`)**
- **Categoría:** `Catálogo Web & Presencia Digital` (`Web Catalog & Digital Presence`)
- **Enlace verificado:** `https://bonco.com.co`
- **Resumen verificado (`legacy`):** Digitalización del catálogo de productos y presencia online profesional para visualizar colecciones de moda de manera fluida y estructurada.
- **Stack verificado:** `PHP`, `TailwindCSS`, `MySQL`
- **Activo visual disponible:** `public/media/works/bonco-hero.webp` (`1560×638`).

---

## 7. Estándares de Ingeniería y Metodología (`v2.0`)

1. **Stack técnico:** `Vite` + `React 19` + `TypeScript` (`strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, cero `any`) + `Three.js` (`WebGL2` + shaders `GLSL 300 ES` + 1 pase HDR `HalfFloatType`) + `@react-three/fiber` + `GSAP (ScrollTrigger)` + `Lenis` + `Zod` + `CSS Modules`.
2. **Higiene Windows y verificación:** Todo script temporal de navegador/auditoría utiliza *watchdog timeout* duro (`<= 90 s`), `taskkill /F /T /PID` en `finally` y `process.exit(0)`. Toda métrica reportada (FPS, frame time, draw calls, LCP, CLS, pesos gzip) se mide directamente sobre `npm run build` + `vite preview`.
3. **Entrega limpia:** Commits convencionales sobre `feat/v2-sanctuary-overhaul` y regeneración de `repomix-output.xml` limpio en raíz antes de esperar `APROBADO V2`.
