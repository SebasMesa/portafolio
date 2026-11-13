# Arquitectura Técnica — `portfolio-art`

> **Stack obligatorio:** Vite (`~8.3`) + React 19 (`~19.3`) + TypeScript (`strict: true`, cero `any`) + Three.js (`~0.187`, **WebGL2 `WebGLRenderer` + shaders modulares `GLSL 300 ES` tipados**, descartando `three/webgpu`) + React Three Fiber (`~9.8`) + GSAP `ScrollTrigger` (`~3.15`) + Lenis (`~1.3`) + Zod (`~4.6`) + CSS Modules con Custom Properties nativas.
> **Prohibido:** Tailwind CSS, librerías de UI externas, múltiples `<Canvas>`, `MeshPhysicalMaterial` con `transmission` en tiempo real y assets de sonido/3D legados.

---

## 1. Árbol de Carpetas por Dominio

```text
portfolio-art/
├── index.html                        # Póster arquitectónico LCP inmediato + preload de 2 WOFF2 críticos
├── package.json
├── tsconfig.json                     # strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true
├── vite.config.ts                    # Chunking manual (three/gsap/lenis diferidos), glsl raw/vite-plugin, build analyzer
├── public/
│   ├── fonts/                        # MaziusDisplay-*.woff2, PlusJakartaSans-*.woff2, JetBrainsMono-*.woff2, Piazzolla-*.woff2 + OFL-1.1.txt
│   └── media/
│       └── works/                    # Activos optimizados WebP/AVIF (bonco-hero.webp, etc.)
└── src/
    ├── main.tsx                      # Arranque único, inyección de tokens de ACTIVE_PALETTE antes de hidratar UI
    ├── App.tsx                       # Orquestación <ArchitecturalPoster /> + <CanvasHost lazy /> + <HudOverlay /> + <ProjectDossier />
    ├── config/
    │   ├── theme.config.ts           # ACTIVE_PALETTE ('jade' | 'terracotta' | 'garnet') + paletas CSS y uniforms físicos
    │   └── quality.config.ts         # Detección de tier ('high' | 'medium' | 'low'), monitor adaptativo de FPS y ?tier= / ?debug=1
    ├── content/
    │   ├── projects.schema.ts        # Esquema Zod estricto + validadores condicionales de ficha
    │   ├── projects.ts               # Curaduría inicial cerrada exclusivamente a Campus y Bonco (extensible por objeto)
    │   └── profile.ts                # Datos factuales rescatados (Medellín, disponibilidad) y referencias a claves i18n
    ├── i18n/
    │   ├── types.ts                  # Contrato estricto compartido por todos los idiomas
    │   ├── es.ts                     # Diccionario por defecto (incluye etiquetas COPY-GEN documentadas)
    │   ├── en.ts                     # Diccionario inglés completo
    │   └── I18nProvider.tsx          # Estado ES/EN (?lang=, localStorage) + sincronía de hash #obra/<slug>
    ├── styles/
    │   ├── reset.css
    │   ├── fonts.css                 # @font-face autoalojados + fallback size-adjust anti-CLS
    │   ├── tokens.css                # Escala tipográfica clamp(), espaciado y variables sembradas desde theme.config.ts
    │   └── global.css                # Reglas WCAG focus-visible, prefers-reduced-motion y utilidades editoriales (max 62ch)
    ├── shaders/
    │   ├── noise.glsl                # Hash 2D determinista, Worley celular suavizado y FBM acotado por tier
    │   ├── glazeTile.vert.glsl       # Posicionamiento, matriz TBN tangente y coordenadas de celda cerámica
    │   ├── glazeTile.frag.glsl       # Bisel/menisco SDF, refracción aparente, Beer-Lambert, Fresnel Schlick, GGX y cáusticas
    │   ├── waterSurface.vert.glsl    # Campo de altura analítico h(x,t) + ring buffer de ondas de cursor
    │   ├── waterSurface.frag.glsl    # Fresnel agua (IOR 1.333), reflejo solar directo y tinte mineral sutil
    │   └── materialRegistry.ts       # Fábrica única de ShaderMaterials con defines por tier (#define TIER_HIGH/MED/LOW)
    ├── scene/
    │   ├── PavilionScene.tsx         # Único <Canvas> persistente, luces direccional solar + hemisférica mineral, post-fade LCP
    │   ├── galleryLayout.ts          # Motor paramétrico: calcula posición de Pabellón Campus, vanos modulares de Bonco/+N y waypoints
    │   ├── rooms/
    │   │   ├── SolarThresholdRoom.tsx # Estancia I: muro/plinto macro de azulejo vítreo + plano de agua inicial
    │   │   ├── BasinGalleryRoom.tsx   # Estancia II: Pabellón Campus (featured) + fila paramétrica de vanos <ProjectBay />
    │   │   ├── LimestoneCraftRoom.tsx # Estancia III: transición a piedra caliza mate bañada por reflejo de agua
    │   │   └── DuskPatioRoom.tsx      # Estancia IV: patinillo al ocaso con luminaria cálida/mineral bajo el esmalte
    │   ├── CameraRig.tsx             # Curva CatmullRomCurve3 vinculada a ScrollTrigger + dolly-in reversible al abrir ficha
    │   └── CursorPhysicsBridge.tsx   # Ring buffer de hasta 6 impulsos (cursor/tap) + sesgo especular sin allocations por frame
    ├── scroll/
    │   └── useArchitecturalScroll.ts # Sincronía única Lenis <-> GSAP ScrollTrigger + congelación al abrir ficha / reduced-motion
    ├── audio/
    │   └── AcousticsEngine.ts        # Web Audio API 100 % procedural (muted por defecto), ruido rosa filtrado + resonador cerámico
    └── components/
        ├── ArchitecturalPoster.tsx/.module.css # LCP instantáneo CSS previo al fade del Canvas WebGL
        ├── SiteHeader.tsx/.module.css        # Marca sobria, navegación por estancias, selector ES/EN y toggle de audio
        ├── RoomNarrativeOverlay.tsx/.module.css # Capas editoriales sincronizadas por estancia (Estancias I, II, III, IV)
        ├── ProjectDossier.tsx/.module.css    # Lámina opaca en piedra caliza al abrir proyecto (#obra/<slug>), focus-trap + ESC
        ├── DebugHud.tsx/.module.css          # Solo montado con ?debug=1: FPS, frametime, draw calls, DPR, tier activo
        └── IconGlyphs.tsx                    # Íconos vectoriales mínimos en SVG inline sin librerías externas
```

