/** Resolve the ordered registry once, before loading any collections.
 * @param {import('./schema.ts').DataTerminalConfig} input
 * @returns {import('./schema.ts').DataTerminalConfig}
 */
export function normalizeDataTerminal({ enabled, defaultTopic, topics }) {
  if (typeof enabled !== 'boolean' || typeof defaultTopic !== 'string') {
    throw new Error('Invalid theme.dlData enabled/defaultTopic settings.');
  }
  if (!Array.isArray(topics)) {
    throw new Error('theme.dlData.topics must be an array.');
  }
  topics.forEach(validateTopic);
  return {
    enabled,
    topics,
    defaultTopic: defaultTopic || topics.find((t) => t.records.length)?.id || '',
  };
}

function validateTopic(topic) {
  if (!topic?.id || !topic.title?.trim() || !Array.isArray(topic.records)) {
    throw new Error('Each DL Data topic needs an id, title and records array.');
  }
}
