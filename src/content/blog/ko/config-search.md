---
tags: ['anglefeint', 'config']
title: '설정 사전: 검색과 콘텐츠 발견'
subtitle: '검색 입구, 글 수록, 언어 인덱스와 다른 콘텐츠 입구입니다.'
description: '실제 코드로 사이트 검색 설정, 문구, 개별 글 수록 규칙을 설명하며 검색, 최신 글, 관련 글, 태그, RSS, 기계 읽기 출력을 구분합니다.'
pubDate: '2026-11-13'
updatedDate: '2026-11-14'
heroImage: '../../../assets/blog/default-covers/cyber-02.webp'
---

먼저 [첫 글 쓰기](/ko/blog/starter-guide-2-languages-and-routing/)를 읽고 로컬 미리보기·배포는 [배포 가이드](/ko/blog/starter-guide-deployment/)를 참고하세요. 설정 위치·설치는 [첫 가이드](/ko/blog/starter-guide-1-configure-your-site/), 다른 모듈은 [설정 사전 시작 페이지](/ko/blog/config-reference/)에 있습니다.

헤더와 DL Data 터미널은 글, 개별 Fragments, 공개 목록에 있는 DL Data 자료를 언어별 Pagefind 색인 하나로 검색합니다.

<a id="enabled"></a>

## theme.search.enabled: 사이트 전체 검색 스위치

- **타입 / 기본값:** boolean / true.
- **상태와 역할:** 적용됩니다. 공용 헤더에 검색 입구를 표시하고 참여 글에 인덱스 표식을 출력하며 빌드 후 정적 Pagefind 자원을 만듭니다.
- **제한:** false는 표준 헤더 입구와 이번 빌드 인덱스 생성을 함께 끕니다. 개별 search: true로 전역 꺼짐을 우회할 수 없습니다. 글 삭제, 검색 엔진 수록 차단, 이전 호스팅 인덱스 삭제를 뜻하지 않습니다.
- **예시:** theme: { search: { enabled: false } }.

<a id="sources"></a>

### 검색 대상

헤더, 터미널 및 WebMCP의 `search_site`는 이 색인을 공유합니다. `theme.search.enabled`를 끄면 세 곳의 검색이 모두 꺼집니다. 개인 파일은 로컬에만 저장됩니다.

`theme.search.sources` — 세 항목은 기본으로 켜져 있고 개별적으로 끌 수 있습니다.

```js
export const theme = {
  search: { enabled: true, sources: { articles: true, fragments: true, dlData: true } },
};
```

<a id="article-search"></a>

## 개별 글 search: site.config 필드가 아닙니다

| 위치                                                          | 타입 / 기본값                                                    | 상태·역할·제한                                                                                                                                           | 예시          |
| ------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `src/content/blog/<locale>/some-post.md`의 frontmatter.search | boolean, 생략 가능 / schema에는 미설정이며 글 레이아웃 기본 true | 조건부 적용: 전역 검색이 켜졌을 때 글 인덱스 루트 표식을 출력할지 정합니다. false여도 목록, 관련 글, RSS, 기계 읽기 출력, 공개 주소에는 영향이 없습니다. | search: false |

해당 글만 사이트 검색에서 빼려면 기존 frontmatter에 추가하세요.

```yaml
search: false
```

