[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/ja/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint — Matrix / Cyberpunk / Hacker / AI" width="1600" />
  </a>
</p>

<p align="center">人間の読者と AI エージェントのための、映画のような複数の世界観を持つ Astro 個人出版テーマ。</p>

`llms.txt`、多言語索引、全文集合、記事 Markdown を自動生成し、AI エージェントによる読取・引用と GEO（生成エンジン最適化）を支援します。

**ARD** は利用可能な各モジュールのガイド（`SKILL.md`）を公開します。**WebMCP** 対応ブラウザでは、AI がサイト内を検索し、Fragments の一覧を取得し、DL Data を探索できます。

<p align="center">
  <a href="https://demo.anglefeint.com/">ライブデモ</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">リポジトリ</a>
</p>

<p align="center">
  <a href="#ai-assistant">AI アシスタント</a> · <a href="#installation">インストール</a> · <a href="#setup">サイト設定</a> · <a href="#writing">記事を書く</a> · <a href="#upgrade">更新</a> · <a href="#deployment">ビルドと公開</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[チュートリアル一覧](https://demo.anglefeint.com/ja/blog/start-here/) · [設定リファレンス](https://demo.anglefeint.com/ja/blog/config-reference/)

<a id="ai-assistant"></a>

## AI アシスタントと協力する

AI にブログの編集を依頼する前に、作成したプロジェクトの [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) を読ませてください。

<a id="installation"></a>

## 1. インストールして起動する

**Node.js 22.12.0 以降**が必要で、**Astro 7.4.7+** ベースです。ブログを置くディレクトリで実行します。

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

依存関係のインストールで **Yes** を選び、起動後に端末に表示される URL を開きます。省略した場合は起動前に `npm install` を実行してください。テンプレートに AI 向けガイドがあるため、`--no-ai` で汎用ガイドの生成を省きます。

<a id="setup"></a>

## 2. 初期設定：自分の情報に変える

`src/settings/site.ts` の既存の `site` を編集し、ほかの項目や import は残します。旧形式のプロジェクトでは `src/site.config.ts` を直接編集します。新規プロジェクトでは両方の AI 機能が有効です。既存のプロジェクトには、下の例から必要な設定を追加できます。

```ts
export const site = {
  title: '私のブログ',
  author: 'あなたの名前',
  description: 'プロジェクト、読書、日々の記録。',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url` は本番の公開 URL で dev URL ではありません。配備環境の `PUBLIC_SITE_URL` が優先するため、旧ドメインのままなら確認してください。

既定は英語で、全 9 言語が有効です。公開言語は `src/settings/locales/`、機能は `src/settings/theme.ts` で設定します。

[導入と初期設定](https://demo.anglefeint.com/ja/blog/starter-guide-1-configure-your-site/) · [言語とホーム URL](https://demo.anglefeint.com/ja/blog/starter-guide-languages/) · [サイトと公共 UI](https://demo.anglefeint.com/ja/blog/config-site-chrome/) · [ホーム](https://demo.anglefeint.com/ja/blog/config-home/)

<a id="writing"></a>

## 3. 最初の記事を書く

```bash
npm run new-post -- my-first-post --locales ja
```

`src/content/blog/ja/my-first-post.md` を編集して `/ja/blog/my-first-post/` を開きます。日英両方なら `--locales ja,en` を指定します。既定では有効な全言語のファイルを作成します。本文は自動翻訳されません。

```md
---
title: '最初の記事'
description: 'ブログを始めたときの思いを記録します。'
pubDate: '2026-11-13'
---

ここから本文を書きます。
```

**下書き・未来日付の自動非表示は現在ありません。** 他言語のひな形も公開されるため、公開前に必要な内容を完成し、未公開のファイルは集合の外へ移します。`draft: true`、`search: false` は非公開化ではありません。

[最初の記事](https://demo.anglefeint.com/ja/blog/starter-guide-2-languages-and-routing/) · [画像](https://demo.anglefeint.com/ja/blog/starter-guide-images/) · [記事詳細と frontmatter](https://demo.anglefeint.com/ja/blog/config-article/)

## 4. Fragment を投稿する

Fragments は既定で無効です。`src/settings/theme.ts` の `fragments.enabled` を `true` にしてから投稿を作成します。

```bash
npm run new-fragment -- --locales ja
```

`src/content/fragments/ja/` のファイルを編集するときは、生成された 8 文字の ID を残します。コマンドを再実行すると別の投稿が作成されます。

[Fragment 投稿](https://demo.anglefeint.com/ja/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/ja/blog/config-fragments/)

## 5. 独自ページを作成する

```bash
npm run new-page -- projects
```

`src/pages/[lang]/projects.astro` を既定 base で生成します。編集後は `/<locale>/projects/`、例 `/en/projects/` を開きます。1ファイルで有効な全言語のページを生成し、自動翻訳・ナビ追加は行いません。

外観を選ぶ場合は `--theme` を追加できます。base、matrix、cyber、hacker、ai に対応し、例の `npm run new-page -- portfolio --theme cyber` は別の Cyberpunk ページを作ります。

[ページカスタマイズ](https://demo.anglefeint.com/ja/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. 画像と共有プレビュー

本文は通常の Markdown 画像です。記事の隣に photo.jpg を置き `![画像の説明](./photo.jpg)` と書けます。カバーは frontmatter の `heroImage: ./cover.jpg` に設定し、先に実ファイルを用意します。public の URL に public 接頭辞は付けません。

元画像をコミットしてください。開発時とビルド時に、カバーと対応する Fragments のローカル画像から複数サイズの画像が自動生成されます。

ローカルの `ogImage` と `site.ogImage` から共有用の 1200×630 JPEG を別途生成します。元画像と HTTPS の外部リンクは変更しません。

[画像ガイド](https://demo.anglefeint.com/ja/blog/starter-guide-images/)

<a id="reference"></a>

## 必要に応じて機能を設定する

| 目的                                           | 設定リファレンス                                                                                                                                                                               |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ホーム、サイト情報、ナビ、ソーシャル、フッター | [ホーム](https://demo.anglefeint.com/ja/blog/config-home/)、[サイトと公共 UI](https://demo.anglefeint.com/ja/blog/config-site-chrome/)                                                         |
| 件数、タグ、ページ分割                         | [Blog List とタグ](https://demo.anglefeint.com/ja/blog/config-blog-list/)                                                                                                                      |
| 記事目次、数式、OUTPUT、検索収録               | [記事詳細](https://demo.anglefeint.com/ja/blog/config-article/)、[検索と発見](https://demo.anglefeint.com/ja/blog/config-search/)                                                              |
| About、ターミナル、Decoder                     | [About](https://demo.anglefeint.com/ja/blog/config-about/)、[ターミナル](https://demo.anglefeint.com/ja/blog/config-terminal/)、[Decoder](https://demo.anglefeint.com/ja/blog/config-decoder/) |
| 音楽とコメント                                 | [音楽](https://demo.anglefeint.com/ja/blog/config-music/)、[Giscus と多言語共有](https://demo.anglefeint.com/ja/blog/config-comments/)                                                         |
| 言語、解析、公開テキスト補足                   | [言語と補完](https://demo.anglefeint.com/ja/blog/config-languages/)、[GA4・AI 補足](https://demo.anglefeint.com/ja/blog/config-analytics-ai/)                                                  |

### DL Data

新版のスターターには編集可能な 4 つのテーマと 45 件の資料が含まれます。通常の更新では資料は変更されません。資料、表示形式、翻訳はテーマごとに `src/settings/dl-data/` 内の JSON ファイルにまとめます。`src/settings/dl-data.ts` で読み込み、`topics` 配列で順序を指定します。未翻訳の項目には原文が表示されます。

JSON 対応版に更新した後、必要に応じてプレビューしてから取り込めます。既存のファイルはスキップされます。開発サーバーを再起動してください。

```bash
npx @anglefeint/astro-theme@latest data init --dry-run
npx @anglefeint/astro-theme@latest data init
```

<a id="upgrade"></a>

## 7. 既存ブログを更新する

Git コミットなどで変更を保存し、dev・preview を止め、元のプロジェクトルートで互換性を確認して更新します。

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

0.47.0 の更新ツールは単独のスキーマ 1 プロジェクトで npm、pnpm、Yarn 1、Yarn 4（`node_modules`）、Bun（`bun.lock`、Node.js で実行）に対応します。対応するロックファイルは 1 つだけ必要です。`--check` は事前確認専用です。中断後は変更を保存し、復元内容を確認してから実行してください。

`npx @anglefeint/astro-theme@latest upgrade --recover`

テーマ依存を更新して doctor を実行し、記事、個人設定、音楽、画像、独自ページを残します。2つの依存ファイルを `.anglefeint/backups/` へ保存しますが全体バックアップではありません。失敗時は復元と旧依存再導入を試みます。失敗後の dist は公開しません。

0.27 前のコピー式旧構成は直接更新できません。別 starter を作り旧プロジェクトを残して内容・素材を移します。旧標準ルート・adapter はコピーしません。

[既存プロジェクトの更新](https://demo.anglefeint.com/ja/blog/starter-guide-1-configure-your-site/) · [更新ガイド](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [リリース](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. 検証、プレビュー、初回公開

`npm run doctor` で確認とビルドを行い、ローカルでプレビューします。検索、ARD、WebMCP を有効にした場合は、ビルド後のサイトで確認してください。

```bash
npm run doctor
npm run preview
```

静的ホストへの初回公開：

1. site.url または PUBLIC_SITE_URL を正式 URL にし、ソース、原画像、生成物をコミットします。
2. ビルドは `npm run build`、出力は `dist`。手動なら成功ビルドの **dist 全内容** をアップロードします。
3. `_astro/`、`_agents/`、`.well-known/`、`pagefind/`、`_social/`、公開テキストなどを含め、HTML だけを配備しません。
4. ドメインルート・ディレクトリ index を使います。任意サブパスは追加対応が必要で Astro base だけで対応済みとは扱いません。
5. ホストでドメイン・HTTPS を設定し、ホーム、記事、言語、画像、検索を確認します。

[独自ドメインでブログを公開する](https://demo.anglefeint.com/ja/blog/starter-guide-deployment/)

## ライセンス

このテーマは [MIT License](LICENSE) で公開しています。

## テーマのスタイル

Anglefeint は個人ブログのために作られた Astro テーマです。ページごとに異なる雰囲気を楽しめます。

| ページ      | スタイル             |
| ----------- | -------------------- |
| ホーム      | Matrix               |
| ブログ一覧  | Cyberpunk            |
| 記事詳細    | AI                   |
| About       | Hacker               |
| Decoder Lab | Cypherpunk           |
| Fragments   | StarCraft: Brood War |

こうしたスタイルが好きなら、あなたのブログにも Anglefeint を使ってみてください。 こうした雰囲気をまだ知らなくても、ぜひ体験してみてください。きっと気に入るはずです。

## プレビュー

![Anglefeint — Four cinematic worlds](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Cyberpunk Cards and List](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Hacker About and Decoder Lab](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — AI reading and GEO](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### 共有プレビュー

![Anglefeint 既定共有画像](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>ページスクリーンショット</summary>

| ホーム                                                         | ブログ一覧                                                                |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Blog Cards preview](public/images/theme-previews/preview-blog-list.jpg) |

| Blog · リスト表示                                                          |
| -------------------------------------------------------------------------- |
| ![Blog List view](public/images/theme-previews/preview-blog-list-mode.jpg) |

| 記事ページ                                                               |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| ブログのページ分割                                                                   | 関連記事                                                                |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| ![ブログのページ分割](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![関連記事](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · サイファーパンク資料                                                   |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · StarCraft: Brood War                                         |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
