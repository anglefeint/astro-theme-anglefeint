---
tags: ['anglefeint', 'starter']
title: 'ユーザーガイド1：ブログをインストールして自分の情報に変える'
subtitle: 'ブログをローカルで起動し、自分の情報に変え、既定の手順で記事を作成してから、必要に応じて言語やホームの文面を調整します。'
description: 'インストール、個人情報の設定、既定の記事作成、ローカル確認まで。ホームの文面と言語は必要に応じて調整し、既存プロジェクトの更新方法は記事末尾で説明します。'
pubDate: '2026-03-07'
updatedDate: '2026-11-14'
heroImage: '../../../assets/blog/default-covers/cyber-02.webp'
---

<a id="tutorial-order"></a>

## 8本のガイドの読み方

| 順序 | ガイド                                                                                       | できるようになること                                              |
| ---- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1    | [ブログをインストールして自分の情報に変える](/ja/blog/starter-guide-1-configure-your-site/)  | ブログを起動し、個人情報と既定の操作を確認します。                |
| 2    | [最初の記事を書く](/ja/blog/starter-guide-2-languages-and-routing/)                          | 記事を作成し、日付、見出し、タグ、コード、数式を使います。        |
| 3    | [記事と Fragments に画像を追加する](/ja/blog/starter-guide-images/)                          | 元画像を配置し、カバーを設定して派生画像を生成・コミットします。  |
| 4    | [Fragment を投稿する](/ja/blog/starter-guide-5-fragments/)                                   | Fragment を作成し、安定した ID を保ち、画像やコードを追加します。 |
| 5    | [ページと機能を自分好みに変える](/ja/blog/starter-guide-3-comments-about-and-theme-toggles/) | ページ、音楽、ページ分割を調整し、独自ページを作成します。        |
| 6    | [読者がコメントできるようにする](/ja/blog/starter-guide-4-giscus-comments/)                  | Giscus を接続し、記事・Fragments・翻訳間の議論の対応を選びます。  |
| 7    | [より多くの言語の読者に届ける](/ja/blog/starter-guide-languages/)                            | 必要な言語を選び、ホームの URL を調整し、翻訳を追加します。       |
| 8    | [自分のドメインでブログを公開する](/ja/blog/starter-guide-deployment/)                       | ビルド結果を確認し、全ファイルを配備してドメインを設定します。    |

## 1. インストールしてブログを開く

Node.js 22.12.0 以降と npm を用意します。ターミナルで次の2つのコマンドを実行し、バージョン番号が表示されることを確認してください。

```bash
node --version
npm --version
```

プロジェクトを置きたいディレクトリでブログを作成します。次のコマンドは `my-blog` フォルダーを作成します。作成ウィザードでは依存関係のインストールに Yes を選んでください。自分で省略した場合だけ、起動前に `npm install` を実行します。`--no-ai` は汎用 AI 指示ファイルの追加作成を省略します。テーマ独自の指示は starter に含まれます。

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

`my-blog` は任意のディレクトリ名に変更できます。その場合は `cd` の後ろも同じ名前にしてください。ターミナルに表示されたローカル URL を開きます。使用中のポートがあると変更されるため、ポート番号を決めつけないでください。開発サーバーは実行したままにし、終了するときは `Ctrl+C` を押します。

以降のコマンドはすべて、`package.json` のあるプロジェクトルートで実行します。既存プロジェクトを再度開くときは、そのディレクトリで `npm run dev` を実行すれば十分です。`npm install` が必要なのは、初回や依存関係を変更したときです。

例では npm を使います。pnpm では `pnpm install` と `pnpm dev` を実行してください。同じプロジェクトで複数の管理ツールを混用しないでください。

## 2. サイト情報とホームの文面を自分のものにする

`src/settings/site.ts` の既存の `site` を編集します。

