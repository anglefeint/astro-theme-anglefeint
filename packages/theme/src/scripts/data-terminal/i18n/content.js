// Immutable display projections. IDs, URLs, canon membership and source titles stay canonical.
/**
 * @param {{title: string, shortTitle?: string, titleDisplay?: string, translations?: Record<string, {title?: string}>}} record
 * @param {string} locale
 * @param {string} pattern
 */
export function recordDisplayTitle(record, locale, pattern) {
  const translated = record.translations?.[locale]?.title?.trim();
  if (!translated) {
    return record.title;
  }
  if (record.titleDisplay !== 'original-first') {
    return translated;
  }
  const original = record.shortTitle || record.title;
  if (original.trim().toLowerCase() === translated.toLowerCase()) {
    return original;
  }
  return pattern.replace(/\{original\}|\{translation\}/g, (key) =>
    key === '{original}' ? original : translated
  );
}
/**
 * @template {{title: string, shortTitle?: string, titleDisplay?: string, type?: string, continuity?: string[], summary?: string, note?: string, translations?: Record<string, {title?: string, summary?: string, note?: string}>}} T
 * @param {{types:Record<string,string>,continuities:Record<string,string>,originalFirst:string}} labels
 * @param {T[]} records
 * @param {string} locale
 */
export function localizeRecords(records, locale, labels) {
  return records.map((record) => {
    const translation = record.translations?.[locale];
    return {
      ...record,
      originalTitle: record.title,
      title: recordDisplayTitle(record, locale, labels.originalFirst),
      summary: translation?.summary || record.summary || '',
      note: translation?.note || record.note,
      typeLabel: labels.types[record.type] || record.type,
      continuityLabels: record.continuity?.map((value) => labels.continuities[value] || value),
    };
  });
}
/** @template {{id: string, label: string, translations?: Record<string, {label: string}>}} T
 * @param {{entities: T[], relations: any[]}} knowledge
 * @param {Array<{rootId?: string, title?: string, sections?: Array<{nodeId: string, title: string}>}>} topics
 * @param {string} locale
 */
export function localizeKnowledge(knowledge, topics, locale) {
  /** @type {Map<string, string>} */
  const headings = new Map();
  for (const topic of topics) {
    if (topic.rootId && topic.title) {
      headings.set(topic.rootId, topic.title);
    }
    for (const section of topic.sections || []) {
      headings.set(section.nodeId, section.title);
    }
  }
  return {
    ...knowledge,
    entities: knowledge.entities.map((entity) => ({
      ...entity,
      label: headings.get(entity.id) || entity.translations?.[locale]?.label || entity.label,
    })),
  };
}
