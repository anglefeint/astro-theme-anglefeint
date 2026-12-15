[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/es/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint — Matrix / Cyberpunk / Hacker / AI" width="1600" />
  </a>
</p>

<p align="center">Un tema Astro de publicación personal con atmósferas cinematográficas para lectores humanos y agentes de IA.</p>

Genera automáticamente `llms.txt`, índices multilingües, recopilaciones de texto completo y Markdown de artículos para facilitar la lectura y cita por agentes de IA, con soporte para GEO (optimización para motores generativos).

**ARD** publica una guía (`SKILL.md`) por módulo disponible. En navegadores compatibles, **WebMCP** permite buscar en el sitio, listar Fragments y explorar DL Data.

<p align="center">
  <a href="https://demo.anglefeint.com/es/">Demo en vivo</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">Repositorio</a>
</p>

<p align="center">
  <a href="#ai-assistant">Asistente de IA</a> · <a href="#installation">Instalación</a> · <a href="#setup">Configuración</a> · <a href="#writing">Escribir</a> · <a href="#upgrade">Actualizar</a> · <a href="#deployment">Compilar y desplegar</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[índice de tutoriales](https://demo.anglefeint.com/es/blog/start-here/) · [referencia de configuración](https://demo.anglefeint.com/es/blog/config-reference/)

<a id="ai-assistant"></a>

## Colaborar con un asistente de IA

Antes de editar el blog, pide a tu asistente de IA que lea [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) en el proyecto recién creado.

<a id="installation"></a>

## 1. Instalar e iniciar

Necesitas **Node.js 22.12.0 o posterior**. La plantilla usa **Astro 7.4.7+**. Ejecuta donde quieras guardar el blog:

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Elige **Yes** para instalar las dependencias y abre la URL que aparece en la terminal. Si omitiste la instalación, ejecuta `npm install` antes de iniciar el servidor. La plantilla incluye instrucciones para la IA, así que `--no-ai` omite las genéricas.

<a id="setup"></a>

## 2. Primera configuración: tus datos

Edita el objeto `site` de `src/settings/site.ts` y conserva los demás campos e importaciones. En proyectos antiguos con un solo archivo, edita `src/site.config.ts`. Los proyectos nuevos activan ambas funciones de IA. En los proyectos anteriores, añade los ajustes del ejemplo que necesites.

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

[instalación y primeros ajustes](https://demo.anglefeint.com/es/blog/starter-guide-1-configure-your-site/) · [idiomas y dirección de inicio](https://demo.anglefeint.com/es/blog/starter-guide-languages/) · [sitio e interfaz pública](https://demo.anglefeint.com/es/blog/config-site-chrome/) · [inicio](https://demo.anglefeint.com/es/blog/config-home/)

<a id="writing"></a>

## 3. Escribir tu primera entrada

```bash
npm run new-post -- my-first-post --locales es
```

Edita `src/content/blog/es/my-first-post.md` y abre `/es/blog/my-first-post/`. Para español e inglés, usa `--locales es,en`. Por defecto se crea un archivo por idioma habilitado, sin traducir el texto.

```md
---
title: 'Mi primera entrada'
description: 'Reflexiones al empezar este blog.'
pubDate: '2026-11-13'
---

Escribe el contenido aquí.
```

**No hay ocultación automática de borradores ni fechas futuras.** Las estructuras de todos los idiomas se publican al compilar. Termina las necesarias y mueve fuera de la colección lo no preparado. `draft: true` y `search: false` no hacen privada una entrada.

[primera entrada](https://demo.anglefeint.com/es/blog/starter-guide-2-languages-and-routing/) · [imágenes](https://demo.anglefeint.com/es/blog/starter-guide-images/) · [detalle y frontmatter](https://demo.anglefeint.com/es/blog/config-article/)

## 4. Publicar un fragment

Fragments está desactivado por defecto. Cambia `fragments.enabled` a `true` en `src/settings/theme.ts` y crea una entrada.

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

La nueva plantilla incluye cuatro temas editables con 45 documentos. Las actualizaciones conservan tu archivo. Cada JSON de `src/settings/dl-data/` reúne documentos, vistas y traducciones de un tema. Importa los archivos en `src/settings/dl-data.ts` y ordénalos en `topics`. Si falta una traducción, se muestra el original.

Tras actualizar a una versión compatible con temas JSON, puedes revisar e importar los ejemplos. Se omiten los archivos existentes. Reinicia el servidor de desarrollo.

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

<a id="upgrade"></a>

## 7. Actualizar un blog existente

Guarda cambios, por ejemplo con Git; detén dev y preview. Desde la raíz original, comprueba compatibilidad y actualiza:

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

El actualizador 0.47.0 admite proyectos independientes de esquema 1 con npm, pnpm, Yarn 1, Yarn 4 (`node_modules`) o Bun (`bun.lock`, con Node.js). Usa un único archivo de bloqueo correspondiente. `--check` solo comprueba. Tras una interrupción, guarda tus cambios y revisa la recuperación antes de confirmarla.

`npx @anglefeint/astro-theme@latest upgrade --recover`

Actualiza dependencia y ejecuta doctor, conservando entradas, configuración, música, imágenes y páginas propias. Copia los dos archivos de dependencias en `.anglefeint/backups/`; no es copia completa. Si falla instalación/comprobación, restaura archivos e intenta reinstalar anteriores. No publiques `dist/` sobrante tras fallo.

Esqueletos copiados anteriores a 0.27 requieren starter nuevo, conservar viejo y migrar contenido/recursos; sin actualización directa. No copies rutas estándar ni adaptadores antiguos.

[actualizar proyecto existente](https://demo.anglefeint.com/es/blog/starter-guide-1-configure-your-site/) · [guía de actualización](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [versiones](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. Verificar, previsualizar y desplegar por primera vez

Ejecuta `npm run doctor` para verificar y compilar el sitio. Comprueba la búsqueda, ARD y WebMCP en la vista previa local si están activos.

```bash
npm run doctor
npm run preview
```

Primer despliegue estático:

1. Pon dirección final en `site.url` o `PUBLIC_SITE_URL` y guarda fuentes, originales y derivados.
2. Compilación del alojamiento `npm run build` y salida `dist`. Si subes manualmente, **todo el contenido dist** compilado correctamente.
3. Incluye `_astro/`, `_agents/`, `.well-known/`, `pagefind/`, `_social/` y textos públicos; no solo HTML.
4. Publica en raíz con soporte de index por directorio. Subrutas arbitrarias aún requieren adaptación; base Astro no garantiza todo el sitio.
5. Completa dominio/HTTPS en alojamiento y comprueba inicio, artículos, idiomas, imágenes y búsqueda.

[publicar en tu dominio](https://demo.anglefeint.com/es/blog/starter-guide-deployment/)

## Licencia

Este tema usa [MIT License](LICENSE).

## Estilos del tema

Anglefeint es un tema de Astro creado para blogs personales. Cada página tiene su propio ambiente:

| Página         | Estilo               |
| -------------- | -------------------- |
| Inicio         | Matrix               |
| Lista del blog | Cyberpunk            |
| Artículo       | AI                   |
| About          | Hacker               |
| Decoder Lab    | Cypherpunk           |
| Fragments      | StarCraft: Brood War |

Si también te gustan estos estilos, prueba Anglefeint para tu blog. Aunque todavía no conozcas estos ambientes, anímate a descubrirlos. Seguro que te gustarán.

## Vistas previas

![Anglefeint — Four cinematic worlds](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Cyberpunk Cards and List](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Hacker About and Decoder Lab](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — AI reading and GEO](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### Vista al compartir

![Imagen predeterminada de Anglefeint](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>Capturas de páginas</summary>

| Inicio                                                         | Lista de blog                                                             |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Blog Cards preview](public/images/theme-previews/preview-blog-list.jpg) |

| Blog · modo lista                                                          |
| -------------------------------------------------------------------------- |
| ![Blog List view](public/images/theme-previews/preview-blog-list-mode.jpg) |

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
