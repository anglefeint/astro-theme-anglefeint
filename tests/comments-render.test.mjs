import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRenderRoot, buildRenderSite } from './fixtures/render-site.mjs';
import path from 'node:path';
import { parse } from 'parse5';

const locales = ['en', 'zh', 'zh-hant', 'ja', 'ko', 'es', 'pt-br', 'de', 'ru'];
const slugs = ['guides/setup', 'other/setup'];
const modes = [
  {
    shareAcrossLocales: true,
    mapping: 'specific',
    term: '',
    number: '',
    strict: '1',
    lang: '',
  },
  {},
  { mapping: 'specific', term: 'custom discussion', strict: '1', lang: 'ja' },
  { mapping: 'number', number: '42' },
];

test(
  'built article HTML shares full nested slugs across nine locales and retains ordinary mappings',
  { timeout: 240000 },
  async () => {
    const root = await createRenderRoot('.comments-fixture-', seedArticles);
    try {
      for (const mode of modes) {
        const comments = {
          enabled: true,
          repo: 'fixture/comments',
          repoId: 'fixture',
          category: 'General',
          categoryId: 'fixture',
          ...mode,
        };
        const theme = { comments, socialImage: { enabled: false }, search: { enabled: false } };
        await buildRenderSite(root, { theme }, { errorPrefix: 'Comments fixture build failed: ' });
        await assertMappings(root, mode);
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }
);

async function seedArticles(root) {
  for (const locale of locales) {
    for (const slug of slugs) {
      const file = path.join(root, 'src/content/blog', locale, `${slug}.md`);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(
        file,
        `---\ntitle: Test article\ndescription: Comments fixture\npubDate: 2026-01-01\n---\nArticle body.\n`
      );
    }
  }
}

async function assertMappings(root, mode) {
  for (const locale of locales) {
    for (const slug of slugs) {
      const attrs = giscus(
        await readFile(path.join(root, 'dist', locale, 'blog', slug, 'index.html'), 'utf8')
      );
      assert.equal(attrs['data-mapping'], mode.mapping ?? 'pathname');
      assert.equal(attrs['data-term'], mode.shareAcrossLocales ? slug : mode.term || undefined);
      assert.equal(attrs['data-number'], mode.number || undefined);
      assert.equal(attrs['data-strict'], mode.strict ?? '0');
      assert.equal(
        attrs['data-lang'],
        mode.lang === ''
          ? ({ zh: 'zh-CN', 'zh-hant': 'zh-TW', 'pt-br': 'pt' }[locale] ?? locale)
          : (mode.lang ?? 'en')
      );
    }
  }
}

function giscus(html) {
  let attributes;
  function visit(node) {
    if (
      node.tagName === 'script' &&
      node.attrs?.some(
        ({ name, value }) => name === 'src' && value === 'https://giscus.app/client.js'
      )
    ) {
      assert.equal(attributes, undefined, 'one Giscus script per article');
      attributes = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
    }
    for (const child of node.childNodes ?? []) {
      visit(child);
    }
  }
  visit(parse(html));
  assert.ok(attributes, 'article emits Giscus');
  return attributes;
}
