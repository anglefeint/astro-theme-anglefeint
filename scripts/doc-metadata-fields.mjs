const ARRAY_FIELDS = ['doc_scope', 'update_triggers', 'audience', 'depends_on', 'sync_targets'];

export function metadataStringIssues(parsed) {
  const issues = [];
  for (const key of ['doc_id', 'doc_role', 'doc_purpose']) {
    if (!(key in parsed)) {
      continue;
    }
    if (typeof parsed[key] !== 'string' || !parsed[key].trim()) {
      issues.push(`field '${key}' must be a non-empty string`);
    }
  }
  return issues;
}

export function metadataArrayIssues(parsed) {
  const issues = [];
  for (const field of ARRAY_FIELDS) {
    const value = parsed[field];
    if (value !== undefined && !Array.isArray(value)) {
      issues.push(`field '${field}' should be an array, got '${typeof value}'`);
    }
  }

  return issues;
}
