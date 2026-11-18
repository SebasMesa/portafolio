# Arquitectura Técnica (`v2.0` — Santuario Monolítico) — `portfolio-art`

> **Stack obligatorio:** Vite (`~8.3`) + React 19 (`~19.3`) + TypeScript (`strict: true`, cero `any`) + Three.js (`~0.187`, **WebGL2 `WebGLRenderer` + shaders modulares `GLSL 300 ES` + 1 pase HDR `HalfFloatType` propio**, descartando `three/webgpu`) + React Three Fiber (`~9.8`) + GSAP `ScrollTrigger` (`~3.15`) + Lenis (`~1.3`) + Zod (`~4.6`) + CSS Modules con Custom Properties nativas.
> **Prohibido:** Tailwind CSS, librerías de UI externas, múltiples `<Canvas>`, `MeshPhysicalMaterial` con `transmission` en tiempo real, `backdrop-filter: blur` y tarjetas UI flotantes sobre el santuario.

---

## 1. Árbol de Carpetas por Dominio (`v2.0`)

```text
portfolio-art/
├── index.html                        # Póster arquitectónico de penumbra LCP + preload de 2 WOFF2 críticos
├── package.json
├── tsconfig.json                     # strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true
├── vite.config.ts                    # Chunking manual, inyección de tokens de ACTIVE_PALETTE, minificador GLSL
├── public/
│   ├── fonts/                        # MaziusDisplay-*.woff2, PlusJakartaSans-*.woff2, JetBrainsMono-*.woff2 + OFL-1.1.txt
│   └── media/
│       └── works/                    # Activos optimizados WebP (bonco-hero.webp, etc.)
└── src/
    ├── main.tsx                      # Arranque único, inyección síncrona de tokens de ACTIVE_PALETTE
    ├── App.tsx                       # Orquestación <ArchitecturalPoster /> + <Canvas lazy /> + UI sin cajas + <ProjectDossier />
    ├── config/
    │   ├── theme.config.ts           # ACTIVE_PALETTE ('jade' | 'terracotta' | 'garnet') + tokens de penumbra/caliza y uniforms físicos
    │   ├── bootstrapTheme.ts         # Sincronía CSS Custom Properties antes del primer render
    │   └── quality.config.ts         # Detección de tier ('high' | 'medium' | 'low'), monitor adaptativo FPS y ?tier= / ?debug=1
    ├── content/                      # Intacto: projects.schema.ts, projects.ts, projectsIndex.ts, projects.test.ts
    ├── i18n/                         # Diccionarios bilingües ES/EN tipados + carga diferida en.ts
    ├── styles/
    │   ├── reset.css
    │   ├── fonts.css                 # @font-face autoalojados + fallbacks métricos anti-CLS
    │   ├── tokens.css                # Escala fluida clamp() + tokens de penumbra y lámina caliza
    │   └── global.css                # Base volcánica, :focus-visible de alto contraste, forced-colors, max 62ch
    ├── shaders/
    │   ├── noise.glsl                # Hash determinista, Worley celular, FBM acotado y campo de ondas uRipples[6]
    │   ├── translucentBlock.vert.glsl # Atributos por instancia, TBN tangente y posición local de bloque vítreo 3D
    │   ├── translucentBlock.frag.glsl # Transmisión subsuperficial dot(-L,N), Beer-Lambert, burbujas internas, Fresnel + GGX HDR
    │   ├── waterSurface.vert.glsl    # Campo de altura analítico h(x,t) + ring buffer uRipples[6]
    │   ├── waterSurface.frag.glsl    # Espejo de agua oscura (obsidiana), Fresnel IOR 1.333, reflejos de bloques y cáusticas localizadas
    │   ├── sunShaft.vert.glsl / .frag.glsl # Haces volumétricos aditivos (God rays) con atenuación Fresnel y profundidad suave
    │   ├── dustMotes.vert.glsl / .frag.glsl # Partículas Points ligeras (<= 200 en high, 0 en low/reduced) iluminadas dentro del haz
    │   └── materialRegistry.ts       # Fábrica de ShaderMaterials + texturas procedurales RGB (gobo SpotLight, basalto, travertino)
    ├── scene/
    │   ├── PavilionScene.tsx         # Único <Canvas> persistente WebGL2 (PCFSoftShadowMap)
    │   ├── PavilionWorld.tsx         # Mundo continuo de 4 estancias + orquestación lumínica y atmosférica
    │   ├── CinematicPostProcessing.tsx # 1 pase HDR (HalfFloatType): ACES Filmic, Bloom >= 0.88, grano 35mm y viñeta (<= 15 KB gzip)
    │   ├── architecturalGeometry.ts  # Geometrías fusionadas y bloques vítreos biselados 3D (ExtrudeGeometry)
    │   ├── galleryLayout.ts          # Motor paramétrico: monolito Campus (featured) + estelas modulares Bonco/+N + waypoints
    │   ├── CameraRig.tsx             # Spline CatmullRomCurve3 + dolly-in reversible (0 ms bajo reduced-motion)
    │   ├── CursorPhysicsBridge.tsx   # Ring buffer uRipples[6] + sesgo solar sin allocations por frame
    │   ├── components/
    │   │   ├── TranslucentTileScreen.tsx # Muros-celosía y tragaluces 3D instanciados con bastidores de piedra/bronce
    │   │   ├── ColoredSunShafts.tsx  # 1 SpotLight RGB + PCFSoftShadowMap + God rays volumétricos + motas de polvo
    │   │   └── DarkMirrorWater.tsx   # Lámina de espejo de agua oscura interactiva
    │   └── rooms/
    │       ├── SolarThresholdRoom.tsx # Estancia I: pasaje de basalto en penumbra + celosía 3D lateral/cenital (22°)
    │       ├── BasinGalleryRoom.tsx   # Estancia II: cámara doble altura, tragaluz vítreo, monolito Campus + estelas +N
    │       ├── BayArtworkPlates.tsx   # Placas y capturas integradas bajo iluminación de galería sin quemar blancos
    │       ├── LimestoneCraftRoom.tsx # Estancia III: muro de travertino cálido sombreado con luz rasante y rebote de agua
    │       └── DuskPatioRoom.tsx      # Estancia IV: patio crepuscular (6°) con luminarias sumergidas bajo bloques vítreos
    ├── scroll/                       # Lenis + GSAP ScrollTrigger diferidos tras primer paint
    ├── audio/                        # Intacto: AcousticsEngine.ts y audioBridge.ts (muted por defecto)
    └── components/
        ├── ArchitecturalPoster.tsx/.module.css # Póster CSS de penumbra volcánica LCP inmediato
        ├── SiteHeader.tsx/.module.css          # Cabecera transparente sin cajas: firma, 01-04, ES/EN, acústica
        ├── RoomNarrativeOverlay.tsx/.module.css # Tipografía monumental Estancia I sin tarjetas + scrim invisible >= 7:1
        ├── RoomSecondaryPlaque.tsx/.module.css  # Composición editorial asimétrica Estancias II-IV sin tarjetas
        ├── ProjectDossier.tsx/.module.css       # Lámina editorial opaca en caliza (#obra/<slug>) conservada intacta
        └── DebugHud.tsx/.module.css             # Telemetría en vivo (?debug=1)
```

