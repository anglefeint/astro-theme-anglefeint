[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/de/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint" width="1600" />
  </a>
</p>

<p align="center"><strong>Anglefeint — Ein schlankes Astro-Blog-Theme. Sechs Bildwelten.</strong></p>

<p align="center">Matrix · Cyberpunk · Hacker · AI · Cypherpunk · StarCraft</p>

<p align="center">Die integrierte Unterstützung für llms.txt, GEO, ARD und WebMCP erleichtert KI-Crawlern das Finden und Erfassen vollständiger Beiträge und KI-Suchmaschinen das Zitieren deiner Texte.</p>

<p align="center">
  <a href="https://demo.anglefeint.com/">Live-Demo</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">Repository</a>
</p>

<p align="center">
  <a href="#installation">Installation</a> · <a href="#ai-assistant">KI-Assistent</a> · <a href="#setup">Einrichtung</a> · <a href="#writing">Beiträge</a> · <a href="#upgrade">Upgrade</a> · <a href="#deployment">Build und Deployment</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[Tutorial-Übersicht](https://demo.anglefeint.com/de/blog/start-here/) · [Konfigurationsreferenz](https://demo.anglefeint.com/de/blog/config-reference/)

<a id="installation"></a>

## 1. Installieren und starten

Mit **Node.js ab 22.23.4** im übergeordneten Verzeichnis ausführen:

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Wähle **Yes**, um die Abhängigkeiten zu installieren, und öffne die URL im Terminal. Falls du die Installation übersprungen hast, führe vor dem Start `npm install` aus. Die Vorlage enthält eigene KI-Hinweise. Mit `--no-ai` entfallen die allgemeinen Hinweise.

<a id="ai-assistant"></a>
Bitte deinen KI-Assistenten vor der ersten Änderung, [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) im neuen Projekt zu lesen.

<a id="setup"></a>

## 2. Ersteinrichtung: eigene Angaben

Bearbeite das Objekt `site` in `src/settings/site.ts`.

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

### Einleitung auf der Startseite ändern

Der Text unter dem Titel der Startseite wird pro Sprache über `site.hero` festgelegt, unabhängig von `site.description`. Ergänze in `src/settings/locales/de.ts` das vorhandene Sprachobjekt um `site` wie im Beispiel. Behalte deine übrigen Einstellungen bei.

```ts
export const de = {
  site: { hero: 'Hier schreibe ich über meine Projekte, Bücher und den Alltag.' },
} satisfies LocaleConfigInput;
```

### Standardsprache ändern

Um Deutsch als Standardsprache festzulegen, ersetze in `src/settings/locales/index.ts` innerhalb von `i18n` die gesamte Kommentarzeile mit dem Beispiel durch diese Zeile.

`defaultLocale: 'de',`

Die anderen Sprachen bleiben aktiv. Um Englisch zu deaktivieren, ersetze in `src/settings/locales/en.ts` das leere Objekt `{}` bei `en` durch `{ meta: { enabled: false } }`. Wiederhole das für jede nicht benötigte Sprache. Die Standardsprache bleibt immer aktiv.

### Beispielbeiträge entfernen

Verschiebe in jedem Sprachordner unter `src/content/blog/` die mitgelieferten Dateien `starter-guide-*.md` und `config-*.md` aus dem Projekt. Behalte `welcome-to-anglefeint.md` als einzigen Willkommensbeitrag oder verschiebe auch diese Datei, um mit einem leeren Blog zu beginnen. Lass deine eigenen Beiträge im Ordner. Ersetze im Willkommensbeitrag die lokalen Anleitungslinks durch einen Link zu den [Online-Anleitungen](https://demo.anglefeint.com/de/blog/start-here/).

[Installation und Ersteinrichtung](https://demo.anglefeint.com/de/blog/starter-guide-1-configure-your-site/) · [Sprachen und Startseitenadresse](https://demo.anglefeint.com/de/blog/starter-guide-languages/) · [Website und öffentliche Oberfläche](https://demo.anglefeint.com/de/blog/config-site-chrome/) · [Startseite](https://demo.anglefeint.com/de/blog/config-home/)

<a id="writing"></a>

## 3. Den ersten Beitrag schreiben

Wähle einen Befehl. Der erste erstellt eine Datei pro aktiver Sprache (anfangs neun, bei ausschließlich deutschem Blog eine). Der zweite wählt gezielt Deutsch aus.

```bash
npm run new-post -- my-first-post
```

**Oder nur Deutsch**

```bash
npm run new-post -- my-first-post --locales de
```

Bearbeite `src/content/blog/de/my-first-post.md` und öffne `/de/blog/my-first-post/`. Für Deutsch und Englisch verwende `--locales de,en`.

Artikel und Kurzbeiträge werden nicht automatisch übersetzt. Ohne `--locales` gilt für beide Befehle die Sprachliste aus `ANGLEFEINT_LOCALES`, falls gesetzt.

`new-post` setzt `pubDate` auf das lokale Datum des Rechners, auf dem der Befehl läuft. Behalte es bei, passe `title` und `description` wie im Beispiel an und schreibe deinen Text unter das zweite `---`.

```yaml
title: 'Mein erster Beitrag'
description: 'Gedanken zum Start dieses Blogs.'
```

**Es gibt derzeit keine automatische Verbergung für Entwürfe oder zukünftige Daten.** Alle Sprachgerüste werden gebaut und öffentlich. Vervollständige gewünschte Inhalte und verschiebe nicht öffentliche Dateien aus der Sammlung. `draft: true` und `search: false` machen nichts privat.

[Den ersten Beitrag schreiben](https://demo.anglefeint.com/de/blog/starter-guide-2-languages-and-routing/) · [Bilder hinzufügen](https://demo.anglefeint.com/de/blog/starter-guide-images/) · [Artikel und frontmatter](https://demo.anglefeint.com/de/blog/config-article/)

## 4. Ein Fragment veröffentlichen

Fragments ist standardmäßig deaktiviert. Setze `fragments.enabled` in `src/settings/theme.ts` auf `true` und erstelle einen Eintrag.

**Alle aktivierten Sprachen (standardmäßig 9 Dateien)**

```bash
npm run new-fragment
```

**Oder nur Deutsch**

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

Importiere in `src/settings/dl-data.ts` die offiziellen Themen aus `@anglefeint/astro-theme/data/*.json`. Sie werden mit dem Theme aktualisiert. Speichere eigene Themen in `src/settings/dl-data/`. Die Reihenfolge in `topics` bestimmt die Menüfolge.

<a id="upgrade"></a>

## 7. Bestehenden Blog aktualisieren

Speichere deine Änderungen und stoppe lokale Server. Prüfe vor dem Update die Kompatibilität.

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

Sichere die Website separat. `.anglefeint/backups/` enthält die Abhängigkeitsdateien und die Originale der zu aktualisierenden Standardbilder. Bearbeitete Bilder bleiben erhalten, gelöschte werden nicht wiederhergestellt. Prüfe bei einem Abbruch die Wiederherstellung mit

`npx @anglefeint/astro-theme@latest upgrade --recover`

[Upgrade-Anleitung](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [Releases](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. Prüfung, Vorschau und erstes Deployment

Mit `npm run doctor` prüfst und erstellst du die Website. Teste Suche, ARD und WebMCP in der lokalen Vorschau, sofern aktiviert.

```bash
npm run doctor
npm run preview
```

1. Setze `site.url` oder `PUBLIC_SITE_URL` auf die öffentliche Adresse. Committe Inhalte, Originalbilder und Varianten.
2. Hosting-Befehl `npm run build`, Ausgabe `dist`. Bei manuellem Upload den **gesamten Inhalt eines erfolgreichen dist-Builds** hochladen.

3. Im Domain-Stamm mit Verzeichnis-index-Routen bereitstellen. Beliebige Unterpfade brauchen weitere Anpassungen; Astro base allein genügt nicht.
4. Verbinde Domain und HTTPS im Hosting und prüfe Startseite, Artikel, Sprachen, Bilder und Suche.

[Auf der eigenen Domain veröffentlichen](https://demo.anglefeint.com/de/blog/starter-guide-deployment/)

## Lizenz

Dieses Theme steht unter der [MIT License](LICENSE).

## Theme-Stile

| Seite         | Stil                 |
| ------------- | -------------------- |
| Startseite    | Matrix               |
| Blogübersicht | Cyberpunk            |
| Artikelseite  | AI                   |
| About         | Hacker               |
| Help          | Night Express        |
| Decoder Lab   | Cypherpunk           |
| Fragments     | StarCraft: Brood War |

## Vorschau

**[Blogarchiv](https://demo.anglefeint.com/de/blog/) · [Tags](https://demo.anglefeint.com/de/tags/)**

![Anglefeint — Matrix Home](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Harbor archive and tag directory](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Decoder Lab and cypherpunk resources](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — Articles and related posts](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### Freigabevorschau

![Anglefeint-Standardfreigabebild](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>Seitenansichten</summary>

| Startseite                                                     | Blogliste                                                         |
| -------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Blogarchiv](public/images/theme-previews/preview-blog-list.jpg) |

| Tags                                                   |
| ------------------------------------------------------ |
| ![Tags](public/images/theme-previews/preview-tags.jpg) |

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
