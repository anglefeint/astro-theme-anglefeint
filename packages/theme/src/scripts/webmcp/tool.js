export const query = {
  type: 'string',
  minLength: 1,
  maxLength: 160,
  description: 'Words to match.',
};
export const pagination = {
  offset: {
    type: 'integer',
    minimum: 0,
    maximum: 1000000,
    description:
      'Number of matching results to skip. Defaults to 0. For the next page, add the returned item count to offset.',
  },
  limit: {
    type: 'integer',
    minimum: 1,
    maximum: 20,
    description: 'Maximum results per page, from 1 to 20. Defaults to 10.',
  },
};
export function page(items, { offset = 0, limit = 10 }) {
  return { total: items.length, offset, items: items.slice(offset, offset + limit) };
}

// Validate at the execution boundary as well as describing arguments to the browser.
export function tool({ name, description, properties, required, run, readOnly = true }) {
  return {
    name,
    description,
    inputSchema: { type: 'object', properties, required, additionalProperties: false },
    annotations: { readOnlyHint: readOnly, untrustedContentHint: true },
    async execute(args = {}) {
      if (
        !args ||
        typeof args !== 'object' ||
        Array.isArray(args) ||
        required.some((key) => !Object.hasOwn(args, key))
      ) {
        throw new TypeError('Missing tool arguments');
      }
      for (const [key, value] of Object.entries(args)) {
        if (!Object.hasOwn(properties, key)) {
          throw new TypeError('Unknown argument');
        }
        const rule = properties[key];
        if (
          rule.type === 'string'
            ? typeof value !== 'string' || !value.trim() || value.length > rule.maxLength
            : !Number.isSafeInteger(value) || value < rule.minimum || value > rule.maximum
        ) {
          throw new TypeError('Invalid ' + key);
        }
      }
      return JSON.stringify(await run(args));
    },
  };
}