---

## 2. Pipeline de Renderizado (WebGL2 + GLSL 300 ES a 60 FPS)

### 2.1 Estrategia WebGL2 (`GLSL 300 ES`) sin `three/webgpu`, FBOs ni `MeshPhysicalMaterial transmission`

En `three@0.187.0` es clave proteger el presupuesto de descarga de `<= 215 KB` gzip para el motor 3D: importar `three/webgpu` introduce runtime WGSL/WebGPU adicional no amortizado en este presupuesto. Por tanto:

- **Decisión oficial de producción:** Único `<Canvas>` sobre **WebGL2 (`WebGLRenderer`, antialias según tier)** con shaders modulares **GLSL 300 ES** tipados (`src/shaders/*.glsl` importados vía `?raw` y compilados en `materialRegistry.ts`), **descartando `three/webgpu`**.
- **Cero render targets adicionales (`0 FBO passes`):** Ni transmisión física de doble pasada ni simulación ping-pong de fluidos ni post-procesado Bloom costoso; todo el realismo óptico (paralaje interno, micro-craquelado dentro del esmalte, Beer-Lambert, dispersión sutil RGB, Fresnel, GGX, celosía solar y cáusticas) ocurre en una sola pasada analítica por fragmento.

### 2.2 Modelo Físico Analítico del Azulejo Vítreo (`glazeTile.frag.glsl`)