[設定ファイルの場所](/ja/blog/config-reference/#settings-files)

```ts
export const site = {
  title: '林のブログ',
  description: '開発、読書、日々のことを記録します。',
  url: 'https://example.com',
  author: '林',
  tagline: '好奇心を持ち、記録を続ける。',
};
```

既存の site エクスポートを示しています。import と型注釈は残してください。名前、文面、ドメインを自分の情報に置き換えてください。既定言語や有効な言語一覧は変更されません。`site.url` には `https://your-domain.example` のような公開時のドメイン URL を指定し、ローカルプレビューや個別記事の URL を指定しないでください。まだドメインがなければ例のまま進め、公開前に変更できます。現在のテーマはドメインルートへの配置を前提としており、Astro の `base` を設定するだけではサブディレクトリ配置に対応しません。

各項目の役割は次のとおりです。

| 項目               | 実際の役割                                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `site.title`       | サイト名。ページタイトル、ナビゲーション、フッターなどに使われ、ホームの見出しを別途指定しない場合の最終フォールバックにもなります。 |
| `site.author`      | 著者を個別指定していない記事の既定著者。                                                                                             |
| `site.url`         | canonical、RSS、sitemap、共有画像などの出力に使うサイト URL。                                                                        |
| `site.description` | サイト全体の既定説明。ホームでは解決済みの `messages.siteDescription` が優先され、空の場合だけこの値を使います。                     |
| `site.tagline`     | フッターの独自文面。`''` で非表示にできます。テーマと Astro のクレジットは別のスイッチで制御します。                                 |

### 必要に応じて各言語のホームの文面を変える

ホームに表示する紹介文とメタ説明は、対応する言語の設定で指定します。次はプロジェクト既定の英語ホームの例です。既存の設定オブジェクトに `i18n` を追加・統合し、同名のオブジェクトがあれば該当項目だけを変更してください。

```ts
// src/settings/locales/en.ts → en
site: { hero: 'Notes on projects, reading and everyday life.' },
messages: { siteDescription: 'Personal projects and learning notes by Lin.' },
```

`i18n.locales.en.site.hero` は英語ホームの大見出しの下に表示する紹介文、`messages.siteDescription` は SEO 説明を制御します。前者を `''` にすると表示文だけを空にでき、後者は消えません。en をほかの有効な言語コードに変えるとその言語の文面を変更できます。既定言語の変更や他言語への自動翻訳は行いません。

ホームの大見出しは既定でサイト名を使います。別の見出しにする場合は、同じ `en.site` 内に `homeTitle` を追加し、既存の `hero` を残してください。

```ts
// src/settings/locales/en.ts → en
site: {
  homeTitle: "Lin's Digital Garden",
  hero: 'Notes on projects, reading and everyday life.',
},
```

ここでの `site` は `i18n.locales.en` 内のもので、最上位の `site` ではありません。`homeTitle` が変えるのはホームの表示見出しだけで、ブラウザーのタイトル、ナビゲーション、フッター、RSS のサイト名は変わりません。未指定または空白のみの場合は言語のフォールバックチェーンをたどり、最後にサイト名を使います。全項目は[ホームの設定リファレンス](/ja/blog/config-home/#home-title)を参照してください。

### 自分のソーシャルリンクを設定する

既存の設定オブジェクトに `social.links` を追加または編集し、`yourname` を実際のアカウントに置き換えます。

```ts
// src/settings/social.ts → social
links: [{ href: 'https://github.com/yourname', label: 'GitHub', icon: 'github' }],
```

各リンクには `href`（移動先 URL）と `label`（アクセシブルな名前）を指定し、`icon` は任意の内蔵アイコン名です。対応する内蔵名は `github`、`twitter`、`mastodon`、`youtube`、`bluesky`、`linkedin`、`discord`、`telegram`、`instagram`、`facebook`、`whatsapp`、`line` です。

`social.links` はヘッダーとフッターで共有され、配列順に表示します。スマートフォン幅ではヘッダーのリンクが隠れますが、フッターには残ります。配列は既定リストを丸ごと置き換えるため、追加時には残したい項目も含めてください。今はアカウントを置かない場合、`social: { links: [] }` にできます。空リストではクリックできない3個のプレースホルダーアイコンが残り、領域全体は非表示になりません。

### 変更が反映されない場合

プロジェクトルートの `.env`、適用される `.env.*`、ホスティングサービスのビルド環境に、古い上書き値がないか確認してください。

- `PUBLIC_SITE_TITLE` はサイト名を上書きします。
- `PUBLIC_SITE_AUTHOR` は既定著者を上書きします。
- `PUBLIC_SITE_URL` はサイト URL を上書きします。
- `PUBLIC_SITE_DESCRIPTION` はサイト全体の説明を上書きしますが、空でないホームの言語別説明は置き換えません。
- `PUBLIC_SITE_TAGLINE` はフッターの独自文面を上書きします。

上書きが不要なら対応する変数を削除し、設定ファイルにまとめて構いません。テーマの利用のために `.env` を新設する必要はありません。環境変数を変更したら開発サーバーを再起動してください。公開済みサイトには再ビルドと再配備が必要であり、ローカルファイルを保存するだけではオンラインのページは変わりません。

## 3. 既定言語を保ち、必要に応じて調整する

初期状態では `en`、`ja`、`ko`、`es`、`zh`、`pt-br`、`de`、`ru`、`zh-hant` の9言語が有効で、既定言語は `en` です。`/` は `/en/` に移動します。日本語のガイドを読むためにブログを日本語に変更したり、最初の記事を書くためにほかの言語を無効にしたりする必要はありません。

既定言語の変更、使用言語の絞り込み、既定言語のホームをルート `/` にする方法は、[第7回：より多くの言語の読者に届ける](/ja/blog/starter-guide-languages/)を参照してください。これらは任意の設定です。言語設定を省略しても無効にならず、明示的な `meta.enabled: false` が必要です。既定言語は常に有効です。言語を無効にしても記事ファイルは削除されません。

言語設定の型、既定値、URL との関係は[言語の設定リファレンス](/ja/blog/config-languages/#registry)を参照してください。記事やホーム文面の自動翻訳は行いません。続く既定の作成手順では、どの言語のファイルが生成されたか確認しましょう。

## 4. サンプルを自分の記事に置き換える

記事は `src/content/blog/<locale>/` にあります。 starter の `welcome-to-anglefeint.md`、`starter-guide-*.md`、`config-*.md` は通常の記事で、歓迎サンプル、8本のガイド、設定辞典に対応します。バックアップや Git コミット後、言語ごとに必要な内容を残すか削除できます。歓迎記事とガイドだけを消しても辞典は残ります。他の内容が参照する画像は削除しないでください。

既定の手順で記事を作成します。

```bash
npm run new-post -- my-first-post
```

`--locales` も `ANGLEFEINT_LOCALES` も指定しなければ、有効な全言語に同名のひな形を生成します。初期設定なら9ファイルです。自動翻訳は行わず、同名の既存ファイルは上書きせずにスキップします。

`src/content/blog/<locale>/my-first-post.md` を開き、タイトル、説明、本文を記入します。URL は `/<locale>/blog/my-first-post/` です。英語は en ディレクトリと `/en/blog/my-first-post/`、簡体中国語は zh と `/zh/blog/my-first-post/` に対応します。未完成で公開しないひな形は公開前にコンテンツディレクトリの外へ移してください。自動的に隠れる下書きではありません。

特定の言語だけに作成する場合は `npm run new-post -- my-first-post --locales zh`、複数言語なら `--locales en,zh` を使えます。これらは選択肢であり、すべての例を繰り返す必要はありません。`--locales` 自体は言語を有効にしません。

記事項目、カバー、コード、数式の詳細は[記事とコンテンツの管理](/ja/blog/starter-guide-2-languages-and-routing/)を参照してください。

## 5. ローカルで結果を確認する

開発ページに戻り、サイト名とホームの紹介文、言語メニュー、自分の記事、ソーシャルリンクのアカウントが意図どおりか確認します。他言語の記事は、対応する言語が有効な場合だけルートが生成されます。

ビルド結果の確認前に `Ctrl+C` で開発サーバーを止め、次を実行します。

```bash
npm run doctor
npm run preview
```

ローカルの `doctor` は、不足・期限切れのレスポンシブ画像を生成し、Astro のチェックとサイトのビルドを行います。About が有効なら、その実行時設定も確認します。成功後に `check` や `build` をすぐ繰り返す必要はありません。失敗したら先にターミナルのエラーを解決して `doctor` を再実行し、失敗後に残った `dist/` を公開しないでください。

`preview` はビルド済みの `dist/` 内の静的サイトを開きます。ターミナルに表示された URL にアクセスしてください。インターネットへの公開は行いません。記事検索はビルド後のプレビューで確認する必要があり、`dev` にリアルタイム全文検索はありません。`Ctrl+C` でプレビューを停止します。

[`npm run build` → `dist/`](/ja/blog/starter-guide-deployment/)

## 既存プロジェクトの更新

新しくインストールしたブログでは、この節は不要です。既存プロジェクトでは Git にコミットするなどして変更を保存し、開発サーバーとプレビューを止めて、元のプロジェクトルートで次を実行してください。

```bash
npx @anglefeint/astro-theme@latest upgrade --check
```

`--check` は対象バージョンを照会し、プロジェクト、Node.js、Astro の互換性を確認します。ファイルの変更、インストール、ビルドは行いません。確認が通ったら実際に更新します。

```bash
npx @anglefeint/astro-theme@latest upgrade
```

更新ツールは単独のスキーマ 1 プロジェクトで npm、pnpm、Yarn 1、Yarn 4（`node_modules`）、Bun（`bun.lock`、Node.js で実行）に対応します。対応するロックファイルは 1 つだけ必要です。`--check` は事前確認専用です。中断後は変更を保存し、復元内容を確認してから実行してください。

更新ツールはテーマ依存関係を更新して doctor を実行し、記事、設定、音楽、画像、独自ページを書き換えません。`package.json` と 対応するロックファイル は `.anglefeint/backups/` に保存されますが、サイト全体のバックアップではありません。インストールまたは doctor が失敗するとこの2ファイルを復元して元の依存関係の再インストールを試みます。それも失敗したらターミナルのエラーに従って依存関係を直し、`npm run doctor` を成功させてください。古いビルド結果は復元されないため、失敗後の `dist/` は配備しないでください。

Node.js、Astro、starter schema に互換性がなければ停止し、Astro を自動移行しません。`--to` で互換性のある具体的なテーマバージョンを指定できますが、自動ダウングレードには対応しません。変更点は [GitHub Releases](https://github.com/anglefeint/astro-theme-anglefeint/releases)を参照してください。更新成功後はすでにビルド済みなので、直接 `npm run preview` で確認して通常どおり配備できます。直後に再ビルドする必要はありません。

[UPGRADING.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md)

## ガイドと設定リファレンス

[次の記事：最初の記事を書く](/ja/blog/starter-guide-2-languages-and-routing/) · [8本のガイドの総合案内](/ja/blog/starter-guide-1-configure-your-site/#tutorial-order)。

関連項目：[サイト・ソーシャル・フッター](/ja/blog/config-site-chrome/)、[ホームの見出しと紹介文](/ja/blog/config-home/)、[言語設定](/ja/blog/config-languages/)。完全なパス、既定値、制約は[設定リファレンス総合案内](/ja/blog/config-reference/)を参照してください。
