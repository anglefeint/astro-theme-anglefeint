import { writeFile } from 'node:fs/promises';
import { extractPage, documentMarkdown } from './content.mjs';
import { readPages } from './files.mjs';

const ownedScript = /<script type="module" data-anglefeint-machine="webmcp">[\s\S]*?<\/script>/gi;
const ownedLinks = /<link\b(?=[^>]*\bdata-anglefeint-machine=)[^>]*>/gi;

export async function collectPages(dir, siteURL, publicURL) {
  const documents = [];
  const feeds = new Map();
  const pages = [];

  for await (const { file, filename, html } of readPages(dir)) {
    const clean = html.replace(ownedLinks, '').replace(ownedScript, '');
    const document = extractPage(clean, siteURL);
    pages.push({ filename, html, clean, file });
    if (!document) {
      continue;
    }
    const markdownFile =
      file.endsWith('/index.html') || file === 'index.html'
        ? file.replace(/index\.html$/, 'index.md')
        : `${file}.md`;
    const output = {
      ...document,
      markdownFile,
      markdownURL: publicURL(markdownFile),
      htmlFile: file,
      htmlFiles: [file],
    };
    if (document.kind === 'fragments') {
      if (!feeds.has(document.feedURL)) {
        feeds.set(document.feedURL, []);
      }
      feeds.get(document.feedURL).push(output);
    } else {
      documents.push(output);
    }
  }

  appendFeeds(feeds, documents);
  documents.sort((a, b) => compareText(a.url, b.url));
  return { documents, pages };
}

export async function updateDiscovery(pages, documents, publicURL, agentHead) {
  const articleMap = new Map(
    documents.flatMap((document) => document.htmlFiles.map((file) => [file, document]))
  );
  for (const page of pages) {
    const article = articleMap.get(page.file);
    const links = article
      ? `<link data-anglefeint-machine="markdown" rel="alternate" type="text/markdown" href="${escapeAttribute(article.markdownURL)}"><link data-anglefeint-machine="index" rel="describedby" href="${escapeAttribute(publicURL(`${article.language}/llms.txt`))}">`
      : '';
    const html = page.clean.replace(/<\/head\s*>/i, `${links}${agentHead(page)}</head>`);
    if (html !== page.html) {
      await writeFile(page.filename, html, 'utf8');
    }
  }
}

function appendFeeds(feeds, documents) {
  for (const parts of feeds.values()) {
    // A public root is required: pagination cannot bypass a noindex/missing root.
    const root = parts.find((part) => part.url === part.feedURL);
    if (!root) {
      continue;
    }
    const entries = parts.flatMap((part) => part.entries);
    if (new Set(entries.map((entry) => entry.id)).size !== entries.length) {
      throw new Error('Duplicate public Fragment export ID');
    }
    entries.sort(
      (a, b) => Date.parse(b.published) - Date.parse(a.published) || compareText(a.id, b.id)
    );
    const { title, description, url, language, author } = root;
    documents.push({
      ...root,
      entries,
      htmlFiles: parts.map((part) => part.htmlFile),
      markdown: documentMarkdown(
        { title, description, url, language, author },
        entries.map((entry) => entry.markdown).join('\n\n')
      ),
    });
  }
}

function compareText(a, b) {
  if (a === b) {
    return 0;
  }
  return a < b ? -1 : 1;
}

function escapeAttribute(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}
