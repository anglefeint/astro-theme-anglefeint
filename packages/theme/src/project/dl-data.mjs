/** Site-level settings only; DL Data content and view rendering have separate owners.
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
  if (typeof config.enabled !== 'boolean' || typeof config.defaultTopic !== 'string') {
    throw new Error('Invalid theme.dlData enabled/defaultTopic settings.');
  }

  validateContent(config.content);

  if (!Array.isArray(config.menu)) {
    throw new Error('theme.dlData.menu must be an array.');
  }

  if (config.topics !== undefined) {
    applyTopics(config);
  }

  return config;
}

function validateContent(content) {
  for (const [name, path] of Object.entries(content)) {
    if (
      typeof path !== 'string' ||
      !path.trim() ||
      path.startsWith('/') ||
      path.includes('\\') ||
      path.split('/').some((segment) => segment === '..') ||
      /[:*?#[\]{}]/.test(path)
    ) {
      throw new Error(`theme.dlData.content.${name} must be a project-relative directory.`);
    }
  }
}

function applyTopics(config) {
  if (!Array.isArray(config.topics)) {
    throw new Error('theme.dlData.topics must be an array.');
  }
  for (const topic of config.topics) {
    if (!topic?.id || !topic.title?.trim() || !Array.isArray(topic.records)) {
      throw new Error('Each DL Data topic needs an id, title and records array.');
    }
  }
  config.menu = config.topics
    .filter((topic) => topic.records.length)
    .map(({ id, children }) => ({
      id,
      topicId: id,
      children,
    }));
  if (!config.defaultTopic) {
    config.defaultTopic = config.menu[0]?.id ?? '';
  }
}