Para cada fragmento sobre una baldosa dentro de la rejilla `uTileGrid`:

1. **Identidad artesanal de baldosa y junta mineral (`SDF`):**
   - Coordenada local de celda `cellUV = fract(vTileUv) - 0.5` e índice discreto `tileId = floor(vTileUv)`.
   - Hash determinista por baldosa `h = hash21(tileId)` produce:
     - Micro-desalineación normal de colocación manual ($\pm 1.2^\circ$).
     - Ligera variación térmica de cocción en la densidad de esmalte (`±8 %`).
   - Distancia al borde de la baldosa determina la **junta de mortero (`3.5 %`)** con surco cóncavo hacia `--color-mortar` (`roughness: 0.90`) y el **menisco vítreo en el borde del azulejo** (`edgePool`), donde la tensión superficial acumula más vidrio pigmentado.

2. **Refracción aparente y espesor de esmalte (Dual-Layer Parallax):**
   Calculando la dirección de vista en espacio tangente $\mathbf{V}_t$:
   $$\mathbf{uv}_{biscuit} = \mathbf{uv}_{cell} + \frac{\mathbf{V}_t}{\max(\mathbf{N}_{glaze} \cdot \mathbf{V}, 0.28)} \cdot d_{glaze} \cdot (1.0 + 0.65 \cdot edgePool)$$
   Esto desplaza ópticamente la base cerámica interna (arcilla/bizcocho con micro-grano mineral y sutiles venas vítreas) respecto a la superficie especular exterior sin requerir geometría doble ni refracción multipase.

3. **Absorción Beer-Lambert:**
   El trayecto de ida (sol) y vuelta (cámara) dentro de la capa vítrea de espesor local $d(u,v)$ atenúa la luz reflejada en el bizcocho:
   $$L_{opt} = d(u,v) \cdot \left(\frac{1}{\max(\mathbf{N}\cdot\mathbf{V}, 0.28)} + \frac{1}{\max(\mathbf{N}\cdot\mathbf{L}, 0.25)}\right)$$
   $$\mathbf{C}_{subsurface} = \mathbf{C}_{biscuit} \cdot \exp\bigl(-\sigma_{absorb} \cdot L_{opt} \cdot (1.0 - \mathbf{C}_{glazeBody})\bigr)$$
   Este modelo físico genera de forma orgánica la gradación real de una cerámica vidriada: centros más luminosos y traslúcidos, bordes profundos y saturados (`#0A4A3C` en Jade, `#8F2D0E` en Terracota, `#4D0F1C` en Granate).

4. **Fresnel de Schlick + GGX Rasante:**
   Con $n_{glaze} \in [1.53, 1.56] \implies F_0 \approx 0.045$, la reflexión especular rasante replica el destello nítido del sol directo (`uGlazeRoughness ≈ 0.075`) mezclado suavemente con la micro-ondulación del esmalte artesanal.

5. **Transición material a Estancia III (`uCeramicToStoneFactor`):**
   Interpola progresivamente los parámetros físicos hacia piedra caliza seca mate (`roughness: 0.82`, $d_{glaze} \to 0$, micro-porosidad mineral, sin juntas esmaltadas), manteniendo los reflejos de cáustica de agua proyectados desde el estanque cercano.

### 2.3 Cáusticas Solares y Ondas del Cursor (`Ring Buffer` O(1))

- **Campo de ondas analítico + interacción:**
  - Base continua: suma de 4 ondas armónicas cruzadas (`high`), 3 (`medium`) o 0 (`low` / `reduced-motion`).
  - Interacción cursor/toque: `CursorPhysicsBridge.tsx` escribe velocidad normalizada de puntero y pulsos discretos en un arreglo uniforme prealocado `uniform vec4 uRipples[6]` (`xy = posición mundial, z = timestamp nacimiento, w = amplitud`), sin asignar objetos JS por fotograma.
  - Decaimiento amortiguado $A(r, \Delta t) = w \cdot e^{-2.6 \Delta t} \cdot e^{-1.4 r} \cdot \sin(14 r - 11 \Delta t)$.
