# Sistema Visual y Tipográfico — `portfolio-art`

> **Principio rector:** Obra arquitectónica terminada y habitada — azulejos cerámicos vítreos semi-translúcidos observados a escala íntima/macro, atravesados por luz solar directa y cáusticas de agua en movimiento, engastados en piedra caliza mineral.
> **Control cromático:** Gobernado **exclusivamente** por `ACTIVE_PALETTE` en `src/config/theme.config.ts` (`'jade' | 'terracotta' | 'garnet'`). **Sin selector de paleta en la interfaz pública.**

---

## 1. Paletas Arquitectónicas y Tokens CSS Nativos

En tiempo de arranque, `theme.config.ts` inyecta las Custom Properties en `:root` (y el póster CSS inicial en `index.html` comparte el valor por defecto `jade` antes de hidratar React/WebGL para evitar destellos o saltos).

### 1.1 Matriz de Tokens por Variante

| Token CSS | Rol arquitectónico | `jade` *(Por defecto — Jade Imperial Vítreo)* | `terracotta` *(Terracota Solar Esmaltada)* | `garnet` *(Granate Almandino Vítreo)* |
| :--- | :--- | :--- | :--- | :--- |
| `--color-stone` | Fondo principal caliza/estuco y póster LCP | `#F4EFE6` | `#F6EFE6` | `#F5EFEA` |
| `--color-stone-elevated` | Lámina opaca de lectura (ficha de proyecto, paneles) | `#FAF7F1` | `#FBF7F2` | `#FAF6F3` |
| `--color-mortar` | Junta mineral de mortero y líneas estructurales (`1px`) | `#DBD3C5` | `#DED2C5` | `#DDD2CC` |
| `--color-ink` | Tinta tipográfica primaria sobre piedra | `#0B1411` | `#1C100B` | `#160B0E` |
| `--color-ink-muted` | Metadatos secundarios, subtítulos técnicos y pies | `#3E4D47` | `#57433A` | `#533E44` |
| `--color-glaze-deep` | Esmalte vítreo profundo (absorción máxima / nichos oscuros) | `#0A4A3C` | `#8F2D0E` | `#4D0F1C` |
| `--color-glaze-mid` | Cuerpo cerámico esmaltado *(solo gráficos 3D, filetes y display ≥ 24px)* | `#177E65` | `#D94E1F` | `#8F1D35` |
| `--color-accent-text` | Color de acento y enlaces legible en cuerpo sobre piedra | `#0E5C49` | `#9E3311` | `#7D182D` |
| `--color-caustic` | Reflejo solar y cáustica de agua *(en UI solo sobre `--color-glaze-deep` o foco/gráfica)* | `#5CE1B8` | `#FFA45B` | `#F28B82` |
| `--color-focus-stone` | Anillo de foco visible sobre fondos de piedra (`>= 3:1`) | `#0A4A3C` | `#8F2D0E` | `#4D0F1C` |
| `--color-focus-deep` | Anillo de foco visible sobre fondos de esmalte oscuro (`>= 3:1`) | `#5CE1B8` | `#FFA45B` | `#F28B82` |

> **Regla estricta anti-glassmorphism:** Ninguna lámina de contenido utiliza `backdrop-filter: blur(...)`. Las fichas expandidas (`#obra/<slug>`) y cabeceras se apoyan sobre piedra caliza opaca (`--color-stone-elevated`) enmarcada por filete de mortero (`--color-mortar`).

---

## 2. Parámetros Físicos del Shader Cerámico y Agua

El material cerámico vítreo y el estanque comparten un conjunto tipado (`GlazePhysicalParams`) por paleta en `src/config/theme.config.ts`. No se usa `MeshPhysicalMaterial` con `transmission` en tiempo real; toda la ilusión de profundidad esmalte-bizcocho-agua se calcula analíticamente (ver [docs/03-arquitectura-tecnica.md](./03-arquitectura-tecnica.md)).