---

## 2. Pipeline de Iluminación, Shaders y Post-Procesado (`v2.0`)

### 2.1 Claroscuro 90 / 10 y proyección cromática (`SpotLight.map` + `PCFSoftShadowMap`)
- **Penumbra monolítica (90 %):** Iluminación ambiental mínima (`AmbientLight` / `HemisphereLight` de intensidad contenida en tonos basalto/cielo crepuscular) sobre texturas procedurales de basalto volcánico y travertino (`CanvasTexture` albedo, normal y rugosidad en `MeshStandardMaterial` con `onBeforeCompile` para menisco húmedo y cáustica localizada).
- **Luz teñida filtrada (10 %):** Una única `THREE.SpotLight` principal detrás de la celosía 3D equipada con una `CanvasTexture` RGB generada desde `ACTIVE_PALETTE` (`glazeBody`, `causticColor`, `sunColor` y retícula de bastidor) y `castShadow = true` (`PCFSoftShadowMap`, `1024²` en `high`, `512²` en `medium`, desactivada en `low`). Al integrarse con `MeshStandardMaterial`, Three.js proyecta nativamente el mapa cromático RGB y las sombras suaves arquitectónicas de los bastidores y monolitos sobre muros, travertino y zócalos.
- **Luz de acento en Estancias III y IV (sin mapas de sombra extra):** Luz direccional rasante suave en el muro de travertino (Estancia III) y luz puntual mineral ascendente en el patio crepuscular (Estancia IV) al descender el sol de `22°` a `6°`.

### 2.2 Shader óptico de bloques vítreos 3D (`translucentBlock.frag.glsl`)
1. **Geometría biselada 3D (`InstancedMesh`):** Cada pieza es un prisma rectangular con bisel real (`ExtrudeGeometry`), inclinación artesanal por instancia (`±1.2°`) y bastidor metálico/pétreo oscuro alrededor.
2. **Transmisión subsuperficial y paralaje interno:**
   - Rayo de vista en espacio tangente desplaza micro-burbujas celulares e imperfecciones vítreas dentro del bloque.
   - Transmisión direccional trasera (`dot(-L, N)` + lóbulo *forward-scattering* Henyey-Greenstein) y absorción Beer-Lambert dependiente del espesor biselado: centro luminoso en `uGlazeBody`/`uCausticColor` y bordes densos en `uGlazeAbsorption`.
