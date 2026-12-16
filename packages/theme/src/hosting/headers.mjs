// Match a Cloudflare-style path without treating literals as regular expressions.
// A host-specific override also reserves that path on a multi-domain deployment.
export function matcher(pattern) {
  const route = pattern.replace(/^https?:\/\/[^/]+/i, '');
  const source = route
    .split(/(\*|:[A-Za-z]\w*)/)
    .map((part) => {
      if (part === '*') {
        return '.*';
      }
      if (part.startsWith(':')) {
        return '[^/]+';
      }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('');
  const regex = new RegExp(`^${source}$`);
  return (url) => regex.test(url);
}

export function parseHeaders(text) {
  const rules = [];
  let rule;
  for (const line of text.split(/\r?\n/)) {
    const value = line.trim();
    if (/^(?:\/|https?:\/\/)/i.test(value)) {
      rule = { path: value, matches: matcher(value), fields: new Map() };
      rules.push(rule);
    } else if (rule && value && !value.startsWith('#')) {
      const field = value.match(/^([^\s:]+)\s*:\s*(.*)$/);
      const removal = value.match(/^!\s*([^\s:]+)$/);
      if (field) {
        rule.fields.set(field[1].toLowerCase(), field[2]);
      }
      if (removal) {
        rule.fields.set(removal[1].toLowerCase(), null);
      }
    }
  }
  return rules;
}
