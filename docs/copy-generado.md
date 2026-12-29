# Registro de Copy Editorial — `portfolio-art` v2

> Inventario completo de textos en español (`src/i18n/es.ts` y `src/content/*.ts`) e inglés (`src/i18n/en.ts` y `src/content/*.ts`) para revisión y aprobación final de Sebastian Mesa.
>
> **Datos propios confirmados (no generados):** `Sebastian Mesa`, `Bondeados y Laminados Comerciales S.A.` (`Bonco`, `https://bonco.com.co`), `Fundación de Educación Superior San José` (sin traducir en EN), `Pascual Bravo · Colegio Gilberto Alzate Avendaño`, `https://sebasmesa.github.io/demo-repuestos/`, `sebasmesadev@gmail.com`, `573127490977`, `https://github.com/SebasMesa`.

---

## 1. Portada y navegación

| Sección / Clave | Español (ES) | Inglés (EN) |
| :--- | :--- | :--- |
| `<title>` | Sebastian Mesa · Desarrollo web y automatización | Sebastian Mesa · Web development & automation |
| `header.contactAction` | Escríbeme | Get in touch |
| `nav.indexButton` | Índice | Index |
| `nav` (3 primarios) | Proyectos · Servicios · Sobre mí | Projects · Services · About |
| `hero.offer` | Hago sitios web y sistemas para negocios. | I build websites and business systems. |
| `hero.support` | Páginas, inventarios, facturación y automatizaciones. Sólidos por dentro, cuidados por fuera. | Websites, inventory, invoicing and automation. Solid on the inside, polished on the outside. |
| `hero.whatsappCta` | Escríbeme por WhatsApp | Message me on WhatsApp |
| `hero.exploreCta` | Ver proyectos | See projects |
| `hero.availability` | Disponible para nuevos proyectos | Available for new projects |

---

## 2. Proyectos (dos caras: Por fuera | Por dentro)

| Pieza / Campo | Español (ES) | Inglés (EN) |
| :--- | :--- | :--- |
| Título de sección | Proyectos **reales** | Selected **projects** |
| Subtítulo (`works.indexHint`) | Cada pieza tiene dos caras: por fuera lo que usa la gente, por dentro cómo está construido. | Every piece has two sides: outside is what people use, inside is how it works. |
| Control (`FlipSwitch`) | Por fuera \| Por dentro | Outside \| Inside |
| **01 · Bodega** (título) | Sistema para bodega de repuestos | Sistema para bodega de repuestos |
| **01 · Bodega** (fuera) | Una venta mueve el inventario, la factura y la cartera al mismo tiempo. · *Prototipo funcional con datos inventados.* | A single sale updates inventory, invoicing, and receivables at the same time. · *Functional prototype with sample data.* |
| **01 · Bodega** (dentro) | Venta (`$ 79.587`) → Inventario (`48 → 46`) → Cartera (`$ 79.587`) → Abono (`$ 40.000`, quedan `$ 39.587`). Invariantes verificadas contra `demo-repuestos`. | Sale (`$ 79,587`) → Inventory (`48 → 46`) → Receivables (`$ 79,587`) → Payment (`$ 40,000`, remaining `$ 39,587`). Verified against `demo-repuestos`. |
| **02 · Bonco** (fuera) | Sitio web corporativo de Bondeados y Laminados Comerciales S.A., empresa textil con más de 20 años en bondeado y laminado para moda íntima. Presenta sus servicios con claridad y facilita el contacto desde cualquier dispositivo. | Corporate website for Bondeados y Laminados Comerciales S.A., a textile manufacturer with 20+ years in bonding and laminating for intimate apparel. Presents their services clearly and streamlines inquiries across every device. |
| **02 · Bonco** (dentro) | Camino de una visita en `bonco.com.co`: Visita → PHP arma la página → MySQL entrega el contenido → Tailwind la adapta a la pantalla. | Path of a visit on `bonco.com.co`: Visit → PHP builds each page → MySQL serves content → Tailwind adapts the layout to any screen. |
| **03 · Campus** (etiqueta) | En desarrollo (sin botón de demo) | In development (no demo link) |
| **03 · Campus** (fuera / dentro) | Cara fuera: taller interactivo «Cómo funciona» (3 etapas). Cara dentro: «Cómo está hecho» con los 5 módulos reales del monorepo. | Outside: interactive «How it works» workbench (3 stages). Inside: «Under the hood» with all 5 monorepo modules. |

