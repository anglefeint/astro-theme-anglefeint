[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/ru/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint" width="1600" />
  </a>
</p>

<p align="center"><strong>Anglefeint — Одна лёгкая тема для блога на Astro. Шесть разных миров.</strong></p>

<p align="center">Matrix · Cyberpunk · Hacker · AI · Cypherpunk · StarCraft</p>

<p align="center">Встроенная поддержка llms.txt, GEO, ARD и WebMCP помогает ИИ-роботам находить и читать ваши статьи целиком, а поисковым системам с ИИ — ссылаться на ваши публикации.</p>

<p align="center">
  <a href="https://demo.anglefeint.com/ru/">Демонстрация</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">Репозиторий</a>
</p>

<p align="center">
  <a href="#installation">Установка</a> · <a href="#ai-assistant">AI-помощник</a> · <a href="#setup">Настройка сайта</a> · <a href="#writing">Статьи</a> · <a href="#upgrade">Обновление</a> · <a href="#deployment">Сборка и публикация</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[оглавления руководств](https://demo.anglefeint.com/ru/blog/start-here/) · [справочнике конфигурации](https://demo.anglefeint.com/ru/blog/config-reference/)

<a id="installation"></a>

## 1. Установка и запуск

Установите **Node.js 22.23.4 или новее** и выполните команды в родительской папке проекта:

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Выберите **Yes** для установки зависимостей и откройте адрес из терминала. Если вы пропустили установку, выполните `npm install` перед запуском. В шаблоне уже есть инструкции для ИИ, поэтому `--no-ai` пропускает создание общих инструкций.

<a id="ai-assistant"></a>
Перед редактированием блога попросите ИИ-ассистента прочитать [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) в новом проекте.

<a id="setup"></a>

## 2. Первая настройка: свои данные

Измените объект `site` в `src/settings/site.ts`.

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

### Как изменить вступление на главной странице

Текст под заголовком главной страницы задаётся для каждого языка в `site.hero` отдельно от `site.description`. В файле `src/settings/locales/ru.ts` добавьте `site` в существующий объект языка по примеру ниже. Сохраните остальные настройки.

```ts
export const ru = {
  site: { hero: 'Здесь я пишу о своих проектах, книгах и повседневной жизни.' },
} satisfies LocaleConfigInput;
```

### Смена языка по умолчанию

Чтобы сделать русский языком по умолчанию, в файле `src/settings/locales/index.ts` внутри `i18n` замените всю строку комментария с примером на следующую строку.

`defaultLocale: 'ru',`

Остальные языки останутся включёнными. Чтобы отключить английский, в `src/settings/locales/en.ts` замените пустой объект `{}` у `en` на `{ meta: { enabled: false } }`. Повторите это в файлах ненужных языков. Язык по умолчанию всегда включён.

### Удаление примеров статей

Из каждой языковой папки в `src/content/blog/` перенесите за пределы проекта файлы `starter-guide-*.md` и `config-*.md` из шаблона. Оставьте `welcome-to-anglefeint.md`, если хотите сохранить приветственную статью, или перенесите и её, чтобы начать с пустого блога. Сохраните собственные статьи. Если оставите приветственную статью, замените локальные ссылки на одну ссылку на [руководства онлайн](https://demo.anglefeint.com/ru/blog/start-here/).

[установка/первые настройки](https://demo.anglefeint.com/ru/blog/starter-guide-1-configure-your-site/) · [языки и адрес главной](https://demo.anglefeint.com/ru/blog/starter-guide-languages/) · [сайт/общий интерфейс](https://demo.anglefeint.com/ru/blog/config-site-chrome/) · [главная](https://demo.anglefeint.com/ru/blog/config-home/)

<a id="writing"></a>

## 3. Первая статья

Выберите одну команду. Первая создаёт по файлу для каждого включённого языка (сразу после установки их девять, а если включён только русский, файл будет один). Вторая явно выбирает русский язык.

```bash
npm run new-post -- my-first-post
```

**Или только русский**

```bash
npm run new-post -- my-first-post --locales ru
```

Измените `src/content/blog/ru/my-first-post.md` и откройте `/ru/blog/my-first-post/`. Для русского и английского используйте `--locales ru,en`.

Обе команды создают файлы без автоматического перевода. Если задана переменная `ANGLEFEINT_LOCALES`, обе команды используют её список языков при отсутствии `--locales`.

`new-post` записывает местную дату компьютера, на котором выполняется команда в `pubDate`. Сохраните её, измените `title` и `description` по примеру ниже и напишите текст статьи после второго `---`.

```yaml
title: 'Моя первая статья'
description: 'Мысли о начале ведения блога.'
```

**Черновики и будущие даты автоматически не скрываются.** Языковые заготовки тоже публичны после сборки. Завершите нужное, непубличное вынесите из коллекции. `draft: true` и `search: false` не делают статью приватной.

[первая статья](https://demo.anglefeint.com/ru/blog/starter-guide-2-languages-and-routing/) · [изображения](https://demo.anglefeint.com/ru/blog/starter-guide-images/) · [статья/frontmatter](https://demo.anglefeint.com/ru/blog/config-article/)

## 4. Публикация заметки

По умолчанию Fragments отключены. Установите `fragments.enabled` в `true` в файле `src/settings/theme.ts` и создайте запись.

**Все включённые языки (по умолчанию 9 файлов)**

```bash
npm run new-fragment
```

**Или только русский**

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

В `src/settings/dl-data.ts` импортируйте официальные подборки из `@anglefeint/astro-theme/data/*.json`, чтобы получать обновления вместе с темой. Свои подборки храните в `src/settings/dl-data/`. Порядок в `topics` определяет порядок в меню.

<a id="upgrade"></a>

## 7. Обновление существующего блога

Сохраните изменения и остановите локальные серверы. Перед обновлением проверьте совместимость.

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

Сохраните копию сайта отдельно. В `.anglefeint/backups/` хранятся файлы зависимостей и оригиналы стандартных обложек, выбранных для обновления. Изменённые обложки сохраняются, удалённые не восстанавливаются. При прерывании обновления проверьте план восстановления командой

`npx @anglefeint/astro-theme@latest upgrade --recover`

[UPGRADING](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [выпуски](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. Проверка, preview и первая публикация

Команда `npm run doctor` проверяет и собирает сайт. Если включены поиск, ARD или WebMCP, проверьте их в локальном предпросмотре после сборки.

```bash
npm run doctor
npm run preview
```

1. Задайте окончательный `site.url`/`PUBLIC_SITE_URL`, сохраните исходники, оригиналы/варианты изображений.
2. Команда платформы `npm run build`, выход `dist`. При ручной загрузке — **всё содержимое успешно собранного dist**.

3. Корень домена и directory-index маршруты. Произвольный подпуть требует адаптации; одного Astro base недостаточно.
4. Подключите домен/HTTPS на платформе и проверьте главную, статьи, языки, картинки и поиск.

[публикация на своём домене](https://demo.anglefeint.com/ru/blog/starter-guide-deployment/)

## Лицензия

Тема распространяется по [MIT License](LICENSE).

## Стили темы

| Страница      | Стиль                |
| ------------- | -------------------- |
| Главная       | Matrix               |
| Список статей | Cyberpunk            |
| Статья        | AI                   |
| About         | Hacker               |
| Help          | Night Express        |
| Decoder Lab   | Cypherpunk           |
| Fragments     | StarCraft: Brood War |

## Превью

**[Архив блога](https://demo.anglefeint.com/ru/blog/) · [Теги](https://demo.anglefeint.com/ru/tags/)**

![Anglefeint — Matrix Home](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Harbor archive and tag directory](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Decoder Lab and cypherpunk resources](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — Articles and related posts](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### Превью ссылки

![Стандартное превью Anglefeint](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>Скриншоты страниц</summary>

| Главная                                                        | Список блога                                                       |
| -------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Архив блога](public/images/theme-previews/preview-blog-list.jpg) |

| Теги                                                   |
| ------------------------------------------------------ |
| ![Теги](public/images/theme-previews/preview-tags.jpg) |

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
