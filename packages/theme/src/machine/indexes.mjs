import { siteSupplement, appendSupplement } from './supplements.mjs';

export function buildIndexes({
  documents,
  title,
  description,
  siteURL,
  publicURL,
  aiReadableContent,
  locales,
}) {
  const groups = new Map();
  for (const document of documents) {
    if (!groups.has(document.language)) {
      groups.set(document.language, []);
    }
    groups.get(document.language).push(document);
  }
  const siteTitle = line(title || siteURL.hostname);
  const intro = `# ${siteTitle}\n\n${description ? `> ${line(description)}\n\n` : ''}`;
  const outputs = new Map();
  const globalSupplement = siteSupplement(aiReadableContent, {}, publicURL(''));
  const rootHeader = `${intro}Canonical website: ${publicURL('')}\n\n${globalSupplement.notes}`;
  let rootIndex = groups.size ? '## Languages\n\n' : 'No public content is currently exported.\n';
  for (const [locale, posts] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    rootIndex += `- [${label(locale)}](${publicURL(`${locale}/llms.txt`)}): ${posts.length} documents\n`;
    const supplement = siteSupplement(
      aiReadableContent,
      locales[locale]?.aiReadableContent,
      publicURL('')
    );
    let index = `${intro}Language: ${locale}\n\n${supplement.notes}`;
    for (const post of posts) {
      outputs.set(post.markdownFile, appendSupplement(post.markdown, supplement));
    }

    index += sections(posts);
    index += `## Optional\n\n- [Full text](${publicURL(`${locale}/llms-full.txt`)}): All exported content in this language\n`;
    outputs.set(`${locale}/llms.txt`, index + (supplement.links ? `\n${supplement.links}` : ''));
    outputs.set(
      `${locale}/llms-full.txt`,
      `${intro}Language: ${locale}\n\n${supplement.notes}${supplement.links}${posts.map((post) => `---\n\n${post.markdown}`).join('\n')}`
    );
  }
  const links = globalSupplement.links ? `\n${globalSupplement.links}` : '';
  outputs.set('llms.txt', rootHeader + rootIndex + links);
  return { groups, outputs, siteTitle };
}

function sections(posts) {
  let index = '';
  for (const [kind, heading] of [
    ['article', 'Articles'],
    ['fragments', 'Fragments'],
    ['about', 'About'],
  ]) {
    const section = posts.filter((post) => post.kind === kind);
    if (section.length) {
      index += `## ${heading}\n\n${section.map(postLink).join('\n')}\n\n`;
    }
  }

  return index;
}

function postLink(post) {
  const description = post.description ? `: ${line(post.description)}` : '';
  return `- [${label(post.title)}](${post.markdownURL})${description}`;
}

function line(text = '') {
  return text.replace(/[\r\n]+/g, ' ').trim();
}

function label(text) {
  return line(text).replace(/[\\[\]]/g, '\\$&');
}
