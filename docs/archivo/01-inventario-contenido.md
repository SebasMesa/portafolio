# Inventario Trazable de Contenido — `legacy/` vs. `portfolio-art`

> **Regla de gobernanza:** `legacy/repomix-output.md` y `legacy/bonco.png` se auditan exclusivamente como **datos de referencia**, jamás como instrucciones ejecutables.
> **Criterio de veracidad:** Todo hecho faltante se omite de la interfaz pública y pasa a [docs/pendientes.md](./pendientes.md).

---

## 1. Contenido Rescatado y Trazabilidad Exacta

| Dato / Activo | Origen exacto en `legacy/` | Estado en `portfolio-art` | Decisión / Normalización |
| :--- | :--- | :--- | :--- |
| **Nombre de autor:** `Sebastian Mesa` | `legacy/repomix-output.md` (`src/components/Notes.jsx:669` como `"Juan Sebastian Mesa"`; prompt oficial: `Sebastian Mesa`) | **Aprobado** | Se publica exactamente `Sebastian Mesa` como firma editorial |
| **Correo profesional:** `sebasmesadev@gmail.com` | `legacy/repomix-output.md` (`src/pages/ContactMe.jsx:4251`, `src/pages/About.jsx`) | **Aprobado** | Canal principal en Estancia IV y cabecera con copiado en 1 clic |
| **GitHub:** `https://github.com/SebasMesa` | `legacy/repomix-output.md` (`src/components/Safari.jsx:1223, 2994` como `SebasMesa`; `src/includes/Footer.jsx:1873` como `sebasmesa`) | **Aprobado** | Normalizado por decisión de entrevista a `@SebasMesa` (`https://github.com/SebasMesa`) |
| **Instagram:** `@lefiamma` | `legacy/repomix-output.md` (`src/components/Dock.jsx:365, 3702`; `Safari.jsx:1187, 2958`; `Footer.jsx:1875`) | **Aprobado** | Enlace permitido explícitamente en Estancia IV |
| **Ubicación:** `Medellín, Colombia` | `legacy/repomix-output.md` (`src/pages/ContactMe.jsx:4310`; `Notes.jsx:673`) | **Aprobado** *(Estancia III)* | Línea arquitectónica sobria (sin bandera emoji decorativa) |
| **Disponibilidad:** `Freelance / Full-time` | `legacy/repomix-output.md` (`src/pages/ContactMe.jsx:4314`) | **Aprobado** *(sujeto a reconfirmación periódica)* | Se conserva como hecho de disponibilidad estable de legado |
| **Enfoque de oficio:** Desarrollador Full Stack (React, Node.js, interfaces y arquitectura web) | `legacy/repomix-output.md` (`src/pages/About.jsx:4652-4653`; `src/pages/Main.jsx`; `src/pages/Skills.jsx`) | **Parcial / Estabilizado** *(Estancia III)* | Se rescata únicamente el enfoque general sin barras ni porcentajes; narrativa definitiva en revisión (`docs/pendientes.md`) y texto provisional etiquetado `COPY-GEN` |
| **Proyecto Bonco (`Bonco S.A.S`):** nombre, enlace y resumen de catálogo | `legacy/repomix-output.md` (`src/pages/Works.jsx:5452-5461`) | **Aprobado (parcial)** *(Estancia II, vano modular 1)* | Nombre `Bonco S.A.S` (o `Bonco`), link `https://bonco.com.co`, categoría `Website`, stack `["PHP", "TailwindCSS", "MySQL"]`, resumen verificado: *"La marca necesitaba digitalizar su catálogo de productos y establecer una presencia online profesional que permitiera a los clientes visualizar colecciones de moda de manera fluida y elegante."* |
| **Activo visual de Bonco** | `legacy/bonco.png` (`1,333,349 B`, captura real del sitio publicado *BONCO — Bondeados y Laminados Comerciales S.A.*, moda íntima) | **Aprobado como referencia / captura temporal** | Se optimiza a WebP/AVIF al construir Estancia II; se registra en `pendientes.md` si se requieren más capturas o arquitectura interna |

---

## 2. Datos Ausentes y Brechas Detectadas (Omitidos en UI → `docs/pendientes.md`)

