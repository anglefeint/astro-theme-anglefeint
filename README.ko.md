[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/ko/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint" width="1600" />
  </a>
</p>

<p align="center"><strong>Anglefeint — 가벼운 Astro 블로그 테마 하나에 담긴 여섯 가지 세계.</strong></p>

<p align="center">Matrix · Cyberpunk · Hacker · AI · Cypherpunk · StarCraft</p>

<p align="center">llms.txt, GEO, ARD, WebMCP를 기본 지원해 AI 크롤러가 글을 찾아 전문을 수집하고 AI 검색 엔진이 원문을 인용하기 쉬워집니다.</p>

<p align="center">
  <a href="https://demo.anglefeint.com/">라이브 데모</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">저장소</a>
</p>

<p align="center">
  <a href="#installation">설치</a> · <a href="#ai-assistant">AI 도우미</a> · <a href="#setup">사이트 설정</a> · <a href="#writing">글 쓰기</a> · <a href="#upgrade">업그레이드</a> · <a href="#deployment">빌드·배포</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[튜토리얼 목차](https://demo.anglefeint.com/ko/blog/start-here/) · [설정 참고 문서](https://demo.anglefeint.com/ko/blog/config-reference/)

<a id="installation"></a>

## 1. 설치하고 실행하기

**Node.js 22.23.4 이상**에서 블로그를 만들 상위 디렉터리로 이동해 실행하세요.

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

의존성 설치 질문에 **Yes**를 선택하고 터미널에 표시된 주소를 여세요. 설치를 건너뛰었다면 시작 전에 `npm install`을 실행하세요. 템플릿에 AI 지침이 포함되어 있어 `--no-ai`로 일반 지침 생성을 건너뜁니다.

<a id="ai-assistant"></a>
AI에게 블로그 편집을 맡기기 전에 새 프로젝트의 [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md)를 먼저 읽도록 요청하세요.

<a id="setup"></a>

## 2. 첫 설정: 내 정보로 바꾸기

`src/settings/site.ts`에서 기존 `site` 객체를 수정하세요.

```ts
export const site = {
  title: '내 블로그',
  author: '작성자 이름',
  description: '프로젝트, 독서와 일상을 기록합니다.',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url`은 로컬 dev가 아닌 정식 공개 주소입니다. 배포 환경의 `PUBLIC_SITE_URL`이 우선하므로 이전 도메인이 계속 나오면 확인하세요.

기본 언어는 영어이며 9개 언어가 모두 활성화됩니다. 게시 언어는 `src/settings/locales/`에서, 기능은 `src/settings/theme.ts`에서 설정하세요.

### 홈페이지 소개글 수정

홈페이지 제목 아래의 소개글은 `site.description`과 별개로 언어별 `site.hero`에서 설정합니다. `src/settings/locales/ko.ts`에서 아래 예시처럼 기존 언어 객체에 `site`를 추가하고 다른 설정은 유지하세요.

```ts
export const ko = {
  site: { hero: '프로젝트와 독서, 일상 이야기를 씁니다.' },
} satisfies LocaleConfigInput;
```

### 기본 언어 변경

한국어를 기본 언어로 설정하려면 `src/settings/locales/index.ts`의 `i18n` 안에 있는 예시 주석 한 줄을 다음 줄로 바꾸세요.

`defaultLocale: 'ko',`

다른 언어도 계속 활성화됩니다. 영어를 끄려면 `src/settings/locales/en.ts`에서 `en`에 할당된 빈 객체 `{}`를 `{ meta: { enabled: false } }`로 바꾸세요. 사용하지 않을 언어마다 해당 파일에서 같은 방법으로 설정하세요. 기본 언어는 항상 활성화됩니다.

### 예제 글 정리

`src/content/blog/`의 각 언어 폴더에서 기본으로 제공된 `starter-guide-*.md`와 `config-*.md` 파일을 프로젝트 밖으로 옮기세요. 환영 글만 남기려면 `welcome-to-anglefeint.md`를 유지하고, 빈 블로그로 시작하려면 이 파일도 옮기세요. 직접 쓴 글은 남겨 두세요. 환영 글을 남긴다면 글 안의 로컬 튜토리얼 링크를 다음 링크로 바꾸세요. [온라인 가이드](https://demo.anglefeint.com/ko/blog/start-here/).

[설치와 첫 설정](https://demo.anglefeint.com/ko/blog/starter-guide-1-configure-your-site/) · [언어와 홈 주소](https://demo.anglefeint.com/ko/blog/starter-guide-languages/) · [사이트·공용 UI](https://demo.anglefeint.com/ko/blog/config-site-chrome/) · [홈](https://demo.anglefeint.com/ko/blog/config-home/)

<a id="writing"></a>

## 3. 첫 글 쓰기

다음 명령 중 하나를 선택하세요. 첫 번째는 활성화된 언어마다 파일을 하나씩 만듭니다. 처음 설치하면 9개, 한국어만 활성화하면 1개입니다. 두 번째는 한국어를 직접 지정합니다.

```bash
npm run new-post -- my-first-post
```

**또는 한국어만**

```bash
npm run new-post -- my-first-post --locales ko
```

`src/content/blog/ko/my-first-post.md` 파일을 편집하고 `/ko/blog/my-first-post/` 에서 확인하세요. 한국어와 영어는 `--locales ko,en`을 사용하세요.

두 명령 모두 내용을 자동 번역하지 않습니다. `ANGLEFEINT_LOCALES`를 설정하면 두 명령에서 `--locales`를 생략할 때 해당 언어 목록을 사용합니다.

`new-post`는 `pubDate`를 명령을 실행하는 컴퓨터의 현지 날짜로 설정합니다. 날짜는 그대로 두고 아래 예시처럼 `title`과 `description`을 수정한 다음 두 번째 `---` 아래에 본문을 작성하세요.

```yaml
title: '첫 번째 글'
description: '블로그를 시작하며 떠오른 생각을 기록합니다.'
```

**현재 초안·미래 날짜 자동 숨김은 없습니다.** 각 언어의 뼈대도 빌드와 함께 공개되므로 배포 전에 완성하고 미공개 파일은 컬렉션 밖으로 옮기세요. `draft: true`, `search: false`는 비공개가 아닙니다.

[첫 글 쓰기](https://demo.anglefeint.com/ko/blog/starter-guide-2-languages-and-routing/) · [이미지 추가](https://demo.anglefeint.com/ko/blog/starter-guide-images/) · [글 상세·frontmatter](https://demo.anglefeint.com/ko/blog/config-article/)

## 4. Fragment 게시하기

Fragments는 기본적으로 꺼져 있습니다. `src/settings/theme.ts`에서 `fragments.enabled`를 `true`로 바꾼 후 작성하세요.

**활성화된 모든 언어(기본 설정에서 파일 9개)**

```bash
npm run new-fragment
```

**또는 한국어만**

```bash
npm run new-fragment -- --locales ko
```

`src/content/fragments/ko/` 에서 파일을 편집할 때 생성된 8자리 ID를 유지하세요. 명령을 다시 실행하면 새 항목이 만들어집니다.

[Fragment 게시하기](https://demo.anglefeint.com/ko/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/ko/blog/config-fragments/)

## 5. 사용자 페이지 만들기

```bash
npm run new-page -- projects
```

`src/pages/[lang]/projects.astro`를 만들며 기본은 `base`입니다. 편집한 다음 `/<locale>/projects/`, 예를 들어 `/en/projects/`로 여세요. 소스 하나로 모든 활성 언어에 페이지를 만들지만 자동 번역·내비게이션 추가는 없습니다.

스타일이 필요하면 `--theme`로 `base`, `matrix`, `cyber`, `hacker`, `ai`를 고릅니다. 예를 들어 `npm run new-page -- portfolio --theme cyber`는 별도 Cyberpunk 페이지입니다.

[페이지 꾸미기](https://demo.anglefeint.com/ko/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. 이미지와 공유 미리보기

본문에는 일반 Markdown 이미지를 씁니다. 글 옆의 `photo.jpg`는 `![이미지 설명](./photo.jpg)`입니다. 표지는 실제 파일을 먼저 두고 frontmatter의 `heroImage: ./cover.jpg`로 설정합니다. public URL에는 public 접두사를 넣지 않습니다.

원본 이미지를 커밋하세요. 개발 및 빌드 시 표지와 지원되는 Fragments 로컬 이미지의 반응형 버전이 자동 생성됩니다.

로컬 `ogImage`와 `site.ogImage` 파일에서 공유용 1200×630 JPEG를 별도로 생성합니다. 원본과 외부 HTTPS 주소는 그대로 유지됩니다.

[이미지 가이드](https://demo.anglefeint.com/ko/blog/starter-guide-images/)

<a id="reference"></a>

## 필요에 맞는 기능 설정

| 하려는 작업                    | 설정 사전                                                                                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 홈·사이트·내비게이션·소셜·푸터 | [홈](https://demo.anglefeint.com/ko/blog/config-home/), [사이트·공용 UI](https://demo.anglefeint.com/ko/blog/config-site-chrome/)                                                          |
| 목록 수·태그·페이지 나누기     | [Blog List·태그](https://demo.anglefeint.com/ko/blog/config-blog-list/)                                                                                                                    |
| 목차·수식·OUTPUT·검색 참여     | [글 상세](https://demo.anglefeint.com/ko/blog/config-article/), [검색·콘텐츠 발견](https://demo.anglefeint.com/ko/blog/config-search/)                                                     |
| About·터미널·Decoder           | [About](https://demo.anglefeint.com/ko/blog/config-about/), [터미널](https://demo.anglefeint.com/ko/blog/config-terminal/), [Decoder](https://demo.anglefeint.com/ko/blog/config-decoder/) |
| 음악·댓글                      | [음악](https://demo.anglefeint.com/ko/blog/config-music/), [Giscus·다국어 토론](https://demo.anglefeint.com/ko/blog/config-comments/)                                                      |
| 언어·통계·공개 보충            | [언어·대체값](https://demo.anglefeint.com/ko/blog/config-languages/), [GA4·AI 보충](https://demo.anglefeint.com/ko/blog/config-analytics-ai/)                                              |

### DL Data

`src/settings/dl-data.ts`에서 `@anglefeint/astro-theme/data/*.json`으로 불러온 공식 주제는 테마와 함께 업데이트됩니다. 직접 만든 주제는 `src/settings/dl-data/`에 저장하세요. 메뉴 순서는 `topics`에서 정합니다.

<a id="upgrade"></a>

## 7. 기존 블로그 업그레이드

변경 사항을 저장하고 로컬 서버를 중지하세요. 호환성을 확인한 뒤 업그레이드하세요.

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

사이트를 별도로 백업하세요. `.anglefeint/backups/`에는 의존성 파일과 업데이트할 기본 표지 원본이 저장됩니다. 수정한 이미지는 덮어쓰지 않으며 삭제한 이미지도 복원하지 않습니다. 업그레이드가 중단되면 복구 내용을 먼저 확인하세요.

`npx @anglefeint/astro-theme@latest upgrade --recover`

[업그레이드 가이드](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [버전 기록](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. 검사·미리보기·첫 배포

`npm run doctor`로 검사와 빌드를 마친 후 로컬에서 미리 보세요. 검색, ARD, WebMCP를 켰다면 빌드된 사이트에서 확인하세요.

```bash
npm run doctor
npm run preview
```

1. `site.url` 또는 `PUBLIC_SITE_URL`을 정식 주소로 정하고 소스·원본·생성 파일을 커밋하세요.
2. 플랫폼 빌드 명령은 `npm run build`, 출력은 `dist`입니다. 수동 업로드는 성공적으로 빌드한 **dist의 전체 내용**을 올리세요.

3. 도메인 루트와 디렉터리 index 라우트를 사용하세요. 임의 하위 경로는 추가 조정이 필요하며 Astro base만으로 전체 지원이 되지 않습니다.
4. 플랫폼에 따라 도메인·HTTPS를 연결하고 홈·글·언어·이미지·검색을 확인하세요.

[내 도메인에 블로그 배포하기](https://demo.anglefeint.com/ko/blog/starter-guide-deployment/)

## 라이선스

이 테마는 [MIT License](LICENSE)를 따릅니다.

## 테마 스타일

| 페이지      | 스타일               |
| ----------- | -------------------- |
| 홈          | Matrix               |
| 블로그 목록 | Cyberpunk            |
| 글 상세     | AI                   |
| About       | Hacker               |
| Help        | Night Express        |
| Decoder Lab | Cypherpunk           |
| Fragments   | StarCraft: Brood War |

## 미리보기

**[블로그 목록](https://demo.anglefeint.com/ko/blog/) · [태그 목록](https://demo.anglefeint.com/ko/tags/)**

![Anglefeint — Matrix Home](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Harbor archive and tag directory](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Decoder Lab and cypherpunk resources](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — Articles and related posts](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### 공유 미리보기

![Anglefeint 기본 공유 이미지](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>페이지 스크린샷</summary>

| 홈                                                             | 블로그 목록                                                        |
| -------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![블로그 목록](public/images/theme-previews/preview-blog-list.jpg) |

| 태그 목록                                                   |
| ----------------------------------------------------------- |
| ![태그 목록](public/images/theme-previews/preview-tags.jpg) |

| 글 페이지                                                                |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| 블로그 페이지 나누기                                                                   | 관련 글                                                                |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ![블로그 페이지 나누기](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![관련 글](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · 사이퍼펑크 자료                                                        |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · StarCraft: Brood War                                         |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