| Uniform / Parámetro físico | Significado físico | `jade` | `terracotta` | `garnet` |
| :--- | :--- | :--- | :--- | :--- |
| `uStoneColor` | Base caliza bajo el agua y juntas expuestas | `#F4EFE6` | `#F6EFE6` | `#F5EFEA` |
| `uMortarColor` | Mortero hundido entre baldosas (junta 3.5 % del módulo) | `#DBD3C5` | `#DED2C5` | `#DDD2CC` |
| `uGlazeAbsorption` | Pigmento profundo de absorción Beer-Lambert del vidrio | `#0A4A3C` | `#8F2D0E` | `#4D0F1C` |
| `uGlazeBody` | Dispersión vítrea media cerca del borde biselado | `#177E65` | `#D94E1F` | `#8F1D35` |
| `uBiscuitWarmth` | Tono mineral del bizcocho cerámico bajo esmalte delgado | `#E6DDD0` | `#EAD8C7` | `#E7DCD7` |
| `uCausticColor` | Cáustica solar focalizada sobre la cerámica sumergida | `#5CE1B8` | `#FFA45B` | `#F28B82` |
| `uSunColor` | Radiación solar directa rasante | `#FFF8EC` | `#FFF2DF` | `#FFF0EB` |
| `uDuskGlowColor` | Luz mineral sumergida al ocaso (Estancia IV) | `#28A383` | `#E36F35` | `#B8324C` |
| `uIorGlaze` | Índice de refracción aparente del esmalte vítreo (`F0 ≈ 0.045`) | `1.54` | `1.53` | `1.56` |
| `uIorWater` | Índice de refracción de la lámina de agua (`F0 ≈ 0.020`) | `1.333` | `1.333` | `1.333` |
| `uGlazeThickness` | Profundidad aparente de paralaje interno bajo el vidriado (unidades UV) | `0.038` | `0.034` | `0.042` |
| `uAbsorptionDensity` | Densidad Beer-Lambert (`exp(-sigma * depth)`) en el esmalte | `2.65` | `2.35` | `2.90` |
| `uGlazeRoughness` | Rugosidad microscópica del esmalte cocido (centro vs. borde acumulado) | `0.075` | `0.110` | `0.068` |
| `uStoneRoughness` | Rugosidad mate de caliza seca (Estancia III) y juntas | `0.82` / `0.90` | `0.84` / `0.90` | `0.81` / `0.90` |
| `uTileEdgePool` | Intensidad de acumulación de esmalte oscuro en el menisco del azulejo | `0.42` | `0.38` | `0.46` |
| `uSunElevationDeg` | Ángulo rasante inicial en Estancia I → descenso al ocaso en Estancia IV | `24° → 9°` | `26° → 8°` | `22° → 8°` |

---

## 3. Verificación Matemática de Contraste WCAG 2.2 AA

Relaciones calculadas por luminancia relativa sRGB (`WCAG 2.2`: **≥ 4.50:1** texto normal, **≥ 3.00:1** texto grande ≥ 18pt/24px o 14pt negrita, componentes UI y anillos de foco):

