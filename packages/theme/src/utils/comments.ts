import type { ThemeConfig } from '../project/schema';

/** Shared input contract for the existing article embed and deferred dialogs. */
export type GiscusComments = ThemeConfig['theme']['comments'];

export function giscusConfig(comments: GiscusComments, locale: string, deferred = false) {
  if (deferred) {
    for (const field of ['repo', 'repoId', 'category', 'categoryId'] as const) {
      if (!comments[field].trim())
        throw new Error(
          `Fragments comments require theme.comments.${field}. Configure Giscus or disable theme.fragments.comments.enabled.`
        );
    }
  }
  const mapping = deferred ? 'specific' : comments.mapping;
  const language =
    ({ zh: 'zh-CN', 'zh-hant': 'zh-TW', 'pt-br': 'pt' } as Record<string, string>)[locale] ??
    locale;
  return {
    repo: comments.repo,
    repoId: comments.repoId,
    category: comments.category,
    categoryId: comments.categoryId,
    mapping,
    term: mapping === 'specific' ? (deferred ? '' : comments.term.trim()) : undefined,
    number: mapping === 'number' ? comments.number.trim() : undefined,
    strict: deferred ? '1' : comments.strict,
    reactionsEnabled: comments.reactionsEnabled,
    emitMetadata: deferred ? '1' : comments.emitMetadata,
    inputPosition: comments.inputPosition,
    theme: comments.theme,
    lang: (!deferred && comments.lang) || language,
    loading: deferred ? 'eager' : comments.loading,
    crossorigin: comments.crossorigin,
  };
}

export function validateComments(config: ThemeConfig['theme']['comments']) {
  if (!config.enabled) return;
  if (config.shareAcrossLocales) {
    if (
      config.mapping !== 'specific' ||
      config.term.trim() ||
      config.number.trim() ||
      config.strict !== '1'
    ) {
      throw new Error(
        '[theme.comments] shareAcrossLocales requires mapping="specific", term="", number="", strict="1". Disable shareAcrossLocales to retain a custom mapping.'
      );
    }
    return;
  }
  if (config.mapping === 'specific' && !config.term.trim()) {
    throw new Error(
      '[theme.comments] mapping="specific" requires a non-empty theme.comments.term.'
    );
  }
  const number = config.number.trim();
  if (
    config.mapping === 'number' &&
    (!/^[1-9]\d*$/.test(number) || !Number.isSafeInteger(Number(number)))
  ) {
    throw new Error(
      '[theme.comments] mapping="number" requires theme.comments.number to be a positive integer string (e.g. "1").'
    );
  }
}

/** Resolve article-local parameters without changing the shared configuration. */
export function articleComments(comments: GiscusComments, slug?: string): GiscusComments {
  if (!comments.enabled || !comments.shareAcrossLocales) return comments;
  if (
    !slug?.trim() ||
    slug !== slug.trim() ||
    slug.split('/').some((segment) => !segment || segment === '.' || segment === '..')
  ) {
    throw new Error(
      '[theme.comments] shareAcrossLocales requires a non-empty articleSlug without a locale prefix. Pass the complete article slug, including any directories, to BlogPost.'
    );
  }
  return { ...comments, mapping: 'specific', term: slug, strict: '1' };
}
