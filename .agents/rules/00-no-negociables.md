# Reglas no negociables · Portafolio de Sebastian Mesa (v3)

Lee esto antes de tocar cualquier archivo. Donde un documento de `docs/archivo/` contradiga estas reglas, mandan estas reglas.

## 1. Lo que Sebas pidió conservar (no se rediseña sin su permiso)
- El carácter actual: fondo claro en la portada, escultura cromada 3D propia (WebGL2), secciones que alternan papel, carbón y piedra, Cabinet Grotesk + Satoshi + JetBrains Mono.
- El aspecto técnico del stack: etiquetas en monoespaciada con borde redondeado. Cada fila tiene dos registros: lo que recibe un negocio (palabras simples) y con qué se construye (técnico).
- Diseño editorial con filetes finos. **Prohibido convertir secciones en cajas o tarjetas** (fue lo que más le molestó de la versión de Antigravity).

## 2. Verdad de datos
- Prohibido inventar clientes, cifras, testimonios, años de experiencia, premios o resultados.
- No mencionar Syntra ni Deft. Campus muestra la marca Syntra en sus pantallas: no usar capturas de Campus.
- El sistema de repuestos es una demo con datos inventados (`https://sebasmesa.github.io/demo-repuestos/`), no un sistema en uso por un cliente.
- No presentar automatizaciones de WhatsApp o n8n como casos entregados: hoy son un servicio que ofrece.
- Institución: **Fundación de Educación Superior San José** (Ingeniería de Sistemas, en curso desde 2025).
- La razón social de Bonco no está confirmada: usar solo "Bonco".

## 3. Estructura
- Proyectos en `src/content/projects.ts`; stack en `src/content/craft.ts`; textos en `src/i18n/es.ts` y `en.ts` (misma estructura, sin rayas largas).
- Secciones en `src/sections/sectionsMeta.ts`. `nav: 'primary'` aparece en el encabezado (**máximo 3**); `'index'` solo en el menú. Agregar secciones nunca alarga el encabezado.
- Todo contenido se valida con Zod en `src/content/validateContent.ts` durante pruebas y compilación. El navegador no descarga Zod.

## 4. Flujo de trabajo
- Rama nueva para cada cambio. `main` publica el sitio automáticamente: no se empuja a `main` sin el sí de Sebas.
- Antes de entregar: `npm test`, `npm run lint` (cero avisos), `npm run build` y capturas a 390 px y 1440 px.
- Si algo falla dos veces, se revierte al último commit bueno y se explica.
