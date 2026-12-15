[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/ru/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint — Matrix / Cyberpunk / Hacker / AI" width="1600" />
  </a>
</p>

<p align="center">Кинематографичная тема Astro для личных публикаций, читателей и AI-агентов.</p>

Автоматически создаёт `llms.txt`, языковые индексы, полные сборники и Markdown статей для чтения и цитирования AI-агентами, поддерживая GEO (оптимизацию для генеративных систем).

**ARD** публикует руководство (`SKILL.md`) для каждого доступного модуля. В браузерах с поддержкой **WebMCP** агенты могут искать по сайту, получать список Fragments и изучать DL Data.

<p align="center">
  <a href="https://demo.anglefeint.com/ru/">Демонстрация</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">Репозиторий</a>
</p>

<p align="center">
  <a href="#ai-assistant">AI-помощник</a> · <a href="#installation">Установка</a> · <a href="#setup">Настройка сайта</a> · <a href="#writing">Статьи</a> · <a href="#upgrade">Обновление</a> · <a href="#deployment">Сборка и публикация</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[оглавления руководств](https://demo.anglefeint.com/ru/blog/start-here/) · [справочнике конфигурации](https://demo.anglefeint.com/ru/blog/config-reference/)

<a id="ai-assistant"></a>

## Работа с AI-помощником

Перед редактированием блога попросите ИИ-ассистента прочитать [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) в новом проекте.

<a id="installation"></a>

## 1. Установка и запуск

Нужен **Node.js 22.12.0 или новее**; шаблон основан на **Astro 7.4.7+**. В каталоге для блога выполните:

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Выберите **Yes** для установки зависимостей и откройте адрес из терминала. Если вы пропустили установку, выполните `npm install` перед запуском. В шаблоне уже есть инструкции для ИИ, поэтому `--no-ai` пропускает создание общих инструкций.

<a id="setup"></a>

## 2. Первая настройка: свои данные

Измените объект `site` в `src/settings/site.ts`, сохранив остальные поля и импорты. В старых проектах с одним файлом настроек редактируйте `src/site.config.ts`. В новых проектах обе функции ИИ включены. В старых их можно подключить по отдельности, добавив настройки из примера.

```ts
export const site = {
  title: 'Мой блог',
  author: 'Ваше имя',
  description: 'Проекты, чтение и повседневная жизнь.',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url` — окончательный публичный адрес, не dev. `PUBLIC_SITE_URL` среды размещения приоритетнее: проверьте его, если остался старый домен.

Включены все девять языков, по умолчанию используется английский. Выберите языки в `src/settings/locales/`, а функции сайта — в `src/settings/theme.ts`.

[установка/первые настройки](https://demo.anglefeint.com/ru/blog/starter-guide-1-configure-your-site/) · [языки и адрес главной](https://demo.anglefeint.com/ru/blog/starter-guide-languages/) · [сайт/общий интерфейс](https://demo.anglefeint.com/ru/blog/config-site-chrome/) · [главная](https://demo.anglefeint.com/ru/blog/config-home/)

<a id="writing"></a>

## 3. Первая статья

```bash
npm run new-post -- my-first-post --locales ru
```

Измените `src/content/blog/ru/my-first-post.md` и откройте `/ru/blog/my-first-post/`. Для русского и английского используйте `--locales ru,en`. По умолчанию команда создаёт файл для каждого включённого языка без перевода текста.

```md
---
title: 'Моя первая статья'
description: 'Мысли о начале ведения блога.'
pubDate: '2026-11-13'
---

Начните писать здесь.
```

**Черновики и будущие даты автоматически не скрываются.** Языковые заготовки тоже публичны после сборки. Завершите нужное, непубличное вынесите из коллекции. `draft: true` и `search: false` не делают статью приватной.

[первая статья](https://demo.anglefeint.com/ru/blog/starter-guide-2-languages-and-routing/) · [изображения](https://demo.anglefeint.com/ru/blog/starter-guide-images/) · [статья/frontmatter](https://demo.anglefeint.com/ru/blog/config-article/)

## 4. Публикация заметки

По умолчанию Fragments отключены. Установите `fragments.enabled` в `true` в файле `src/settings/theme.ts` и создайте запись.

```bash
npm run new-fragment -- --locales ru
```

При редактировании файла в `src/content/fragments/ru/` сохраните восьмизначный ID. Повторный запуск создаст новую запись.

[заметка](https://demo.anglefeint.com/ru/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/ru/blog/config-fragments/)

## 5. Собственная страница

```bash
npm run new-page -- projects
```

Создаёт `src/pages/[lang]/projects.astro` с темой `base`. Измените контент и откройте `/<locale>/projects/`, например `/en/projects/`. Один файл создаёт страницы всех включённых языков без автоперевода/добавления навигации.

Для другого вида добавьте `--theme`: `base`, `matrix`, `cyber`, `hacker`, `ai`. Например, `npm run new-page -- portfolio --theme cyber` создаёт другую Cyberpunk-страницу.

[настройка страниц](https://demo.anglefeint.com/ru/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. Изображения и предпросмотр ссылок

Текст статьи использует обычный Markdown: `photo.jpg` рядом со статьёй и `![Описание изображения](./photo.jpg)`. Обложка — `heroImage: ./cover.jpg` в frontmatter с готовым файлом; URL public без префикса public.

Сохраните исходные изображения в Git. При разработке и сборке автоматически создаются разные размеры обложек и поддерживаемых локальных изображений Fragments.

Для локальных файлов `ogImage` и `site.ogImage` тема создаёт отдельный JPEG 1200×630. Оригиналы и ссылки HTTPS остаются без изменений.

[изображениях](https://demo.anglefeint.com/ru/blog/starter-guide-images/)

<a id="reference"></a>

## Настройте функции по необходимости

| Задача                                                | Справочник                                                                                                                                                                                   |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Главная, данные, навигация, социальные ссылки, подвал | [Главная](https://demo.anglefeint.com/ru/blog/config-home/), [сайт/интерфейс](https://demo.anglefeint.com/ru/blog/config-site-chrome/)                                                       |
| Размер списков, теги, пагинация                       | [Blog List и теги](https://demo.anglefeint.com/ru/blog/config-blog-list/)                                                                                                                    |
| Оглавление, математика, OUTPUT, поиск                 | [Статья](https://demo.anglefeint.com/ru/blog/config-article/), [поиск](https://demo.anglefeint.com/ru/blog/config-search/)                                                                   |
| About, терминал, Decoder                              | [About](https://demo.anglefeint.com/ru/blog/config-about/), [терминал](https://demo.anglefeint.com/ru/blog/config-terminal/), [Decoder](https://demo.anglefeint.com/ru/blog/config-decoder/) |
| Музыка/комментарии                                    | [Музыка](https://demo.anglefeint.com/ru/blog/config-music/), [Giscus/общие обсуждения](https://demo.anglefeint.com/ru/blog/config-comments/)                                                 |
| Языки, статистика, публичные дополнения               | [Языки/откат](https://demo.anglefeint.com/ru/blog/config-languages/), [GA4/AI](https://demo.anglefeint.com/ru/blog/config-analytics-ai/)                                                     |

### DL Data

Новый шаблон содержит четыре редактируемые темы и 45 записей. Обновление сохраняет ваш архив. Каждый файл JSON в `src/settings/dl-data/` содержит материалы, представления и переводы одной темы. Импортируйте файлы в `src/settings/dl-data.ts` и задайте порядок в массиве `topics`. При отсутствии перевода отображается оригинал.

Обновив пакет до версии с поддержкой тем JSON, проверьте изменения и при желании импортируйте примеры. Существующие файлы пропускаются. Перезапустите сервер разработки.

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

<a id="upgrade"></a>

## 7. Обновление существующего блога

Сохраните свои изменения, например в Git, остановите dev/preview. В корне прежнего проекта сначала совместимость, затем обновление:

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

Обновление с помощью CLI 0.47.0 доступно отдельным проектам схемы 1 с npm, pnpm, Yarn 1, Yarn 4 (`node_modules`) и Bun (`bun.lock`, среда Node.js). Нужен один соответствующий файл блокировки. `--check` только проверяет проект. После прерывания сохраните изменения и проверьте план восстановления перед подтверждением.

`npx @anglefeint/astro-theme@latest upgrade --recover`

Обновление меняет зависимость темы и запускает doctor, сохраняя статьи, настройки, музыку, изображения и свои страницы. Два файла зависимостей копируются в `.anglefeint/backups/`, не весь сайт. Ошибка установки/проверки восстанавливает их и пытается переустановить старое. После сбоя не размещайте остатки `dist/`.

Скопированный каркас до 0.27 требует нового starter с сохранением старого и переносом личного контента/ресурсов; обновление на месте не поддерживается. Старые стандартные маршруты/adapter не копируйте.

[обновление проекта](https://demo.anglefeint.com/ru/blog/starter-guide-1-configure-your-site/) · [UPGRADING](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [выпуски](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. Проверка, preview и первая публикация

Команда `npm run doctor` проверяет и собирает сайт. Если включены поиск, ARD или WebMCP, проверьте их в локальном предпросмотре после сборки.

```bash
npm run doctor
npm run preview
```

Для первой публикации на статическом хостинге:

1. Задайте окончательный `site.url`/`PUBLIC_SITE_URL`, сохраните исходники, оригиналы/варианты изображений.
2. Команда платформы `npm run build`, выход `dist`. При ручной загрузке — **всё содержимое успешно собранного dist**.
3. Сохраните `_astro/`, `_agents/`, `.well-known/`, `pagefind/`, `_social/`, публичные тексты и прочие результаты, не один HTML.
4. Корень домена и directory-index маршруты. Произвольный подпуть требует адаптации; одного Astro base недостаточно.
5. Подключите домен/HTTPS на платформе и проверьте главную, статьи, языки, картинки и поиск.

[публикация на своём домене](https://demo.anglefeint.com/ru/blog/starter-guide-deployment/)

## Лицензия

Тема распространяется по [MIT License](LICENSE).

## Стили темы

Anglefeint — тема Astro, созданная для личных блогов. У каждой страницы своя атмосфера:

| Страница      | Стиль                |
| ------------- | -------------------- |
| Главная       | Matrix               |
| Список статей | Cyberpunk            |
| Статья        | AI                   |
| About         | Hacker               |
| Decoder Lab   | Cypherpunk           |
| Fragments     | StarCraft: Brood War |

Если вам тоже нравятся эти стили, попробуйте Anglefeint для своего блога. Даже если эти атмосферы вам пока незнакомы, попробуйте познакомиться с ними. Вам понравится.

## Превью

![Anglefeint — Four cinematic worlds](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Cyberpunk Cards and List](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Hacker About and Decoder Lab](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — AI reading and GEO](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### Превью ссылки

![Стандартное превью Anglefeint](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>Скриншоты страниц</summary>

| Главная                                                        | Список блога                                                              |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Blog Cards preview](public/images/theme-previews/preview-blog-list.jpg) |

| Blog · Режим списка                                                        |
| -------------------------------------------------------------------------- |
| ![Blog List view](public/images/theme-previews/preview-blog-list-mode.jpg) |

| Статья                                                                   |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| Пагинация блога                                                                   | Рекомендации статей                                                                |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| ![Пагинация блога](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![Рекомендации статей](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · Материалы шифропанков                                                  |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · StarCraft: Brood War                                         |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