| Par evaluado (Primer plano / Fondo) | `jade` | `terracotta` | `garnet` | Uso permitido |
| :--- | :---: | :---: | :---: | :--- |
| `--color-ink` / `--color-stone` | **16.34:1** (AA) | **16.31:1** (AA) | **16.92:1** (AA) | Cuerpo, titulares, botones primarios sobre fondo principal |
| `--color-ink` / `--color-stone-elevated` | **17.50:1** (AA) | **17.45:1** (AA) | **17.96:1** (AA) | Lámina opaca de lectura en ficha de proyecto |
| `--color-ink-muted` / `--color-stone` | **7.78:1** (AA) | **8.11:1** (AA) | **8.60:1** (AA) | Metadatos tabulares, etiquetas `COPY-GEN` |
| `--color-glaze-deep` / `--color-stone` | **8.91:1** (AA) | **7.22:1** (AA) | **13.15:1** (AA) | Titulares de acento y controles interactivos sobre piedra |
| `--color-accent-text` / `--color-stone` | **6.93:1** (AA) | **6.27:1** (AA) | **9.03:1** (AA) | Enlaces en cuerpo y estado activo |
| `--color-glaze-mid` / `--color-stone` | *4.36:1* (UI/Large) | *3.64:1* (UI/Large) | **7.69:1** (AA) | **Restringido en `jade`/`terracotta`** exclusivamente a filetes gráficos o display ≥ 24px; prohibido para texto cuerpo |
| `--color-stone` / `--color-glaze-deep` | **8.91:1** (AA) | **7.22:1** (AA) | **13.15:1** (AA) | Botones invertidos y etiquetas sobre nicho vítreo oscuro |
| `--color-caustic` / `--color-glaze-deep` | **6.28:1** (AA) | *4.20:1* (UI/Large) | **6.28:1** (AA) | **En `terracotta`**, `#FFA45B` sobre `#8F2D0E` es apto solo para anillos de foco (`>= 3:1`) y acentos gráficos; el texto de lectura sobre `#8F2D0E` debe ir en `#F6EFE6` (`7.22:1`) |
| `--color-ink` / `--color-caustic` | **11.51:1** (AA) | **9.49:1** (AA) | **8.08:1** (AA) | Insignias luminosas de cáustica con tinta oscura |
| `--color-focus-stone` / `--color-stone` | **8.91:1** (AA) | **7.22:1** (AA) | **13.15:1** (AA) | Contorno `focus-visible` (`2px solid`, `offset: 3px`) sobre piedra |
| `--color-focus-deep` / `--color-glaze-deep` | **6.28:1** (AA) | **4.20:1** (UI/Focus) | **6.28:1** (AA) | Contorno `focus-visible` sobre superficies oscuras (`>= 3:1`) |

> **Veredicto sobre contraste por texto sobre el Canvas 3D:** Cuando el texto editorial de Estancia I, II o IV descanse frente a azulejos en movimiento o agua brillante, su contenedor llevará o bien un velo de lectura sólido/gradiente calizo opaco de protección local o placa caliza/esmalte profundo de contraste verificado (nunca texto fino directamente sobre cáusticas móviles sin respaldo de contraste).

---

## 4. Verificación Real de Fuentes WOFF2 y Licencias

Todas las fuentes se alojarán **localmente en `public/fonts/`** en formato `.woff2` con `font-display: swap` y ajuste métrico de respaldo (`size-adjust` + `ascent-override`) para garantizar **CLS < 0.05** (~0 en carga).

