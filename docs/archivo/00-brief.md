# Brief Ejecutivo — `portfolio-art` (Sebastian Mesa)

> **Estado:** Fase 0 (Arquitectura y Documentación) · Pendiente de `APROBADO FASE 0`
> **Autor:** Sebastian Mesa (`Medellín, Colombia`)
> **Contacto permitido:** `sebasmesadev@gmail.com` · GitHub `@SebasMesa` · Instagram `@lefiamma`

---

## 1. Visión Ejecutiva de la Obra

`portfolio-art` no es una tarjeta de presentación digital ni un portafolio oscuro de efectos neón. Es una **obra arquitectónica terminada y habitada**, concebida como un pabellón de baño solar en piedra caliza y revestimiento de **azulejos cerámicos vítreos semi-translúcidos observados a escala íntima/macro, atravesados por luz solar directa y cáusticas de agua en movimiento**.

Cada decisión visual, tipográfica, sonora y de código responde a la física de un espacio real: el brillo profundo de un esmalte cerámico mineral, la refracción sutil sobre el agua poco profunda, las juntas cálidas de mortero calizo, la lectura serena en superficies de piedra mate y un único lienzo WebGL2/TSL a 60 FPS sincronizado con el desplazamiento continuo.

---

## 2. Principios Rectores e Identidad

- **Identidad cromática gobernada por código:** Una sola constante `ACTIVE_PALETTE` en `src/config/theme.config.ts` selecciona entre tres atmósferas cerámicas minerales: `jade` (*Jade Imperial Vítreo*, por defecto), `terracotta` (*Terracota Solar Esmaltada*) y `garnet` (*Granate Almandino Vítreo*). No existe selector de paleta en la interfaz pública.
- **Verdad documental absoluta:** Ningún dato biográfico, métrica, fecha, cliente o descripción técnica se inventa. Toda pieza sin respaldo factual verificado se omite de la interfaz pública y queda registrada en [docs/pendientes.md](./pendientes.md). Todo microcopy editorial redaccional provisional lleva etiqueta `COPY-GEN` en [docs/copy-generado.md](./copy-generado.md).
- **Bilingüe nativo:** Inicia en español (`es`) por defecto con conmutador discreto `ES / EN` en cabecera (persistencia en `localStorage` y `?lang=`), gobernado por diccionarios tipados sin texto quemado en componentes.
- **Cero deuda visual genérica:** Prohibidos los fondos negros `#000`, degradados morado/cian, *glassmorphism* con `backdrop-filter`, tarjetas bento flotantes, barras de habilidades o tipografías cliché. Las fichas de lectura emergen sobre **láminas opacas de piedra caliza**.

---

## 3. Recorrido Espacial Continuo (4 Estancias)

Un único `<Canvas>` persistente guiado por **Lenis + GSAP ScrollTrigger** recorre cuatro estancias enlazadas dentro del mismo pabellón de agua y luz:

| Estancia | Nombre arquitectónico | Escala e iluminación | Contenido y propósito |
| :--- | :--- | :--- | :--- |
| **I** | **Umbral Solar** *(Hero)* | Plano macro muy cercano sobre el mosaico vítreo sumergido; sol rasante y cáusticas vivas | Presentación de autor (`Sebastian Mesa`), título editorial e invitación al descenso por el estanque |
| **II** | **Galería del Estanque** *(Curaduría)* | Plano travellings sobre el canal de agua modular con nichos arquitectónicos empotrados en el muro | **Campus** preside un pabellón principal monumental (`featured: true`); **Bonco** ocupa el primer vano contiguo. Nuevos proyectos en `src/content/projects.ts` generan vanos y puntos de cámara automáticamente |
| **III** | **Muro de Caliza / Oficio** *(Perfil)* | Transición material del azulejo húmedo hacia piedra caliza seca bañada por reflejo indirecto del agua | Síntesis sobria del oficio de ingeniería Full Stack, ubicación (`Medellín, Colombia`) y disponibilidad (`Freelance / Full-time`), sin barras de skills |
| **IV** | **Patinillo de Contacto** *(Cierre)* | Atmósfera al ocaso con iluminación mineral sumergida bajo los azulejos del estanque | Cierre limpio con copiado en 1 clic de `sebasmesadev@gmail.com`, GitHub (`https://github.com/SebasMesa`) e Instagram (`https://instagram.com/lefiamma`) |

---

## 4. Experiencia Sensorial e Interacción

- **Física del cursor en agua y luz:** El movimiento del puntero genera una perturbación hídrica amortiguada por velocidad y un sesgo especular sutil sobre el esmalte vítreo (en móvil, pulso local al tocar). Sin partículas flotantes ni estelas artificiales; se desactiva automáticamente en `tier: 'low'` y `prefers-reduced-motion: reduce`.
- **Apertura de ficha (`#obra/<slug>`):** Al seleccionar un vano en la Estancia II, la cámara ejecuta un *dolly-in* sereno hacia el nicho, congela el desplazamiento del estanque y abre una lámina editorial opaca en piedra caliza con secciones condicionales validadas por Zod (resumen, rol/año, arquitectura técnica, decisiones de ingeniería, galería, stack y enlaces en vivo/repositorio), sincronizada con `#obra/<slug>` y cerrable con `ESC` restaurando exactamente la cámara previa.
- **Paisaje acústico opcional (Web Audio API):** Silenciado por defecto (`muted`) y activable mediante control discreto en cabecera. Síntesis 100 % procedural sin archivos externos con copyright: murmullo de agua filtrada en recinto de piedra modulado por velocidad de cámara + leve resonancia cerámica al pulsar un vano o abrir ficha, inhibido con `prefers-reduced-motion` o pestaña en segundo plano.
- **Accesibilidad y movimiento reducido:** Cumplimiento estricto **WCAG 2.2 AA** en las 3 paletas, navegación íntegra por teclado (`Tab`, `Enter`, `ESC`), foco arquitectónico visible y congelación limpia de cámara y ondas cuando `prefers-reduced-motion: reduce` está activo.
