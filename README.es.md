[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/es/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint" width="1600" />
  </a>
</p>

<p align="center"><strong>Anglefeint — Un tema ligero de Astro para blogs. Seis mundos inmersivos.</strong></p>

<p align="center">Matrix · Cyberpunk · Hacker · AI · Cypherpunk · StarCraft</p>

<p align="center">La compatibilidad nativa con llms.txt, GEO, ARD y WebMCP facilita que los rastreadores de IA encuentren y lean tus artículos completos y que los buscadores con IA citen tu trabajo.</p>

<p align="center">
  <a href="https://demo.anglefeint.com/es/">Demo en vivo</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">Repositorio</a>
</p>

<p align="center">
  <a href="#installation">Instalación</a> · <a href="#ai-assistant">Asistente de IA</a> · <a href="#setup">Configuración</a> · <a href="#writing">Escribir</a> · <a href="#upgrade">Actualizar</a> · <a href="#deployment">Compilar y desplegar</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[índice de tutoriales](https://demo.anglefeint.com/es/blog/start-here/) · [referencia de configuración](https://demo.anglefeint.com/es/blog/config-reference/)

<a id="installation"></a>

## 1. Instalar e iniciar

Con **Node.js 22.23.4 o posterior**, ejecuta en la carpeta que contendrá el proyecto:

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Elige **Yes** para instalar las dependencias y abre la URL que aparece en la terminal. Si omitiste la instalación, ejecuta `npm install` antes de iniciar el servidor. La plantilla incluye instrucciones para la IA, así que `--no-ai` omite las genéricas.

<a id="ai-assistant"></a>
Antes de editar el blog, pide a tu asistente de IA que lea [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) en el proyecto recién creado.

<a id="setup"></a>

## 2. Primera configuración: tus datos

Edita el objeto `site` en `src/settings/site.ts`.

```ts
export const site = {
  title: 'Mi blog',
  author: 'Tu nombre',
  description: 'Proyectos, lecturas y vida cotidiana.',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url` es dirección pública final, no dev local. `PUBLIC_SITE_URL` del despliegue prima; revísalo si persiste un dominio antiguo.

Los nueve idiomas están habilitados y el inglés es el predeterminado. Elige los idiomas en `src/settings/locales/` y configura las funciones en `src/settings/theme.ts`.

### Editar la presentación de la portada

El texto bajo el título de la portada se configura por idioma con `site.hero`, independientemente de `site.description`. En `src/settings/locales/es.ts`, añade `site` al objeto del idioma como en el ejemplo y conserva los demás ajustes.

```ts
export const es = {
  site: { hero: 'Escribo sobre mis proyectos, mis lecturas y mi día a día.' },
} satisfies LocaleConfigInput;
```

### Cambiar el idioma predeterminado

Para usar el español como idioma predeterminado, sustituye la línea completa del comentario de ejemplo dentro de `i18n` en `src/settings/locales/index.ts` por esta línea.

`defaultLocale: 'es',`

Los demás idiomas siguen activos. Para desactivar el inglés, sustituye el objeto vacío `{}` de `en` en `src/settings/locales/en.ts` por `{ meta: { enabled: false } }`. Repite el cambio en el archivo de cada idioma que no necesites. El idioma predeterminado siempre está activo.

### Quitar las entradas de ejemplo

En cada carpeta de idioma de `src/content/blog/`, mueve fuera del proyecto los archivos de ejemplo `starter-guide-*.md` y `config-*.md`. Conserva `welcome-to-anglefeint.md` si quieres dejar solo la bienvenida o sácalo también para empezar con un blog vacío. Conserva tus propias entradas. Si conservas la bienvenida, cambia los enlaces locales por un enlace a las [guías en línea](https://demo.anglefeint.com/es/blog/start-here/).

[instalación y primeros ajustes](https://demo.anglefeint.com/es/blog/starter-guide-1-configure-your-site/) · [idiomas y dirección de inicio](https://demo.anglefeint.com/es/blog/starter-guide-languages/) · [sitio e interfaz pública](https://demo.anglefeint.com/es/blog/config-site-chrome/) · [inicio](https://demo.anglefeint.com/es/blog/config-home/)

<a id="writing"></a>

## 3. Escribir tu primera entrada

Elige un comando. El primero crea un archivo por idioma habilitado (nueve al instalar, uno si solo activas el español). El segundo selecciona el español de forma explícita.

```bash
npm run new-post -- my-first-post
```

**O solo español**

```bash
npm run new-post -- my-first-post --locales es
```

Edita `src/content/blog/es/my-first-post.md` y abre `/es/blog/my-first-post/`. Para español e inglés, usa `--locales es,en`.

Ninguno de los dos comandos traduce el contenido. Si defines `ANGLEFEINT_LOCALES`, ambos usan esa lista cuando omites `--locales`.

`new-post` asigna la fecha local del equipo que ejecuta el comando a `pubDate`. Consérvala, edita `title` y `description` como en el ejemplo y escribe el contenido después del segundo `---`.

```yaml
title: 'Mi primera entrada'
description: 'Reflexiones al empezar este blog.'
```

**No hay ocultación automática de borradores ni fechas futuras.** Las estructuras de todos los idiomas se publican al compilar. Termina las necesarias y mueve fuera de la colección lo no preparado. `draft: true` y `search: false` no hacen privada una entrada.

[primera entrada](https://demo.anglefeint.com/es/blog/starter-guide-2-languages-and-routing/) · [imágenes](https://demo.anglefeint.com/es/blog/starter-guide-images/) · [detalle y frontmatter](https://demo.anglefeint.com/es/blog/config-article/)

## 4. Publicar un fragment

Fragments está desactivado por defecto. Cambia `fragments.enabled` a `true` en `src/settings/theme.ts` y crea una entrada.

**Todos los idiomas habilitados (9 archivos por defecto)**

```bash
npm run new-fragment
```

**O solo español**

```bash
npm run new-fragment -- --locales es
```

Edita el archivo en `src/content/fragments/es/` sin cambiar el ID de ocho caracteres. Cada ejecución crea una entrada nueva.

[publicar un fragment](https://demo.anglefeint.com/es/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/es/blog/config-fragments/)

## 5. Crear páginas personalizadas

```bash
npm run new-page -- projects
```

Genera `src/pages/[lang]/projects.astro` con `base` predeterminado. Edita y visita `/<locale>/projects/`, por ejemplo `/en/projects/`. Un archivo genera todos los idiomas activos; no traduce ni añade navegación automáticamente.

`--theme` permite `base`, `matrix`, `cyber`, `hacker`, `ai`; por ejemplo `npm run new-page -- portfolio --theme cyber` crea otra página Cyberpunk.

[personalizar páginas](https://demo.anglefeint.com/es/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. Imágenes y vista previa al compartir

El cuerpo usa Markdown normal; pon `photo.jpg` junto a la entrada y escribe `![Descripción de la imagen](./photo.jpg)`. Portada en frontmatter `heroImage: ./cover.jpg`, con archivo preparado antes; URLs públicas sin prefijo public.

Guarda las imágenes originales en Git. El servidor de desarrollo y la compilación generan varios tamaños para las portadas y las imágenes locales compatibles de Fragments.

El tema genera un JPEG de 1200×630 aparte para las imágenes locales de `ogImage` y `site.ogImage`. Conserva el original y los enlaces HTTPS.

[tutorial de imágenes](https://demo.anglefeint.com/es/blog/starter-guide-images/)

<a id="reference"></a>

## Configurar funciones según necesidad

| Qué quieres hacer                          | Diccionario                                                                                                                                                                                  |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inicio, identidad, navegación, redes y pie | [Inicio](https://demo.anglefeint.com/es/blog/config-home/), [sitio público](https://demo.anglefeint.com/es/blog/config-site-chrome/)                                                         |
| Cantidades, etiquetas y paginación         | [Blog List y etiquetas](https://demo.anglefeint.com/es/blog/config-blog-list/)                                                                                                               |
| Índice, matemáticas, OUTPUT o búsqueda     | [Artículos](https://demo.anglefeint.com/es/blog/config-article/), [búsqueda](https://demo.anglefeint.com/es/blog/config-search/)                                                             |
| About, terminal o Decoder                  | [About](https://demo.anglefeint.com/es/blog/config-about/), [terminal](https://demo.anglefeint.com/es/blog/config-terminal/), [Decoder](https://demo.anglefeint.com/es/blog/config-decoder/) |
| Música o comentarios                       | [Música](https://demo.anglefeint.com/es/blog/config-music/), [Giscus y discusión multilingüe](https://demo.anglefeint.com/es/blog/config-comments/)                                          |
| Idiomas, estadísticas o texto público      | [Idiomas y respaldo](https://demo.anglefeint.com/es/blog/config-languages/), [GA4 y contexto IA](https://demo.anglefeint.com/es/blog/config-analytics-ai/)                                   |

### DL Data

En `src/settings/dl-data.ts`, importa los temas oficiales desde `@anglefeint/astro-theme/data/*.json` para actualizarlos junto con la plantilla. Guarda los propios en `src/settings/dl-data/`. El orden de `topics` determina el del menú.

<a id="upgrade"></a>

## 7. Actualizar un blog existente

Guarda los cambios y detén los servidores locales. Comprueba la compatibilidad antes de actualizar.

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

Haz una copia del sitio. `.anglefeint/backups/` guarda los archivos de dependencias y los originales de las portadas predeterminadas que se van a actualizar. Las portadas editadas se conservan y las eliminadas no se restauran. Si se interrumpe la actualización, revisa la recuperación con

`npx @anglefeint/astro-theme@latest upgrade --recover`

[guía de actualización](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [versiones](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. Verificar, previsualizar y desplegar por primera vez

Ejecuta `npm run doctor` para verificar y compilar el sitio. Comprueba la búsqueda, ARD y WebMCP en la vista previa local si están activos.

```bash
npm run doctor
npm run preview
```

1. Pon dirección final en `site.url` o `PUBLIC_SITE_URL` y guarda fuentes, originales y derivados.
2. Compilación del alojamiento `npm run build` y salida `dist`. Si subes manualmente, **todo el contenido dist** compilado correctamente.

3. Publica en raíz con soporte de index por directorio. Subrutas arbitrarias aún requieren adaptación; base Astro no garantiza todo el sitio.
4. Completa dominio/HTTPS en alojamiento y comprueba inicio, artículos, idiomas, imágenes y búsqueda.

[publicar en tu dominio](https://demo.anglefeint.com/es/blog/starter-guide-deployment/)

## Licencia

Este tema usa [MIT License](LICENSE).

## Estilos del tema

| Página         | Estilo               |
| -------------- | -------------------- |
| Inicio         | Matrix               |
| Lista del blog | Cyberpunk            |
| Artículo       | AI                   |
| About          | Hacker               |
| Help           | Night Express        |
| Decoder Lab    | Cypherpunk           |
| Fragments      | StarCraft: Brood War |

## Vistas previas

**[Archivo del blog](https://demo.anglefeint.com/es/blog/) · [Etiquetas](https://demo.anglefeint.com/es/tags/)**

![Anglefeint — Matrix Home](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Harbor archive and tag directory](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Decoder Lab and cypherpunk resources](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — Articles and related posts](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### Vista al compartir

![Imagen predeterminada de Anglefeint](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>Capturas de páginas</summary>

| Inicio                                                         | Lista de blog                                                           |
| -------------------------------------------------------------- | ----------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Archivo del blog](public/images/theme-previews/preview-blog-list.jpg) |

| Etiquetas                                                   |
| ----------------------------------------------------------- |
| ![Etiquetas](public/images/theme-previews/preview-tags.jpg) |

| Artículo                                                                 |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| Paginación de blog                                                                   | Artículos relacionados                                                                |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| ![Paginación de blog](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![Artículos relacionados](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · recursos cypherpunk                                                    |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · StarCraft: Brood War                                         |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
