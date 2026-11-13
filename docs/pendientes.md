# Datos Pendientes del Dueño — `portfolio-art`

> **Regla `00-no-negociables.md` §1:** Todo dato biográfico, técnico, visual o de proyecto ausente en `legacy/` **se omite estrictamente de la interfaz** y permanece registrado aquí hasta confirmación explícita de Sebastian Mesa.

---

## 1. Prioridad Crítica (Necesario antes o durante Fase 3 para ficha completa)

### 1.1 Proyecto **Campus** *(pieza de ingeniería mayor, `featured: true`)*
Actualmente `legacy/` contiene **cero información y cero archivos** sobre Campus. Faltan todos los campos reales:
- [ ] Nombre oficial definitivo del proyecto (`Campus` vs. nombre extendido).
- [ ] Año y rol exacto de Sebastian Mesa (autor único, arquitecto principal, equipo, etc.).
- [ ] Resumen editorial real (`summary` y `scope`: problema que resuelve y alcance).
- [ ] Arquitectura técnica verificada (`architecture.overview` y `modules`: componentes reales, flujo de datos, almacenamiento, autenticación o motor que corresponda).
- [ ] Decisiones de ingeniería e implicaciones reales (`engineeringDecisions`: qué se eligió y por qué).
- [ ] Stack tecnológico exacto usado en Campus (`stack`).
- [ ] Capturas reales en alta resolución para galería (`gallery`) y descripción (`alt` / `caption`).
- [ ] Enlaces reales verificables (`links.live` y/o `links.repo`, si son públicos).

### 1.2 Proyecto **Bonco (`Bonco S.A.S`)** *(vano modular 1)*
De `legacy/` solo constan el título `Bonco S.A.S`, resumen de catálogo, URL `https://bonco.com.co`, categoría `Website`, stack `["PHP", "TailwindCSS", "MySQL"]` y una captura (`legacy/bonco.png`). Faltan por confirmar o completar:
- [ ] Confirmar si `https://bonco.com.co` sigue en producción o conviene archivarlo como referencia histórica.
- [ ] Año y rol exacto en el proyecto Bonco.
- [ ] Decisiones técnicas o módulos reales del catálogo/gestión (para no omitir la sección de arquitectura/decisiones en su ficha, o confirmar que Bonco mantendrá ficha breve solo con resumen, stack, visual y enlace).
- [ ] Capturas adicionales (si existieran) además de `legacy/bonco.png`.

---

## 2. Prioridad Alta (Estancia III — Perfil y Oficio)

- [ ] **Validación de stack actual vigente:** El legado lista `HTML, CSS, JavaScript, React, Python, Firebase, SQL, Angular, PHP, Tailwind CSS` (y `Three.js` en componentes 3D). Confirmar exactamente qué tecnologías deseas exhibir en la línea sobria de Estancia III (por ejemplo, si Angular, PHP o Tailwind siguen vigentes o prefieres focalizarte en React/TypeScript/Node/Three.js).
- [ ] **Titular y bio definitiva de Estancia III:** Revisar o reemplazar las propuestas `COPY-GEN` en [docs/copy-generado.md](./copy-generado.md) (`hero.headline`, `craft.summary`).
- [ ] **Confirmación de disponibilidad y ubicación:** Ratificar `Medellín, Colombia` y `Freelance / Full-time` heredados de `legacy/ContactMe.jsx`.

---

## 3. Prioridad Media (Opcional / Mejora de Despliegue y Tipografía)

- [ ] **Preferencia final de tipografía Display:** Validar si se conserva **Mazius Display (`SIL OFL 1.1`)** por defecto (cubre 100 % español y tiene licencia libre para repositorio abierto) o si prefieres que autoalojes manualmente **Boska** bajo tu licencia personal **ITF Free Font License**.
- [ ] **Dominio público definitivo y meta OpenGraph / favicon:** URL de producción final del nuevo portafolio (`custom domain` vs. subruta) para configurar `<link rel="canonical">` y metadatos `og:image` en Fase 3–4.
