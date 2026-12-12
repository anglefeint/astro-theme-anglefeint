/** Site-level settings only; archive content and view rendering have separate owners.
 * @param {Partial<Omit<import('./schema.ts').DataTerminalConfig, 'content'>> & {content?: Partial<import('./schema.ts').DataTerminalConfig['content']>}} input
 * @returns {import('./schema.ts').DataTerminalConfig}
 */
export function normalizeDataTerminal(input = {}) {
  const config = {
    enabled: true,
    defaultTopic: '',
    ...input,
    content: {
      records: './src/content/dl-data',
      atlas: './src/content/dl-atlas',
      knowledge: './src/content/dl-knowledge',
      ...input.content,
    },
    menu: input.menu ?? [],
  };
  if (typeof config.enabled !== 'boolean' || typeof config.defaultTopic !== 'string')
    throw new Error('Invalid theme.dlData enabled/defaultTopic settings.');
  for (const [name, path] of Object.entries(config.content)) {
    if (
      typeof path !== 'string' ||
      !path.trim() ||
      path.startsWith('/') ||
      path.includes('\\') ||
      path.split('/').some((segment) => segment === '..') ||
      /[:*?#[\]{}]/.test(path)
    )
      throw new Error(`theme.dlData.content.${name} must be a project-relative directory.`);
  }
  if (!Array.isArray(config.menu)) throw new Error('theme.dlData.menu must be an array.');
  return config;
}
