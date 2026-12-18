import { clamp, int } from './number';
import { selectVisualVariant, stableVariant } from './random/index.js';

import type { ThemeConfig } from '../project/schema';
type PaginationStyleConfig = ThemeConfig['theme']['pagination']['style'];

interface ResolvePaginationVariantOptions {
  currentPage: number;
  totalPages: number;
  locale: string;
  pathname: string;
  config: PaginationStyleConfig;
}

export function resolvePaginationVariant(options: ResolvePaginationVariantOptions): {
  className: string;
  variant: number;
} {
  const variants = clamp(int(options.config.variants), 1, 12);
  if (!options.config.enabled) {
    return { className: 'cyber-pg-v1', variant: 1 };
  }

  const mode = options.config.mode;
  let variant = 1;

  if (mode === 'fixed') {
    variant = selectVisualVariant({
      count: variants,
      mode,
      fixed: int(options.config.fixedVariant),
    });
  } else if (mode === 'sequential') {
    variant = selectVisualVariant({
      count: variants,
      mode,
      index: Math.max(1, int(options.currentPage)) - 1,
    });
  } else {
    const seedKey = `${options.locale}:${options.pathname}:${options.currentPage}:${options.totalPages}`;
    variant = stableVariant(seedKey, variants);
  }

  return {
    className: `cyber-pg-v${variant}`,
    variant,
  };
}

interface ResolvePaginationItemVariantOptions {
  seed: string;
  index: number;
  config: PaginationStyleConfig;
}

export function resolvePaginationItemVariant(options: ResolvePaginationItemVariantOptions): {
  className: string;
  variant: number;
} {
  const variants = clamp(int(options.config.variants), 1, 12);
  if (!options.config.enabled) {
    return { className: 'pg-var-1', variant: 1 };
  }

  const mode = options.config.mode;
  let variant = 1;
  if (mode === 'fixed') {
    variant = selectVisualVariant({
      count: variants,
      mode,
      fixed: int(options.config.fixedVariant),
    });
  } else if (mode === 'sequential') {
    variant = selectVisualVariant({ count: variants, mode, index: int(options.index) });
  } else {
    variant = stableVariant(options.seed, variants);
  }

  return { className: `pg-var-${variant}`, variant };
}
