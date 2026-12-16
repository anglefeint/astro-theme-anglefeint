import { writeExportHeaders } from '../hosting/index.mjs';
import { prepareAgents } from './agents.mjs';
import { readManifest, writeExports, removeObsolete, saveManifest } from './files.mjs';
import { collectPages, updateDiscovery } from './pages.mjs';
import { buildIndexes } from './indexes.mjs';
export async function generateMachineReadable({
  dir,
  site,
  base = '/',
  title,
  description = '',
  manifestPath,
  hosting,
  aiReadableContent = {},
  locales = {},
  agents,
}) {
  if (!site) {
    throw new Error('Machine-readable exports require the existing Astro site URL.');
  }
  const siteURL = new URL(site);
  if (!['http:', 'https:'].includes(siteURL.protocol)) {
    throw new Error('Astro site must use HTTP or HTTPS.');
  }
  const prefix = `/${base.split('/').filter(Boolean).join('/')}`.replace(/\/$/, '');

  function publicURL(relative) {
    return new URL(`${prefix}/${relative}`, siteURL).href;
  }
  const previous = await readManifest(dir, manifestPath);
  const { pages, documents } = await collectPages(dir, siteURL, publicURL);
  const { groups, outputs, siteTitle } = buildIndexes({
    documents,
    title,
    description,
    siteURL,
    publicURL,
    aiReadableContent,
    locales,
  });
  const agentHead = await prepareAgents({
    options: agents,
    pages,
    groups,
    outputs,
    publicURL,
    title: siteTitle,
  });

  // Check every destination before writing. Publish ownership only after discovery is complete.
  await writeExports(dir, outputs, previous);
  await writeExportHeaders(dir, outputs.keys(), prefix, {
    ...hosting,
    locales: agents?.locales,
    pages: pages.map((page) => page.file),
  });

  await removeObsolete(dir, previous, outputs);
  await updateDiscovery(pages, documents, publicURL, agentHead);
  await saveManifest(dir, manifestPath, outputs);
  return {
    articles: documents.filter((document) => document.kind === 'article').length,
    fragments: documents
      .filter((document) => document.kind === 'fragments')
      .reduce((sum, document) => sum + document.entries.length, 0),
    about: documents.filter((document) => document.kind === 'about').length,
    locales: groups.size,
    files: outputs.size,
  };
}
