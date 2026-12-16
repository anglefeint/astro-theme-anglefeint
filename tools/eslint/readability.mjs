// The default config also runs through lint-staged with --fix.
export const requiredRules = {
  'no-unneeded-ternary': 'error',
  'no-lone-blocks': 'error',
};

// Keep migration warnings out of automatic fixes until existing code has been reviewed.
export const reviewRules = {
  curly: ['warn', 'all'],
  'no-nested-ternary': 'warn',
  'no-multi-assign': 'warn',
  'no-implicit-coercion': 'warn',
  'func-style': ['warn', 'declaration'],
};