3. **Fresnel Schlick (`IOR 1.54`) + GGX especular + salida HDR:** Los núcleos retroiluminados superan el umbral `0.88` en espacio lineal HDR para activar el halo óptico sutil del pase de Bloom sin contaminar la penumbra circundante.

### 2.3 Haces volumétricos, motas de polvo y espejo de agua oscura
- **`ColoredSunShafts.tsx`:** Planos/prismas aditivos (`depthWrite: false`, atenuación Fresnel en los bordes del cono y gradiente de distancia) combinados con `Points` (`<= 200` motas en `high`, `<= 90` en `medium`, `0` en `low` o `reduced-motion`) cuya opacidad se multiplica por la pertenencia al volumen del haz cromático.
- **`DarkMirrorWater.tsx` (`waterSurface.frag.glsl`):** Base oscura obsidiana (`basaltDeep`) con ondas interactivas `uRipples[6]`, reflejo Fresnel (`IOR 1.333`) de las celosías y tragaluces luminosos, cáusticas Worley proyectadas exclusivamente bajo el cono de luz teñida y brillo mineral ascendente en Estancia IV.

### 2.4 Pase único de post-procesado HDR (`CinematicPostProcessing.tsx`)
Implementado directamente sobre `THREE.WebGLRenderTarget` (`HalfFloatType`, sin dependencias externas para permanecer `<= 15 KB` gzip dentro del chunk diferido del `<Canvas>`):
1. Captura la escena en HDR lineal (`HalfFloatType`, MSAA WebGL2 `samples` según hardware en `high`/`medium`).
2. Extrae altas luces con umbral estricto `>= 0.88` y aplica desenfoque separable compacto (`half-res` / `quarter-res`).
3. Compone el fotograma final en una pasada única aplicando:
   - Suma de **Bloom sutil** (`intensity ~ 0.35`) únicamente en bloques vítreos retroiluminados y especulares puros.
   - **ACES Filmic Tone Mapping** calibrado para preservar negros de basalto ricos y altas luces vítreas sin saturación digital.
   - **Micro-grano fílmico 35mm (`~0.028`)** (estático en `reduced-motion`) y **viñeteado óptico sutil**.
4. En `tier: 'low'`, el post-procesado FBO se desactiva automáticamente y el renderer dibuja directo con `THREE.ACESFilmicToneMapping` (`0 FBOs`).

---

## 3. Tiers Adaptativos (`quality.config.ts`)

| Parámetro | `high` | `medium` | `low` | `prefers-reduced-motion: reduce` |
| :--- | :---: | :---: | :---: | :---: |
| **DPR máx.** | `min(dpr, 2)` | `min(dpr, 1.5)` | `1` | Según tier (`<= 1.5`) |
| **Post-procesado HDR (`HalfFloatType`)** | Full (Bloom mip + ACES + grano + viñeta) | Compacto (Bloom 1 paso + ACES + grano + viñeta) | **Desactivado** (`0 FBOs`, ACES directo) | Grano estático (sin parpadeo temporal) |
| **`SpotLight` RGB + `PCFSoftShadowMap`** | Activo (`1024×1024`) | Activo (`512×512`) | **Desactivado** (`castShadow = false`) | Activo según tier |
| **Motas de polvo en haces** | `200` | `90` | `0` | **`0`** |
| **Ondas de cursor (`uRipples`)** | Hasta `6` | Hasta `3` | `0` | **`0`** |
| **Transición de cámara** | Spline continua + dolly `750 ms` | Spline continua + dolly `600 ms` | Spline lineal + dolly `350 ms` | **Cortes estáticos (`0 ms`)** |

---

## 4. Interfaz Editorial Sin Cajas y Expediente `<ProjectDossier />`

- **Estancia I–IV (`SiteHeader`, `RoomNarrativeOverlay`, `RoomSecondaryPlaque`):** Tipografía en piedra luminosa (`#F4EFE6` / `#F6EFE6` / `#F5EFEA`) flotando directamente sobre la arquitectura en penumbra con un gradiente atmosférico invisible (`linear-gradient` / `radial-gradient`, **sin `backdrop-filter: blur`** y sin cajas rectangulares), garantizando **WCAG 2.2 AA (`>= 7:1`)** en las 3 paletas (`jade`, `terracotta`, `garnet`).
- **`<ProjectDossier />` (`#obra/<slug>`):** Se mantiene intacto sobre lámina editorial opaca en piedra caliza (`--color-stone-elevated`), con validación Zod (`src/content/projects.ts`), *dolly-in* de `750 ms`, trampa de foco y cierre por `ESC`.
