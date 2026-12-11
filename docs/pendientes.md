# Datos Pendientes del Dueño — `portfolio-art` v3.0

> **Regla `00-no-negociables.md` §1:** Todo dato biográfico, técnico, visual o de proyecto sin respaldo verificado se omite de la interfaz pública y queda listado aquí hasta que Sebastian Mesa decida incorporarlo.

---

## 1. Proyectos (`src/content/projects.ts`)

### 1.1 **Campus**
- [x] Arquitectura monorepo `pnpm` (`5` paquetes), temas reales OKLCH (`Cámara clara #F6F7F4` / `Tinta fría #090B0F`), decisiones de ingeniería, stack y artefacto interactivo en vivo.
- [ ] Año (`year`) y rol exacto (`role`) si deseas mostrarlos en la ficha.
- [ ] Capturas reales en `public/media/works/` si en el futuro quieres sumar galería fotográfica junto al artefacto interactivo.
- [ ] Enlaces reales verificables (`links.live` y/o `links.repository`), si son públicos.

### 1.2 **Bonco S.A.S**
- [x] Captura real optimizada (`public/media/works/bonco-hero.webp`, `1560×638`), `https://bonco.com.co` y stack (`PHP`, `TailwindCSS`, `MySQL`).
- [ ] Año (`year`), rol exacto (`role`) y si el enlace en vivo sigue activo o pasa a referencia de archivo.

---

## 2. Capítulos Personales Extensibles (`src/content/about.ts` & `src/sections/registry.tsx`)

- [ ] **Historia personal / Biografía ampliada:** Los bloques actuales (`ABOUT_BLOCKS`) están redactados como prosa sobria provisional (`COPY-GEN`). Puedes reemplazarlos o sumar nuevos bloques (`story`, `portrait`, `timeline`, `notes`).
- [ ] **Fotografía personal:** Opcional cuando tengas un retrato editorial optimizado en `public/media/`.
- [ ] **Nuevas secciones sobre ti:** La arquitectura soporta enchufar nuevos capítulos (p. ej. *Notas*, *Fotografía*, *Lab*, *Trayectoria*) en `src/sections/sectionsMeta.ts` y `src/sections/registry.tsx`.
