[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/de/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint — Matrix / Cyberpunk / Hacker / AI" width="1600" />
  </a>
</p>

<p align="center">Ein filmisches Astro-Publishing-Theme mit mehreren Atmosphären für Menschen und KI-Agenten.</p>

Erzeugt automatisch `llms.txt`, mehrsprachige Indizes, Volltextsammlungen und Artikel-Markdown für KI-Agenten und GEO (Generative Engine Optimization).

**ARD** veröffentlicht für jedes verfügbare Modul eine Anleitung (`SKILL.md`). Mit **WebMCP** können Agenten in unterstützten Browsern die Website durchsuchen, Fragments auflisten und DL Data erkunden.

<p align="center">
  <a href="https://demo.anglefeint.com/">Live-Demo</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">Repository</a>
</p>

<p align="center">
  <a href="#ai-assistant">KI-Assistent</a> · <a href="#installation">Installation</a> · <a href="#setup">Einrichtung</a> · <a href="#writing">Beiträge</a> · <a href="#upgrade">Upgrade</a> · <a href="#deployment">Build und Deployment</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[Tutorial-Übersicht](https://demo.anglefeint.com/de/blog/start-here/) · [Konfigurationsreferenz](https://demo.anglefeint.com/de/blog/config-reference/)

<a id="ai-assistant"></a>

## Mit einem KI-Assistenten zusammenarbeiten

Bitte deinen KI-Assistenten vor der ersten Änderung, [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) im neuen Projekt zu lesen.

<a id="installation"></a>

## 1. Installieren und starten

Erforderlich ist **Node.js ab 22.12.0**; die Vorlage basiert auf **Astro 7.4.7+**. Führe im übergeordneten Zielordner aus:

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Wähle **Yes**, um die Abhängigkeiten zu installieren, und öffne die URL im Terminal. Falls du die Installation übersprungen hast, führe vor dem Start `npm install` aus. Die Vorlage enthält eigene KI-Hinweise. Mit `--no-ai` entfallen die allgemeinen Hinweise.

<a id="setup"></a>

## 2. Ersteinrichtung: eigene Angaben

Bearbeite das bestehende Objekt `site` in `src/settings/site.ts`. Behalte andere Felder und Importe bei. Bei älteren Projekten mit nur einer Konfigurationsdatei bearbeitest du `src/site.config.ts`. Neue Projekte aktivieren beide KI-Funktionen. In älteren Projekten kannst du die beiden Einstellungen aus dem Beispiel einzeln hinzufügen.

```ts
export const site = {
  title: 'Mein Blog',
  author: 'Dein Name',
  description: 'Projekte, Bücher und Alltag.',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url` ist die öffentliche Produktionsadresse, nicht dev. `PUBLIC_SITE_URL` der Deployment-Umgebung überschreibt sie. Prüfe diesen Wert, wenn eine alte Domain bleibt.

Alle neun Sprachen sind aktiviert, Englisch ist voreingestellt. Wähle die Sprachen in `src/settings/locales/` und die Funktionen in `src/settings/theme.ts`.

[Installation und Ersteinrichtung](https://demo.anglefeint.com/de/blog/starter-guide-1-configure-your-site/) · [Sprachen und Startseitenadresse](https://demo.anglefeint.com/de/blog/starter-guide-languages/) · [Website und öffentliche Oberfläche](https://demo.anglefeint.com/de/blog/config-site-chrome/) · [Startseite](https://demo.anglefeint.com/de/blog/config-home/)

<a id="writing"></a>

## 3. Den ersten Beitrag schreiben

```bash
npm run new-post -- my-first-post --locales de
```

Bearbeite `src/content/blog/de/my-first-post.md` und öffne `/de/blog/my-first-post/`. Für Deutsch und Englisch verwende `--locales de,en`. Standardmäßig entsteht eine Datei pro aktivierter Sprache. Den Text übersetzt du selbst.

```md
---
title: 'Mein erster Beitrag'
description: 'Gedanken zum Start dieses Blogs.'
pubDate: '2026-11-13'
---

Hier beginnt dein Text.
```

**Es gibt derzeit keine automatische Verbergung für Entwürfe oder zukünftige Daten.** Alle Sprachgerüste werden gebaut und öffentlich. Vervollständige gewünschte Inhalte und verschiebe nicht öffentliche Dateien aus der Sammlung. `draft: true` und `search: false` machen nichts privat.

[Den ersten Beitrag schreiben](https://demo.anglefeint.com/de/blog/starter-guide-2-languages-and-routing/) · [Bilder hinzufügen](https://demo.anglefeint.com/de/blog/starter-guide-images/) · [Artikel und frontmatter](https://demo.anglefeint.com/de/blog/config-article/)

## 4. Ein Fragment veröffentlichen

Fragments ist standardmäßig deaktiviert. Setze `fragments.enabled` in `src/settings/theme.ts` auf `true` und erstelle einen Eintrag.

```bash
npm run new-fragment -- --locales de
```

Behalte beim Bearbeiten der Datei in `src/content/fragments/de/` die achtstellige ID bei. Jeder Aufruf erstellt einen neuen Eintrag.

[Ein Fragment veröffentlichen](https://demo.anglefeint.com/de/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/de/blog/config-fragments/)

## 5. Eigene Seiten erstellen

```bash
npm run new-page -- projects
```

Erzeugt `src/pages/[lang]/projects.astro` mit `base`-Theme. Bearbeite die Datei und öffne `/<locale>/projects/`, etwa `/en/projects/`. Eine Quelle erzeugt alle aktiven Sprachseiten, übersetzt aber nichts und ergänzt keine Navigation.

Für einen Stil nutze `--theme` mit `base`, `matrix`, `cyber`, `hacker` oder `ai`. Etwa `npm run new-page -- portfolio --theme cyber` erzeugt eine weitere Cyberpunk-Seite.

[Seiten anpassen](https://demo.anglefeint.com/de/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. Bilder und Linkvorschau

Textbilder verwenden normales Markdown. Lege etwa `photo.jpg` neben den Beitrag und schreibe `![Bildbeschreibung](./photo.jpg)`. Ein Titelbild setzt frontmatter `heroImage: ./cover.jpg` mit vorhandener Datei. public-URLs enthalten kein public-Präfix.

Nimm die Originalbilder in Git auf. Beim Entwickeln und beim Build entstehen automatisch mehrere Größen für Titelbilder und unterstützte lokale Bilder in Fragments.

Für lokale Dateien in `ogImage` und `site.ogImage` erzeugt das Theme ein separates JPEG mit 1200×630 Pixeln. Originale und HTTPS-Links bleiben unverändert.

[Bildertutorial](https://demo.anglefeint.com/de/blog/starter-guide-images/)

<a id="reference"></a>

## Funktionen nach Bedarf konfigurieren

| Ziel                                                          | Konfigurationsverzeichnis                                                                                                                                                                    |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Startseite, Identität, Navigation, soziale Links und Fußzeile | [Startseite](https://demo.anglefeint.com/de/blog/config-home/), [öffentliche Oberfläche](https://demo.anglefeint.com/de/blog/config-site-chrome/)                                            |
| Listenanzahl, Tags und Seiteneinteilung                       | [Blog und Tags](https://demo.anglefeint.com/de/blog/config-blog-list/)                                                                                                                       |
| Inhaltsverzeichnis, Formeln, OUTPUT oder Indexierung          | [Artikel](https://demo.anglefeint.com/de/blog/config-article/), [Suche](https://demo.anglefeint.com/de/blog/config-search/)                                                                  |
| About, Terminal oder Decoder                                  | [About](https://demo.anglefeint.com/de/blog/config-about/), [Terminal](https://demo.anglefeint.com/de/blog/config-terminal/), [Decoder](https://demo.anglefeint.com/de/blog/config-decoder/) |
| Musik oder Kommentare                                         | [Musik](https://demo.anglefeint.com/de/blog/config-music/), [Giscus und Teilen](https://demo.anglefeint.com/de/blog/config-comments/)                                                        |
| Sprache, Statistik oder öffentliche Ergänzungen               | [Sprachen/Fallbacks](https://demo.anglefeint.com/de/blog/config-languages/), [GA4/KI](https://demo.anglefeint.com/de/blog/config-analytics-ai/)                                              |

### DL Data

Die neue Vorlage enthält vier bearbeitbare Themen mit 45 Einträgen. Updates lassen dein Archiv unverändert. Jede JSON-Datei in `src/settings/dl-data/` enthält die Einträge, Ansichten und Übersetzungen eines Themas. Importiere die Dateien in `src/settings/dl-data.ts` und lege die Reihenfolge in `topics` fest. Fehlt eine Übersetzung, erscheint der Originaltext.

Nach dem Update auf eine Version mit JSON-Themen kannst du die Beispiele prüfen und bei Bedarf importieren. Vorhandene Dateien werden übersprungen. Starte den Entwicklungsserver neu.

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

<a id="upgrade"></a>

## 7. Bestehenden Blog aktualisieren

Sichere Änderungen, etwa per Git-Commit. Stoppe dev und preview und prüfe im bisherigen Projektstamm Kompatibilität vor dem Update:

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

Der Updater 0.47.0 unterstützt eigenständige Schema-1-Projekte mit npm, pnpm, Yarn 1, Yarn 4 (`node_modules`) oder Bun (`bun.lock`, Laufzeit Node.js). Verwende genau eine passende Sperrdatei. `--check` prüft nur. Sichere nach einem Abbruch deine Änderungen und prüfe die Wiederherstellung vor der Bestätigung.

`npx @anglefeint/astro-theme@latest upgrade --recover`

Der Upgrader aktualisiert die Abhängigkeit und startet doctor; Artikel, Konfiguration, Musik, Bilder und eigene Seiten bleiben. Beide Abhängigkeitsdateien werden unter `.anglefeint/backups/` gesichert, kein vollständiges Backup. Bei Installations-/Prüffehlern stellt er sie wieder her und versucht alte Pakete erneut zu installieren. Veröffentliche nach Fehlern kein Rest-`dist/`.

Kopierte Gerüste vor 0.27 benötigen einen neuen Starter unter Erhalt des alten Projekts und Migration persönlicher Inhalte/Ressourcen, kein direktes Upgrade. Kopiere keine alten Standardrouten oder Adapterimplementierungen.

[Vorhandene Projekte aktualisieren](https://demo.anglefeint.com/de/blog/starter-guide-1-configure-your-site/) · [Upgrade-Anleitung](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [Releases](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. Prüfung, Vorschau und erstes Deployment

Mit `npm run doctor` prüfst und erstellst du die Website. Teste Suche, ARD und WebMCP in der lokalen Vorschau, sofern aktiviert.

```bash
npm run doctor
npm run preview
```

Beim ersten statischen Deployment:

1. Setze `site.url` oder `PUBLIC_SITE_URL` auf die öffentliche Adresse. Committe Inhalte, Originalbilder und Varianten.
2. Hosting-Befehl `npm run build`, Ausgabe `dist`. Bei manuellem Upload den **gesamten Inhalt eines erfolgreichen dist-Builds** hochladen.
3. Erhalte `_astro/`, `_agents/`, `.well-known/`, `pagefind/`, `_social/` und öffentliche Texte. Nicht nur HTML hochladen.
4. Im Domain-Stamm mit Verzeichnis-index-Routen bereitstellen. Beliebige Unterpfade brauchen weitere Anpassungen; Astro base allein genügt nicht.
5. Verbinde Domain und HTTPS im Hosting und prüfe Startseite, Artikel, Sprachen, Bilder und Suche.

[Auf der eigenen Domain veröffentlichen](https://demo.anglefeint.com/de/blog/starter-guide-deployment/)

## Lizenz

Dieses Theme steht unter der [MIT License](LICENSE).

## Theme-Stile

Anglefeint ist ein Astro-Theme für persönliche Blogs. Jede Seite hat ihre eigene Atmosphäre:

| Seite         | Stil                 |
| ------------- | -------------------- |
| Startseite    | Matrix               |
| Blogübersicht | Cyberpunk            |
| Artikelseite  | AI                   |
| About         | Hacker               |
| Decoder Lab   | Cypherpunk           |
| Fragments     | StarCraft: Brood War |

Wenn dir diese Stile auch gefallen, probiere Anglefeint für deinen Blog aus. Auch wenn dir diese Atmosphären noch neu sind, probiere sie aus. Sie werden dir gefallen.

## Vorschau

![Anglefeint — Four cinematic worlds](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Cyberpunk Cards and List](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Hacker About and Decoder Lab](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — AI reading and GEO](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### Freigabevorschau

![Anglefeint-Standardfreigabebild](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>Seitenansichten</summary>

| Startseite                                                     | Blogliste                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Blog Cards preview](public/images/theme-previews/preview-blog-list.jpg) |

| Blog · Listenansicht                                                       |
| -------------------------------------------------------------------------- |
| ![Blog List view](public/images/theme-previews/preview-blog-list-mode.jpg) |

| Artikelseite                                                             |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| Blog-Seiteneinteilung                                                                   | Verwandte Artikel                                                                |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| ![Blog-Seiteneinteilung](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![Verwandte Artikel](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · Cypherpunk-Ressourcen                                                  |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · StarCraft: Brood War                                         |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