- **Proyección de cáusticas:**
  - Sobre las superficies sumergidas y la pared próxima de piedra, proyectamos las coordenadas del punto siguiendo $-\mathbf{L}_{sun}$, combinando un patrón Worley dual animado con la convergencia (segunda derivada aproximada) del campo $h(\mathbf{x}, t) + h_{ripple}$, modulando `uCausticColor` con atenuación por profundidad del agua.

### 2.4 Tiers Adaptativos y Overrides

| Parámetro | `high` | `medium` | `low` | `prefers-reduced-motion: reduce` |
| :--- | :---: | :---: | :---: | :---: |
| **DPR máx.** | `min(dpr, 2)` | `min(dpr, 1.5)` | `1` | Según tier (`<= 1.5`) |
| **Octavas FBM / Cáustica Worley** | 2 FBM + Worley dual + 4 ondas | 1 FBM + Worley simple + 3 ondas | Sin FBM + cáustica analítica simple + 0 ondas | Estática (`t = 0`, 0 ondas) |
| **Ondas de cursor (`uRipples`)** | Activas (hasta 6) | Activas (hasta 3) | Desactivadas (`0`) | Desactivadas (`0`) |
| **Reflejo agua** | Especular GGX + Fresnel | Fresnel simplificado | Tinte estático mineral | Tinte estático mineral |
| **Transición de cámara** | Curva spline continua + dolly 750ms | Curva spline continua + dolly 600ms | Curva spline lineal + dolly 350ms | **Cortes estáticos limpios por estancia (`0ms`)** |

Detección automática en `quality.config.ts` por `deviceMemory`, `hardwareConcurrency`, renderer GPU (`WEBGL_debug_renderer_info` heurístico para móviles/integradas) y monitoreo de FPS durante los primeros `90` frames (descenso escalonado automático si FPS sostenido `< 45`). Overrides exclusivos de desarrollo/auditoría: `?tier=low|medium|high` y `?debug=1`.

---

## 3. Coreografía Paramétrica de Cámara (`Lenis + GSAP ScrollTrigger`)

1. **Contenedor maestro de scroll:** Lenis gestiona el desplazamiento suave de `main` y alimenta un único `gsap.ticker` -> `ScrollTrigger.update()`.
2. **Motor de Galería Extensible (`galleryLayout.ts`):**
   - Recibe `projects` ya validado por Zod desde `src/content/projects.ts`.
   - Asigna el **Pabellón Principal** al proyecto marcado `featured: true` (**Campus**), ocupando una cámara más amplia y un marco monumental bañado por luz cenital.
   - Ordena el resto de proyectos (`Bonco`, y cualquier objeto futuro agregado al array) en una galería longitudinal modular a lo largo del canal de agua, calculando automáticamente posición `X/Z`, encuadre de cámara (`pose`), pose de `dolly-in` y altura de sección HTML equivalente (`bayScrollVh`) sin tocar código de escena ni layouts.
3. **Secuencia de Estancias (`progress ∈ [0, 1]`):**
   - `0.00 – 0.22`: **Estancia I — Umbral Solar** (macro sobre azulejo vítreo y cáustica viva; `Elevation 24°`).
   - `0.22 – 0.62`: **Estancia II — Galería del Estanque** (tramo dinámico proporcional a `projects.length`: Pabellón *Campus* → Vano 1 *Bonco* → futuros vanos).
   - `0.62 – 0.82`: **Estancia III — Muro de Caliza / Oficio** (paneo hacia piedra caliza mate con luz rebotada del estanque).
   - `0.82 – 1.00`: **Estancia IV — Patinillo de Contacto** (descenso solar hacia `Elevation 9°` e iluminación mineral sumergida bajo el borde del estanque).
