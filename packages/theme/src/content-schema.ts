import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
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
      ogImage: z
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
        .optional(),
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
  schema: z.object({
    id: z
      .string()
      .regex(/^[A-Za-z0-9]{8}$/, 'Fragment id must contain exactly 8 ASCII letters or digits.'),
    pubDate: z.coerce.date(),
    title: z.string().optional(),
  }),
});

// Curator-owned records: no remote fetching, copying or account dependency.
const dlData = defineCollection({
  loader: glob({ base: './src/content/dl-data', pattern: '**/*.md' }),
  schema: z.object({
    recordId: z.string().regex(/^AF-\d{6}$/),
    title: z.string().min(1),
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
    openMode: z.enum(['iframe', 'external']).default('iframe'),
    summary: z.string().default(''),
    note: z.string().optional(),
    translations: z
      .record(z.string(), z.object({ summary: z.string(), note: z.string().optional() }))
      .optional(),
    tags: z.array(z.string()).default([]),
    related: z.array(z.string().regex(/^AF-\d{6}$/)).default([]),
  }),
});

export const collections = { blog, fragments, dlData };