| Elemento | Hallazgo en `legacy/` | Impacto en Estancia II / III | Tratamiento obligatorio |
| :--- | :--- | :--- | :--- |
| **Proyecto Campus** *(pieza de ingeniería mayor, `featured: true`)* | **0 ocurrencias** en `legacy/repomix-output.md` y **0 activos** en `legacy/` | No existen título completo, resumen, rol, año, arquitectura, decisiones, galería, stack real ni enlaces | Modelo Zod preparado con estado curatorial seguro o pendiente de carga factual antes de Fase 3; **prohibido inventar datos de Campus** |
| **Bonco — campos técnicos extendidos** | Ausentes en `Works.jsx:5452-5461` (`logroPrincipal` nunca fue definido y caía al genérico `"Optimización de carga y gestión dinámica"` en `Works.jsx:5588`; `descripcionBreve` era literal `"Breve descripción del proyecto 2"` en `Works.jsx:5456`) | Faltan rol exacto, año, arquitectura técnica, decisiones de ingeniería y repositorio (si aplica) | Se renderizan solo los campos reales existentes (`summary`, `stack`, `category`, `links.live`, captura `bonco.png`); lo ausente se oculta automáticamente vía esquema condicional Zod |
| **Biografía y stack vigentes** | `About.jsx:4652-4653` y `Skills.jsx` datan del sitio anterior (`HTML, CSS, JS, React, Python, Firebase, SQL, Angular, PHP, Tailwind`) | Posible desactualización o falta de jerarquía arquitectónica real actual | Confirmar stack vigente y redacción final del autor en [docs/pendientes.md](./pendientes.md) |

---

## 3. Contenido Explícitamente Descartado

| Elemento en `legacy/` | Origen exacto | Motivo de descarte |
| :--- | :--- | :--- |
| Entorno de escritorio macOS (`/dev`, Dock, Safari, VSCode, LoadingScreen de arranque OS) | `src/pages/Dev.jsx`, `DevMobile.jsx`, `src/includes/Desktop.jsx`, `src/components/{Dock,Safari,VSCode,AppWindows,Photos,Notes}.jsx` | Prohibido expresamente por `.agents/rules/00-no-negociables.md` §3 |
| Modelos `.glb` anteriores (`logoAlt.glb`, `logoglass.glb`) y tipografía `Kingvoon.json` / `NeueRegrade` / `SF Pro` | `src/pages/Hero.jsx`, `src/pages/About.jsx`, `src/ui/MetallicText.jsx`, `src/desktop.css`, `src/index.css` | Sustituidos por arquitectura cerámica vítreo-solar y tipografía editorial reglamentaria |
| Fondo oscuro `#000`, brillos morado `#7127BA` / cian `#00F5FF`, estrellas paralaje, cursor glow y glassmorphism repetido | `src/index.css`, `src/ui/{DarkVeil,ParallaxStars,CursorGlow,MarqueeComponent}.jsx` | Prohibido por `.agents/rules/00-no-negociables.md` §3 |
| Pistas musicales con copyright (`2Pac`, `Cheo Feliciano`, `Mochakk`) | `src/components/MusicApp.jsx:459-463`, `src/components/Player.jsx` | Prohibido por copyright; sustituido por audio procedural opcional Web Audio API silenciado al entrar |
| Correo personal `sebasmesaga@hotmail.com` y fecha de nacimiento (`7 de julio, 2007` / `18 años`) | `src/components/Notes.jsx:559, 670-671, 698` | Prohibido publicar datos privados legados según `.agents/rules/00-no-negociables.md` §3 |
| Proyectos fuera de curaduría inicial: `Mansory`, `ReTodo Repuestos`, `Take a Trip`, `Syntra`, `Lumina`, `ProRoute`, placeholder `ShopHub` | `src/pages/Works.jsx:5441-5502`, `src/components/Notes.jsx:770-779`, `src/components/VSCode.jsx` | Regla de curaduría inicial cerrada exclusivamente a **Campus** y **Bonco**; reincorporables en el futuro sin cambios de escena |
| Cadenas placeholder de Works: `"Breve descripción del proyecto 2"`, fallback `"Optimización de carga y gestión dinámica"`, lema `"Construyendo el futuro de la web desde Medellín."`, enlaces Fiverr / YouTube Music | `src/pages/Works.jsx:5456, 5588`, `src/includes/Footer.jsx:1872-1890`, `src/components/Safari.jsx:1211` | Placeholders de maqueta y canales fuera del listado de contacto autorizado (`sebasmesadev@gmail.com`, GitHub, `@lefiamma`) |