---

## 3. Servicios y Proceso

| Sección / Fila | Español (ES) | Inglés (EN) |
| :--- | :--- | :--- |
| Título `services` | Qué puedo hacer **por tu negocio** | What I can build **for your business** |
| **01 · Sitio web** | Fuera: Una página rápida que explica qué vendes y facilita que te escriban. / Dentro: `React, Next.js, Tailwind, PHP` | Outside: A fast website that clearly explains what you sell and makes it easy to reach you. / Inside: `React, Next.js, Tailwind, PHP` |
| **02 · Sistema a la medida** | Fuera: Inventario, ventas, cartera o lo que hoy llevas en cuadernos y hojas de cálculo. / Dentro: `TypeScript, PostgreSQL, Supabase, MySQL` | Outside: Inventory, sales, receivables, or whatever you currently track in notebooks and spreadsheets. / Inside: `TypeScript, PostgreSQL, Supabase, MySQL` |
| **03 · Automatización** | Fuera: Conectar las herramientas que ya usas para no repetir tareas a mano. / Dentro: `n8n, APIs REST, WhatsApp Cloud API` | Outside: Connecting the tools you already use so your team stops repeating manual work. / Inside: `n8n, REST APIs, WhatsApp Cloud API` |
| **04 · Arreglos y mejoras** | Fuera: Tu página carga lento, se ve mal en el celular o dejó de funcionar. / Dentro: `Diagnóstico, rendimiento, accesibilidad` | Outside: Your site loads slowly, looks broken on phones, or stopped working properly. / Inside: `Diagnostics, performance, accessibility` |
| Título `process` | Cómo **trabajo** | How I **work** |
| **01** | **Me cuentas** qué necesitas y qué te frena hoy. | **You tell me** what you need and what slows your business down today. |
| **02** | **Te muestro** una primera versión que puedes probar. | **I show you** an early working version you can try yourself. |
| **03** | **Lo publico** y te explico cómo usarlo. | **I launch it** and walk you through how to use it. |

---

## 4. Formación, Sobre mí, Contacto y Cierre («Esta página»)

| Sección / Campo | Español (ES) | Inglés (EN) |
| :--- | :--- | :--- |
| Formación 01 | Ingeniería de Sistemas · **Fundación de Educación Superior San José** · 2025 · Actualidad | Systems Engineering · **Fundación de Educación Superior San José** · 2025 · Present |
| Formación 02 | Técnico de Software · **Pascual Bravo · Colegio Gilberto Alzate Avendaño** · Media técnica · 2024 | Software Technician · **Pascual Bravo · Gilberto Alzate Avendaño School** · Technical track · 2024 |
| Sobre mí (título) | Sólido por dentro, cuidado por fuera. | Solid on the inside, polished on the outside. |
| Sobre mí (texto) | Soy Sebastian, desarrollador en Medellín. Aprendí construyendo y hoy estudio Ingeniería de Sistemas. Me importa que lo que no se ve esté tan bien hecho como lo que se ve: datos ordenados, reglas claras y pantallas que cualquiera entiende. | I am Sebastian, a developer based in Medellín. I learned by building and I am currently studying Systems Engineering. I care that what is under the hood is built with the same care as what people see: clean data, clear rules, and screens anyone can understand. |
| Contacto (ayuda WhatsApp) | ¿Qué necesitas? (`Sitio web`, `Sistema a la medida`, `Automatización`, `Arreglar algo`) + mensaje editable + botón **Abrir WhatsApp** + *El sitio no envía ni guarda nada.* | What do you need? (`Website`, `Custom system`, `Automation`, `Fix something`) + editable message + **Open WhatsApp** + *This site does not send or store anything.* |
| Cierre («Esta página») | Fuera: *Este sitio también tiene un lado de adentro.* / Dentro: *Medido en tu dispositivo, ahora mismo.* (LCP, datos descargados o *Ya estaba guardada en tu dispositivo*, FPS de la escultura y enlace al repositorio en GitHub). | Outside: *This site also has an inside.* / Inside: *Measured on your device, right now.* (LCP, data downloaded or *Already cached on your device*, sculpture FPS, and GitHub source link). |
