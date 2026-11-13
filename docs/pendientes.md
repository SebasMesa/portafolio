# Datos Pendientes del Dueño — `portfolio-art`

> **Regla `00-no-negociables.md` §1:** Todo dato biográfico, técnico, visual o de proyecto ausente en `legacy/` **se omite estrictamente de la interfaz** y permanece registrado aquí hasta confirmación explícita de Sebastian Mesa.

---

## 1. Prioridad Crítica / Estado Actual tras Fase 3

### 1.1 Proyecto **Campus** *(pieza de ingeniería mayor, `featured: true`)*
La arquitectura, alcance y decisiones reales quedaron incorporadas en `src/content/projects.ts` desde [`blueprint/BLUEPRINT-PORTFOLIO-ART.md`](../blueprint/BLUEPRINT-PORTFOLIO-ART.md) (§6.2) y validación `/grill-me`. Campos resueltos vs. pendientes de entrega:
- [x] Nombre público oficial cerrado con el dueño: **`Campus`**.
- [x] Categoría, resumen (`summary`), alcance (`scope`), arquitectura modular `pnpm`, 3 decisiones de ingeniería y stack (`8` tecnologías).
- [ ] Año (`year`) y rol exacto (`role`) de Sebastian Mesa (omitidos limpiamente de la ficha mientras se confirman).
- [ ] Capturas reales en alta resolución para galería (`gallery`) y su textura 3D en Estancia II (hoy muestra placa arquitectónica de piedra caliza con metadatos verificados).
- [ ] Enlaces reales verificables (`links.live` y/o `links.repository`, si son públicos; hoy omitidos sin placeholders).

### 1.2 Proyecto **Bonco (`Bonco S.A.S`)** *(vano modular 1)*
- [x] Optimización de captura hero (`public/media/works/bonco-hero.webp`, `1560×638`), montada en el vano 3D y con dimensiones explícitas en `src/content/projects.ts` (`links.live = https://bonco.com.co`, `stack = PHP / TailwindCSS / MySQL`).
- [ ] Confirmar si `https://bonco.com.co` sigue en producción o conviene archivarlo como referencia histórica.
- [ ] Año (`year`) y rol (`role`) exacto en el proyecto Bonco (omitidos limpiamente en `<ProjectDossier />`).
- [ ] Decisiones técnicas adicionales o capturas complementarias (si se desea ampliar la ficha más allá de resumen, visual y enlace).

---

## 2. Prioridad Alta (Estancia III — Perfil y Oficio)

- [ ] **Validación de stack actual vigente:** El legado lista `HTML, CSS, JavaScript, React, Python, Firebase, SQL, Angular, PHP, Tailwind CSS` (y `Three.js` en componentes 3D). Confirmar exactamente qué tecnologías deseas exhibir en la línea sobria de Estancia III (por ejemplo, si Angular, PHP o Tailwind siguen vigentes o prefieres focalizarte en React/TypeScript/Node/Three.js).
- [ ] **Titular y bio definitiva de Estancia III:** Revisar o reemplazar las propuestas `COPY-GEN` en [docs/copy-generado.md](./copy-generado.md) (`threshold.headline`, `craft.summary`).
- [ ] **Confirmación de disponibilidad y ubicación:** Ratificar `Medellín, Colombia` y `Freelance / Full-time` heredados de `legacy/ContactMe.jsx`.

---

## 3. Prioridad Media (Opcional / Mejora de Despliegue y Tipografía)

- [ ] **Preferencia final de tipografía Display:** Validar si se conserva **Mazius Display (`SIL OFL 1.1`)** por defecto (cubre 100 % español y tiene licencia libre para repositorio abierto) o si prefieres que autoalojes manualmente **Boska** bajo tu licencia personal **ITF Free Font License**.
- [ ] **Dominio público definitivo y meta OpenGraph / favicon:** URL de producción final del nuevo portafolio (`custom domain` vs. subruta) para configurar `<link rel="canonical">` y metadatos `og:image` en Fase 3–4.
