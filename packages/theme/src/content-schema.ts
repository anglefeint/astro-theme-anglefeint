import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { expandTopics } from './project/dl-topics.mjs';
import { normalizeDataTerminal } from './project/dl-data.mjs';
import { THEME_CONFIG } from '@anglefeint/user-config';

const ABSOLUTE_URL_SCHEME_REGEX = /^[a-z][a-z\d+.-]*:/i;

function normalizeSourceLink(value: string): string {
  const trimmed = value.trim();
  return ABSOLUTE_URL_SCHEME_REGEX.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function isValidSourceLink(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

const sourceLinkSchema = z
  .string()
  .trim()
  .min(1)
  .transform(normalizeSourceLink)
  .refine(isValidSourceLink, {
    message: 'sourceLinks entries must be valid HTTP(S) URLs or bare domains.',
  });

function ogImageSchema(image: SchemaContext['image']) {
  return z
    .union([
      z
        .string()
        .trim()
        .regex(
          /^(?:\/(?!\/)|https:\/\/)/,
          'ogImage must be a local image, a /public-path, or an HTTPS URL.'
        ),
      image(),
    ])
    .optional();
}

const blog = defineCollection({
  // Load Markdown and MDX files in the `src/content/blog/` directory.
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  // Type-check frontmatter using a schema
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      subtitle: z.string().optional(),
      description: z.string(),
      // Transform string to Date object
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      heroImage: image().optional(),
      ogImage: ogImageSchema(image),
      context: z.string().optional(),
      readMinutes: z.number().int().positive().optional(),
      aiModel: z.string().optional(),
      aiMode: z.string().optional(),
      aiState: z.string().optional(),
      aiLatencyMs: z.number().int().nonnegative().optional(),
      aiConfidence: z.number().min(0).max(1).optional(),
      wordCount: z.number().int().nonnegative().optional(),
      tokenCount: z.number().int().nonnegative().optional(),
      author: z.string().optional(),
      tags: z.array(z.string()).optional(),
      toc: z.boolean().optional(),
      search: z.boolean().optional(),
      canonicalTopic: z.string().optional(),
      sourceLinks: z.array(sourceLinkSchema).optional(),
    }),
});

const fragmentFiles = glob({ base: './src/content/fragments', pattern: '**/*.md' });
const fragments = defineCollection({
  loader: {
    name: 'anglefeint-fragments',
    async load(context) {
      if (!THEME_CONFIG.theme.fragments?.enabled) {
        context.store.clear();
        return;
      }
      await fragmentFiles.load(context);
    },
  },
  schema: ({ image }) =>
    z.object({
      ogImage: ogImageSchema(image),
      id: z
        .string()
        .regex(/^[A-Za-z0-9]{8}$/, 'Fragment id must contain exactly 8 ASCII letters or digits.'),
      pubDate: z.coerce.date(),
      title: z.string().optional(),
    }),
});

const dataTerminal = normalizeDataTerminal(THEME_CONFIG.theme.dlData);
const embedded =
  dataTerminal.enabled && dataTerminal.topics
    ? expandTopics(dataTerminal.topics, dataTerminal.unlisted)
    : undefined;
function dataFiles(key: keyof typeof dataTerminal.content, pattern: string, name: string) {
  const base = dataTerminal.content[key];
  const files = glob({ base, pattern });
  return {
    name,
    async load(context: Parameters<typeof files.load>[0]) {
      if (!dataTerminal.enabled) {
        context.store.clear();
        return;
      }
      if (embedded) {
        context.store.clear();
        for (const entry of embedded[key]) {
          const id = 'recordId' in entry ? entry.recordId : entry.id;
          const data = await context.parseData({ id, data: entry });
          context.store.set({ id, data });
        }
        return;
      }
      await files.load(context);
    },
  };
}