theme.search: false나 site.config 최상위 search: false로 쓰지 마세요. frontmatter.search는 비공개 스위치도 아닙니다. 현재 draft·미래 게시일 필터는 없으므로 미공개 콘텐츠는 컬렉션 밖에 두세요. 전체 필드는 [글 사전](/ko/blog/config-article/#frontmatter)에 있습니다.

### 어떤 콘텐츠가 인덱스에 들어가나요?

표준 글 레이아웃은 전역·개별 스위치가 모두 허용하면 data-anglefeint-search 루트 표식을 출력합니다. 현재 명시된 본문 영역은 제목, 보이는 부제, 본문입니다. 부제와 같은 context는 부제 위치에서 한 번만 처리하며 모든 context의 별도 필드 인덱스는 아닙니다.

내비게이션, 플레이어, 푸터, 댓글, 관련 글은 본문에 함께 넣지 않습니다. frontmatter.description은 이 UI가 직접 쓰는 결과 요약이 아니며 태그도 설정 가능한 검색 필터가 아닙니다. 결과는 Pagefind의 제목 메타데이터와 본문 요약을 사용합니다. 이미지 픽셀·영상·오디오 속 글자를 OCR·전사하지 않습니다.

본문, URL, 슬러그 또는 ID로 검색하세요. `search start-here` → `vi start-here.md` / `open start-here.md`.

<a id="messages"></a>

## messages.search: 열 검색 문구

전체 접두사는 `i18n.locales.<locale>.messages.search.`입니다. 모두 생략 가능한 string이며 현재 언어 내장 문구와 대체 연결을 사용합니다. 표에는 중국어 간체 / 영어 기본값을 나열하고 필드 예시 값은 한국어로 제공합니다. 모두 조건부 적용이며 검색 입구와 해당 UI·상태가 있을 때 사용합니다.

| 필드          | 중국어 간체 / 영어 기본값                                                               | 역할·제한·자리표시자                                                                                 | 한국어 예시 값                                       |
| ------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `label`       | 搜索 / Search                                                                           | 검색 버튼의 접근 가능한 이름, 안내, 팝업 제목입니다. 검색 키워드가 아닙니다.                         | `"글 검색"`                                          |
| `close`       | 关闭搜索 / Close search                                                                 | 닫기 버튼 이름과 안내입니다. 보이는 esc 안내와 아이콘은 구현이 고정합니다.                           | `"검색 닫기"`                                        |
| `placeholder` | 搜索全站… / Search this site…                                                           | 입력창 자리표시자와 접근성 라벨이며 키워드를 미리 채우지 않습니다.                                   | `"검색할 단어 입력"`                                 |
| `hint`        | 在当前语言中搜索正文、网址或编号。 / Search by text, URL or ID in the current language. | 운영 환경에서 키워드를 입력하지 않았을 때 안내입니다.                                                | `"현재 언어의 글을 검색합니다."`                     |
| `loading`     | 正在搜索… / Searching…                                                                  | 검색·준비 중 안내이며 지연·자원 로드 전략은 바꾸지 않습니다.                                         | `"검색 중…"`                                         |
| `empty`       | 没有找到匹配的内容。 / No matches.                                                      | 결과 없음 안내이며 현재 언어에 인덱스가 없을 때도 나올 수 있습니다.                                  | `"일치하는 글이 없습니다."`                          |
| `error`       | 搜索加载失败，请重试。 / Search could not load. Please try again.                       | 인덱스 manifest, 검색 모듈, 결과 상세 로드 실패 안내이며 빌드 오류 생성에 사용하지 않습니다.         | `"현재 검색을 이용할 수 없습니다. 다시 시도하세요."` |
| `retry`       | 重试 / Retry                                                                            | 실패 시 재시도 버튼입니다. 기존 검색 엔진을 다시 로드하며 브라우저에서 인덱스를 재생성하지 않습니다. | `"다시 불러오기"`                                    |
| `more`        | 加载更多 / Load more                                                                    | 미표시 결과의 추가 로드 버튼이며 배치 개수를 바꾸지 않습니다.                                        | `"결과 더 보기"`                                     |
| `results`     | 找到 {count} 条结果 / {count} results                                                   | 결과 개수 안내입니다. 리터럴 {count} 첫 등장만 바꾸며 현재 표시 카드 수가 아닙니다.                  | `"총 {count}개의 글을 찾았습니다"`                   |

문구는 텍스트로 출력하며 설정 HTML을 실행하지 않습니다. 빈 문자열은 문구를 덮어쓰지만 버튼을 숨기지 않으며 접근 가능한 이름을 불명확하게 만들 수 있습니다. results의 {count}를 사용자 문장에 자동 추가하지 않으므로 숫자가 필요하면 한 번 유지하세요.

### 병합 가능한 설정 예시

src/site.config.ts의 기존 defineThemeConfig({...})에 합치고 import, export, 다른 개인 설정을 유지하며 theme·i18n을 중복 생성하지 마세요.

```ts
theme: { search: { enabled: true } },
i18n: {
  locales: {
    ko: {
      messages: {
        search: {
          label: '글 검색',
          placeholder: '검색할 단어 입력',
          results: '총 {count}개의 글을 찾았습니다',
          empty: '일치하는 글이 없습니다.',
        },
      },
    },
  },
},
```

<a id="language-and-loading"></a>

## 언어, 자원 로드, 결과 표시

- 빌드는 언어 목록 anglefeint.json과 Pagefind 모듈이 있는 pagefind/를 출력합니다. 검색어를 입력해야 색인을 불러옵니다.
- 자원 경로는 Astro BASE_URL을 자동 포함합니다. HTML만 배포하거나 pagefind/를 빠뜨리거나 경로를 HTML로 잘못 재작성하면 실패할 수 있습니다. 독립적인 site.config 인덱스 경로 설정은 없습니다.
- 클라이언트는 문서 html lang을 인덱스 목록과 대소문자 구분 없이 비교합니다. 현재 언어에 인덱스가 없으면 빈 결과이며 영어로 전환하지 않습니다. 페이지의 유효 언어값을 쓰고 문구의 대체 언어로 글을 찾지 않습니다.
- 입력 후 약 200밀리초에 검색합니다. 중국어 IME 조합이 끝난 뒤 예약하며 폼 제출은 즉시 실행할 수 있습니다. 빈 키워드는 전문 검색하지 않습니다. 지연은 설정 필드도 원격 AI 요청도 아닙니다.
- 배치당 상세 결과 최대 8개를 가져오고 “더 보기”로 이어갑니다. pageSize 설정은 없습니다. 개수 안내는 전체 결과 수이며 현재 배치 수가 아닙니다. 링크는 같은 출처만 유지하고 요약은 텍스트와 키워드 mark 강조만 허용하며 글의 임의 HTML을 렌더링하지 않습니다.
- 결과 순서는 Pagefind가 반환합니다. 테마 정렬·추천 알고리즘 매개변수는 없습니다. 일반 번역 대체는 다른 언어 글을 결과에 넣지 않습니다.

언어 메타데이터, 활성화·비활성화, 대체값은 [언어 사전](/ko/blog/config-languages/#meta)을 참고하세요. search 문구는 UI만 바꾸며 언어 글을 만들거나 인덱스 언어를 바꾸지 않습니다.

<a id="preview"></a>

## 로컬 검색 미리보기

개발 서버는 마지막 빌드의 색인을 사용합니다. 내용을 변경한 후 `npm run build`를 실행하세요.

콘텐츠를 준비하고 로컬에서 실행하세요.

```bash
npm run build
npm run preview
```

preview는 빌드 결과를 사용합니다. 글, 언어 메타데이터, 개별 참여 스위치, 사이트 경로를 바꾸고 새 인덱스를 보려면 재빌드해야 합니다. 정식 사이트에는 페이지와 pagefind 자원을 함께 배포하세요. dev에서 문구를 바꿔도 온라인 인덱스가 갱신된 것은 아닙니다.

색인할 글이 없어도 식별 가능한 빈 언어 목록을 만들며 UI는 빈 결과를 표시할 수 있습니다. 빌드 인덱스 실패는 오류를 내고 거짓 성공 인덱스를 조용히 게시하지 않습니다. 재시도는 기존 자원 읽기만 다시 하며 방문자 브라우저에서 빌드를 고치거나 없는 글을 만들 수 없습니다.

<a id="discovery"></a>

## 다른 콘텐츠 입구가 쓰는 설정

기존 모듈 필드·기본값을 사용하며 주 설명도 원래 사전에 있습니다. 새로운 검색 설정을 만들지 않습니다.

| 설정 경로 또는 위치                               | 타입 / 기본값                                            | 역할·제한·예시                                                                                                      | 상세 설명                                                  |
| ------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| theme.homeLatestCount                             | number / 3                                               | 홈 최신 글 수입니다. 예: theme: { homeLatestCount: 5 }. 검색 배치나 하단 관련 글 수는 바꾸지 않습니다.              | [홈 개수](/ko/blog/config-home/#latest-count)              |
| theme.blogPageSize                                | number / 10                                              | Blog List·태그 목록 페이지당 수입니다. 예: theme: { blogPageSize: 8 }. 검색 결과 수가 아닙니다.                     | [목록 페이지 나누기](/ko/blog/config-blog-list/#page-size) |
| theme.tags.enabled                                | boolean / true                                           | 태그 입구·표준 페이지입니다. 예: theme: { tags: { enabled: false } }. 글 tags를 지우거나 전문 검색을 끄지 않습니다. | [태그 스위치](/ko/blog/config-blog-list/#tags-enabled)     |
| 글 frontmatter.tags                               | string[], 생략 가능 / 미설정                             | 태그 보관함·표시입니다. 예시 값 ['Astro', '에세이']. 현재 관련 글의 관련도 계산이나 검색 허용 목록이 아닙니다.      | [글 필드](/ko/blog/config-article/#frontmatter)            |
| `i18n.locales.<locale>.messages.blog.related`     | string / 현재 언어 내장값, 아래 중국어 간체·영어 표 참조 | 하단 관련 글 제목 문구만 바꿉니다. 예시 값 '계속 읽기'.                                                             | [글 문구](/ko/blog/config-article/#article-messages)       |
| `i18n.locales.<locale>.messages.blog.relatedAria` | string / 현재 언어 내장값, 아래 중국어 간체·영어 표 참조 | 관련 글 영역 접근 가능한 이름입니다. 예시 값 '다른 글'.                                                             | [글 문구](/ko/blog/config-article/#article-messages)       |

관련 글은 현재 언어에서 자신을 뺀 최신 세 글입니다. 공통 태그, canonicalTopic, 유사도는 쓰지 않습니다. relatedCount, 관련 글 스위치, 수동 추천 목록의 site.config 필드는 없습니다. 다른 글이 없으면 숨깁니다. search: false인 글도 추천될 수 있습니다.

| 문구                      | 중국어 간체 / 영어 기본값 |
| ------------------------- | ------------------------- |
| messages.blog.related     | 相关文章 / Related        |
| messages.blog.relatedAria | 相关文章 / Related posts  |

<a id="public-outputs"></a>

## RSS, SEO, 기계 읽기 출력은 사이트 검색과 다릅니다

| 입구                       | 현재 동작과 설정 관계                                                                                                                                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/<locale>/rss.xml`        | 활성 언어별 글 요약 구독입니다. 제목은 사이트 이름, 설명은 해당 messages.blog.archiveDescription입니다. 항목은 title, description, pubDate, 공개 경로에서 오며 search: false로 제외하지 않습니다. 전문 RSS는 아니며 theme.search 안에 RSS 스위치는 없습니다. |
| 페이지 메타 정보·검색 엔진 | 사이트 검색 인덱스와 별개입니다. search: false는 noindex 추가·sitemap 끄기를 하지 않으므로 인터넷 검색 엔진 수집 제어에 쓰면 안 됩니다.                                                                                                                      |
| 공개 기계 읽기 텍스트      | 글, About, Fragments는 자체 내보내기가 있으며 Pagefind 수록에 의존하지 않습니다. 언어별 공개 보충은 [언어 사전](/ko/blog/config-languages/#ai-context)을 참고하세요. search: false는 비공개 필터가 아닙니다.                                                 |

사이트 이름, 도메인, 구독 설명은 실제 값을 쓰세요. 공개 주소·배포는 [배포 가이드](/ko/blog/starter-guide-deployment/), RSS의 archiveDescription은 [목록 문구](/ko/blog/config-blog-list/#archive-messages)에 있습니다. “사이트 검색 결과 없음”을 “공개하지 않음”으로 해석하지 마세요.

현재 전역·개별 search와 열 검색 문구 모두 소비 위치가 있으며 입력해야 할 이전 검색 호환 필드는 없습니다. 미소비 글 필드 canonicalTopic 등을 검색 근처에 두어도 인덱스 분류가 되지 않습니다. [글 사전](/ko/blog/config-article/#legacy-frontmatter)을 참고하세요.

[설정 사전 시작 페이지](/ko/blog/config-reference/)에서 다른 모듈을 조회하세요.
