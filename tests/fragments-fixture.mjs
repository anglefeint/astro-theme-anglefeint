import { mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { createRenderRoot, buildRenderSite } from './fixtures/render-site.mjs';

export const fragmentLocales = ['en', 'zh', 'zh-hant', 'ja', 'ko', 'es', 'pt-br', 'de', 'ru'];
export async function fragmentFixture() {
  const root = await createRenderRoot('.fragments-fixture-', seedFragments);
  async function build({ enabled = true, comments = true, extra = {}, site = {} } = {}) {
    const config = {
      site,
      theme: {
        fragments: { enabled, pageSize: 2, comments: { enabled: comments } },
        search: { enabled: false },
        socialImage: { enabled: false },
        // Article mappings and UI language deliberately differ; fragment comments ignore them.
        comments: {
          enabled: false,
          repo: 'fixture/comments',
          repoId: 'fixture-id',
          category: 'General',
          categoryId: 'fixture-category',
          mapping: 'number',
          number: '42',
          lang: 'ja',
        },
        ...extra,
      },
    };
    await buildRenderSite(root, config, { clean: true });
  }
  return {
    root,
    build,
    read: (file) => readFile(path.join(root, 'dist', file), 'utf8'),
    close: () => rm(root, { recursive: true, force: true }),
  };
}

async function seedFragments(root) {
  for (const locale of fragmentLocales) {
    for (const [id, date] of [
      ['First001', '2026-11-10'],
      ['Second02', '2026-11-11'],
      ['Third003', '2026-11-12'],
    ]) {
      const file = path.join(root, 'src/content/fragments', locale, `${id}.md`);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(
        file,
        `---\nid: ${id}\npubDate: ${date}T10:00:00Z\n---\n\n${locale} ${id} **body**.\n\n$E = mc^2$\n`
      );
    }
  }
}