// Curator-owned records: no remote fetching, copying or account dependency.
const dlData = defineCollection({
  loader: dataFiles('records', '**/*.md', 'anglefeint-data-records'),
  schema: z.object({
    recordId: z.string().regex(/^AF-\d{6}$/),
    title: z.string().min(1),
    shortTitle: z.string().min(1).optional(),
    titleDisplay: z.enum(['translated', 'original-first']).optional(),
    category: z.string().regex(/^[a-z][a-z0-9-]*$/),
    type: z
      .enum(['PAPER', 'BOOK', 'DOCUMENT', 'DATASET', 'WEBSITE', 'SOFTWARE', 'PROTOCOL', 'MEDIA'])
      .default('WEBSITE'),
    author: z.string().default(''),
    published: z
      .string()
      .regex(/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/)
      .optional(),
    indexed: z.iso.date().optional(),
    language: z.string().default('en'),
    source: z.string().default(''),
    sourceUrl: z.url({ protocol: /^https$/ }),
    downloadUrl: z
      .union([z.url({ protocol: /^https$/ }), z.string().regex(/^\/(?!\/)/)])
      .optional(),
    previewUrl: z.url({ protocol: /^https$/ }).optional(),
    previewFormat: z.enum(['html', 'pdf']).default('html'),
    readingNote: z.string().optional(),
    reader: z.enum(['pdf', 'scan', 'text']).optional(),
    scan: z
      .object({
        imageUrl: z.url({ protocol: /^https$/ }),
        fallbackImageUrl: z.url({ protocol: /^https$/ }).optional(),
        leaves: z.array(z.number().int().nonnegative()).min(1),
        startPage: z.number().int().positive().optional(),
      })
      .optional(),
    openMode: z.enum(['iframe', 'external']).default('iframe'),
    continuity: z
      .array(z.enum(['Film Canon', 'Game Canon', 'Real World']))
      .min(1)
      .optional(),
    summary: z.string().default(''),
    note: z.string().optional(),
    edition: z.string().optional(),
    verified: z.iso.date().optional(),
    verificationSources: z.array(z.url({ protocol: /^https$/ })).optional(),
    translations: z
      .record(
        z.string(),
        z.object({
          title: z.string().optional(),
          summary: z.string().optional(),
          note: z.string().optional(),
        })
      )
      .optional(),
    tags: z.array(z.string()).default([]),
    related: z.array(z.string().regex(/^AF-\d{6}$/)).default([]),
  }),
});

// Optional curator-owned atlas declarations use the same static content pipeline.
const dlAtlas = defineCollection({
  loader: dataFiles('atlas', '**/*.json', 'anglefeint-data-atlas'),
  schema: z.object({
    id: z.string().regex(/^[a-z][a-z0-9-]*$/),
    category: z.string().regex(/^[a-z][a-z0-9-]*$/),
    title: z.string().optional(),
    recordIds: z.array(z.string()).default([]),
    entityIds: z.array(z.string()).default([]),
    rootId: z.string().optional(),
    collection: z.string().optional(),
    kind: z.enum(['archive', 'universe']).optional(),
    subtitle: z.string().optional(),
    translations: z
      .record(
        z.string(),
        z.object({
          title: z.string().optional(),
          subtitle: z.string().optional(),
          stageTitles: z.record(z.string(), z.string()).optional(),
          sectionTitles: z.record(z.string(), z.string()).optional(),
          sectionDescriptions: z.record(z.string(), z.string()).optional(),
          viewTitles: z.record(z.string(), z.string()).optional(),
        })
      )
      .optional(),
    sections: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z][a-z0-9-]*$/),
          nodeId: z.string(),
          number: z.string(),
          title: z.string(),
          period: z.string().optional(),
          description: z.string().optional(),
          recordIds: z.array(z.string()).min(1),
        })
      )
      .optional(),
    views: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z][a-z0-9-]*$/),
          type: z.enum(['graph', 'timeline', 'tree']),
          title: z.string().optional(),
          layout: z.enum(['network', 'lineage']).optional(),
          stages: z
            .array(z.object({ title: z.string(), recordIds: z.array(z.string()) }))
            .optional(),
        })
      )
      .min(1),
  }),
});
const dlKnowledge = defineCollection({
  loader: dataFiles('knowledge', '**/*.json', 'anglefeint-data-knowledge'),
  schema: z.object({
    id: z.string(),
    entities: z.array(
      z.object({
        id: z.string(),
        kind: z.enum(['person', 'concept', 'organization']),
        label: z.string().min(1),
        translations: z.record(z.string(), z.object({ label: z.string() })).optional(),
        sourceUrl: z.url({ protocol: /^https$/ }).optional(),
      })
    ),
    relations: z.array(
      z.object({
        id: z.string(),
        from: z.string(),
        to: z.string(),
        type: z.enum([
          'influenced',
          'builds_on',
          'extends',
          'challenges',
          'implements',
          'authored_by',
          'belongs_to',
          'precedes',
          'related_to',
          'cites',
        ]),
        basis: z.enum(['source', 'curation']),
        evidence: z.array(z.url({ protocol: /^https$/ })).min(1),
        note: z.string().optional(),
      })
    ),
  }),
});
export const collections = { blog, fragments, dlData, dlAtlas, dlKnowledge };