4. **Protocolo de apertura/cierre de ficha (`#obra/<slug>`):**
   - Al hacer clic o navegar por hash `#obra/<slug>`:
     1. Se captura estado actual (`savedScroll = lenis.scroll`, `lastFocusEl`).
     2. `lenis.stop()`; GSAP interpola la cámara al `dollyPose` del vano elegido (`0.75s` `power3.inOut`; `0ms` si `reducedMotion`).
     3. Se monta `<ProjectDossier />` (lámina opaca `--color-stone-elevated`, sin `backdrop-filter`) con scroll interno aislado (`data-lenis-prevent`), trampa de foco y tecla `ESC`.
     4. Al cerrar: desmonta ficha → regresa cámara exactamente al pose de galería → `lenis.start()` → devuelve foco al botón origen → limpia `#obra/<slug>` sin perder posición.

---

## 4. Registro Extensible de Proyectos (`Zod`) y Bilingüismo

### 4.1 Contrato Zod (`src/content/projects.schema.ts`)

```ts
// Especificación de contrato — código de aplicación se implementará en Fase 3
LocalizedTextSchema = z.object({ es: z.string().min(1), en: z.string().min(1) })
MediaAssetSchema = z.object({
  src: z.string().min(1),
  alt: LocalizedTextSchema,
  caption: LocalizedTextSchema.optional(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
})
EngineeringDecisionSchema = z.object({
  title: LocalizedTextSchema,
  context: LocalizedTextSchema,
  decision: LocalizedTextSchema,
  implication: LocalizedTextSchema,
})
ProjectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  featured: z.boolean().default(false),
  order: z.number().int().nonnegative(),
  status: z.enum(['published', 'curated_minimal']),
  category: LocalizedTextSchema.optional(),
  year: z.string().optional(),
  role: LocalizedTextSchema.optional(),
  summary: LocalizedTextSchema.optional(),
  scope: LocalizedTextSchema.optional(),
  stack: z.array(z.string().min(1)).default([]),
  architecture: z.object({
    overview: LocalizedTextSchema,
    modules: z.array(z.object({ name: z.string(), responsibility: LocalizedTextSchema })).min(1),
  }).optional(),
  engineeringDecisions: z.array(EngineeringDecisionSchema).optional(),
  gallery: z.array(MediaAssetSchema).default([]),
  links: z.object({
    live: z.string().url().optional(),
    repo: z.string().url().optional(),
  }).optional(),
})
```

- **Regla de renderizado cero-invención:** Ninguna sección dentro de `<ProjectDossier />` se renderiza si su campo correspondiente en el objeto validado es `undefined` o arreglo vacío.
- Para agregar un tercer proyecto en el futuro: basta añadir un archivo/objeto validado en `src/content/projects.ts` y su imagen en `public/media/works/`.

### 4.2 Arquitectura Bilingüe (`ES` por defecto / `EN`) y Audio Procedural

- **Idioma:** Arranca en `'es'` salvo que exista preferencia guardada en `localStorage` o `?lang=en`. Diccionarios tipados estáticamente con `satisfies Record<...>` en `src/i18n/es.ts` y `src/i18n/en.ts`.
- **Audio Web Audio API (`AcousticsEngine.ts`):**
  - Instancia diferida (**lazy initialization únicamente en el primer gesto del usuario al activar sonido**; estado inicial siempre `muted = true`).
  - Cadena de nodos sin buffers de audio externos:
    1. Generador de ruido rosa por filtro IIR sobre `AudioBufferSourceNode` en bucle -> filtro `BiquadFilterNode` (`bandpass`, frecuencia central modulada suavemente de `240 Hz` a `520 Hz` según velocidad de cámara/scroll y ganancia mínima `0.025`).
    2. Resonador modal breve (`2` filtros `bandpass` de Q alto en frecuencias armónicas minerales + envolvente exponencial de `180 ms`) al pulsar un vano cerámico o abrir ficha.
    3. Suspensión automática en `visibilitychange` (`document.hidden`) o al activarse `prefers-reduced-motion: reduce`.
