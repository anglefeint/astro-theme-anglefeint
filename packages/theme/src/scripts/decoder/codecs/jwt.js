import { fail } from '../common.js';
import { decodeBase64 } from './base64.js';
export function decodeJwt(input) {
  const parts = input.trim().split('.');
  if (
    parts.length !== 3 ||
    !parts.every((part, i) => (i === 2 && !part) || /^[\w-]+$/.test(part))
  ) {
    fail('invalid');
  }
  try {
    const header = JSON.parse(decodeBase64(parts[0]));
    const payload = JSON.parse(decodeBase64(parts[1]));

    if (!isObject(header) || !isObject(payload)) {
      fail('invalid');
    }
    const compact = JSON.stringify({ header, payload });

    return exceedsIndentationLimit(compact)
      ? compact
      : JSON.stringify({ header, payload }, null, 2);
  } catch {
    fail('invalid');
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function exceedsIndentationLimit(compact) {
  // Bound indentation expansion for deeply nested claims without walking the object again.
  let depth = 0,
    quoted = false,
    escaped = false;
  for (const char of compact) {
    if (quoted) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        quoted = false;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === '{' || char === '[') {
      depth++;
      if (depth > 16) {
        return true;
      }
    } else if (char === '}' || char === ']') {
      depth--;
    }
  }

  return false;
}