| Rol | Tipografía elegida | Licencia verificada | Origen / Artefacto real verificado | Pesos y tamaño `.woff2` verificados | Glifos ES (`áéíóúñü¿¡`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display** *(Principal)* | **Mazius Display** *(Alberto Casagrande / Collletttivo)* | **SIL Open Font License 1.1** (`LICENSE.txt`, 4.392 B — permite autoalojamiento, uso comercial y repositorio abierto sin fricción legal) | `https://github.com/collletttivo/mazius-display` (`fonts/*.woff2`, HTTP 200 verificado) | `Regular.woff2` (**20.480 B**) · `Extraitalic.woff2` (**19.508 B**) *(opcional `Bold` **21.076 B**)* | **Verificados 100 %** en árbol fuente (`aacute.glif`, `ntilde.glif`, `questiondown.glif`, `exclamdown.glif`, `udieresis.glif`) |
| **Display** *(Alternativa documentada)* | **Boska** *(Barbara Bigosinska / Fontshare ITF)* | **ITF Free Font License (FFL)** *(gratuita para uso personal y comercial embebido en web propia; prohíbe redistribuir/sublicenciar los binarios a terceros en repositorios de plantilla)* | `https://api.fontshare.com/v2/fonts/download/boska` (`HTTP 200`, `application/zip`) y `api.fontshare.com/v2/css?f[]=boska@400,401,500,700` | `400`, `400i`, `500`, `700` disponibles en `.woff2` | Completo Latin/ES; se documenta como opción del dueño bajo su propia descarga FFL, prefiriendo **Mazius Display** por libertad OFL 1.1 |
| **Display** *(Respaldo editorial verificado)* | **Piazzolla** *(Variable)* | **SIL Open Font License 1.1** (`OFL-1.1`) | `@fontsource-variable/piazzolla@5.3.0` | `piazzolla-latin-wght-normal.woff2` (**31.896 B**) · `piazzolla-latin-wght-italic.woff2` (**33.320 B**) *(o `opsz`: 51,4 / 54,6 KB)* | Completo Latin / Latin-1 / Latin-ext |
| **Cuerpo** | **Plus Jakarta Sans** *(Variable)* | **SIL Open Font License 1.1** (`OFL-1.1`) | `@fontsource-variable/plus-jakarta-sans@5.3.0` | `plus-jakarta-sans-latin-wght-normal.woff2` (**27.348 B**) · `italic.woff2` (**29.600 B**) *(+ `latin-ext` 21,7 KB)* | Completo (`latin` cubre Latin-1 ES; `latin-ext` opcional si hiciera falta) |
| **Técnica / Mono** | **JetBrains Mono** *(Variable)* | **SIL Open Font License 1.1** (`OFL-1.1`) | `@fontsource-variable/jetbrains-mono@5.3.0` | `jetbrains-mono-latin-wght-normal.woff2` (**40.404 B**) · `italic.woff2` (**42.964 B**) | Completo; obligatorio `font-variant-numeric: tabular-nums` |

**Presupuesto tipográfico inicial crítico (`Estancia I` LCP):** `MaziusDisplay-Regular` (~20,5 KB) + `MaziusDisplay-Extraitalic` (~19,5 KB) + `PlusJakartaSans-latin` (~27,3 KB) + `JetBrainsMono-latin` (~40,4 KB) ≈ **107,7 KB totales** en 4 archivos WOFF2 con `<link rel="preload" as="font" crossorigin>` únicamente para el titular Display y cuerpo normal (máximo 2 preloads críticos para no saturar ancho de banda inicial).

---

## 5. Escala Tipográfica Fluida y Geometría Editorial

- **Escala fluida con `clamp()`:**
  - `--text-display-hero`: `clamp(2.75rem, 6.2vw + 1rem, 6.75rem)` · `line-height: 0.94` · `letter-spacing: -0.025em` · `text-wrap: balance`
  - `--text-display-section`: `clamp(2rem, 3.8vw + 0.75rem, 4rem)` · `line-height: 1.0` · `text-wrap: balance`
  - `--text-title-work`: `clamp(1.5rem, 2.2vw + 0.6rem, 2.5rem)` · `line-height: 1.08`
  - `--text-body-lead`: `clamp(1.0625rem, 0.55vw + 0.95rem, 1.25rem)` · `line-height: 1.55`
  - `--text-body`: `clamp(0.9375rem, 0.25vw + 0.875rem, 1.0625rem)` · `line-height: 1.62`
  - `--text-mono-meta`: `clamp(0.75rem, 0.15vw + 0.72rem, 0.84375rem)` · `line-height: 1.4` · `letter-spacing: 0.04em` · `font-variant-numeric: tabular-nums`
- **Ancho de lectura:** Todo bloque narrativo o ficha técnica acota explícitamente `max-inline-size: 62ch` (y `54ch` en introducciones de estancia).
- **Retícula y ritmo:** Márgenes de arquitectura fluidos (`clamp(1.25rem, 4vw, 4.5rem)`), radios mínimos y sobrios (`2px`–`4px` en chapas y vanos, respetando aristas cerámicas biseladas), ausencia total de sombras difusas exageradas (`box-shadow` tipo tarjeta flotante SaaS).
