import test from 'node:test';
import assert from 'node:assert/strict';
import { buildArticlePaths } from '../packages/theme/src/utils/article-paths.ts';

const options = {
  locales: ['en', 'zh-hant', 'ja'],
  slugOf: (id) => id.split('/').slice(1).join('/'),
  menuPath: (locale, path) => `/${locale}${path}`,
  seoPath: (locale, path) => `/${locale}${path}`,
};
function post(id, day = 1) {
  return {
    id,
    data: { pubDate: new Date(`2026-11-${String(day).padStart(2, '0')}`) },
  };
}

test('article paths exclude disabled locales and keep translations distinct from menu fallbacks', () => {
  const posts = [
    post('zh-hant/older'),
    post('en/older'),
    post('en/newest', 4),
    post('zh-hant/newest', 4),
    post('en/tie-a', 3),
    post('en/tie-b', 3),
    post('en/fifth', 2),
    post('off/newest', 5),
  ];
  const order = posts.map((p) => p.id);
  const actual = buildArticlePaths(posts, options);
  assert.ok(actual.every(({ params }) => options.locales.includes(params.lang)));
  assert.deepEqual(
    posts.map((p) => p.id),
    order,
    'sorting must not mutate the content array'
  );
  const { props } = actual.find((p) => p.props.post.id === 'en/newest');
  assert.deepEqual(
    props.related.map((p) => p.id),
    ['en/tie-a', 'en/tie-b', 'en/fifth']
  );
  assert.deepEqual(props.localeHrefs, {
    en: '/en/blog/newest/',
    'zh-hant': '/zh-hant/blog/newest/',
    ja: '/ja/blog/',
  });
  assert.deepEqual(props.seoLocaleHrefs, {
    en: '/en/blog/newest/',
    'zh-hant': '/zh-hant/blog/newest/',
  });
  assert.deepEqual(buildArticlePaths([], options), []);
});

test('nested Unicode slugs, missing default translations and content edits keep truthful alternates', () => {
  const posts = [post('zh-hant/guides/你好'), post('ja/guides/你好')];
  const first = buildArticlePaths(posts, options)[0];
  assert.equal(first.params.slug, 'guides/你好');
  assert.equal(first.props.localeHrefs.en, '/en/blog/');
  assert.equal(first.props.seoLocaleHrefs.en, undefined);
  assert.equal(first.props.seoLocaleHrefs.ja, '/ja/blog/guides/你好/');
  const edited = buildArticlePaths([posts[0]], options)[0];
  assert.equal(edited.props.localeHrefs.ja, '/ja/blog/');
  assert.equal(
    edited.props.seoLocaleHrefs.ja,
    undefined,
    'a new build must not reuse stale translations'
  );
  assert.deepEqual(edited.props.related, []);
});

test('menu and SEO paths retain their distinct caller policies', () => {
  const [{ props }] = buildArticlePaths([post('en/note')], {
    ...options,
    menuPath: (locale, path) => `menu:${locale}:${path}`,
    seoPath: (locale, path) => `seo:${locale}:${path}`,
  });
  assert.equal(props.localeHrefs.en, 'menu:en:/blog/note/');
  assert.equal(props.localeHrefs['zh-hant'], 'menu:zh-hant:/blog/');
  assert.deepEqual(props.seoLocaleHrefs, { en: 'seo:en:/blog/note/' });
});
