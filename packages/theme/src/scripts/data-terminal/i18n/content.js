// Immutable display projections. IDs, URLs, canon membership and source titles stay canonical.
const types = ['PAPER', 'BOOK', 'DOCUMENT', 'DATASET', 'WEBSITE', 'SOFTWARE', 'PROTOCOL', 'MEDIA'];
const typeRows = {
  en: 'Paper|Book|Document|Dataset|Website|Software|Protocol|Media',
  zh: '论文|书籍|文献|数据集|网站|软件|协议|媒体',
  'zh-hant': '論文|書籍|文獻|資料集|網站|軟體|協定|媒體',
  ja: '論文|書籍|文書|データセット|ウェブサイト|ソフトウェア|プロトコル|メディア',
  ko: '논문|도서|문서|데이터셋|웹사이트|소프트웨어|프로토콜|미디어',
  de: 'Aufsatz|Buch|Dokument|Datensatz|Website|Software|Protokoll|Medien',
  es: 'Artículo|Libro|Documento|Datos|Sitio web|Software|Protocolo|Medios',
  'pt-br': 'Artigo|Livro|Documento|Dados|Site|Software|Protocolo|Mídia',
  ru: 'Статья|Книга|Документ|Данные|Сайт|Программа|Протокол|Медиа',
};
const canons = ['Film Canon', 'Game Canon', 'Real World'];
const canonRows = {
  en: 'Film Canon|Game Canon|Real World',
  zh: '电影设定|游戏设定|现实世界',
  'zh-hant': '電影設定|遊戲設定|現實世界',
  ja: '映画設定|ゲーム設定|現実世界',
  ko: '영화 설정|게임 설정|현실 세계',
  de: 'Filmkanon|Spielkanon|Reale Welt',
  es: 'Canon cinematográfico|Canon del juego|Mundo real',
  'pt-br': 'Cânone dos filmes|Cânone dos jogos|Mundo real',
  ru: 'Канон фильмов|Канон игр|Реальный мир',
};
/**
 * @param {{title: string, shortTitle?: string, titleDisplay?: string, translations?: Record<string, {title?: string}>}} record
 * @param {string} locale
 */
export function recordDisplayTitle(record, locale) {
  const translated = record.translations?.[locale]?.title?.trim();
  if (locale === 'en' || !translated) {
    return record.title;
  }
  if (record.titleDisplay !== 'original-first') {
    return translated;
  }
  const original = record.shortTitle || record.title;
  if (original.trim().toLowerCase() === translated.toLowerCase()) {
    return original;
  }
  return ['zh', 'zh-hant', 'ja'].includes(locale)
    ? `${original}（${translated}）`
    : `${original} (${translated})`;
}
/**
 * @template {{title: string, shortTitle?: string, titleDisplay?: string, type?: string, continuity?: string[], summary?: string, note?: string, translations?: Record<string, {title?: string, summary?: string, note?: string}>}} T
 * @param {T[]} records
 * @param {string} locale
 */
export function localizeRecords(records, locale) {
  const typeNames = (typeRows[locale] || typeRows.en).split('|');
  const canonNames = (canonRows[locale] || canonRows.en).split('|');
  return records.map((record) => {
    const translation = record.translations?.[locale];
    return {
      ...record,
      originalTitle: record.title,
      title: recordDisplayTitle(record, locale),
      summary: translation?.summary || record.summary || '',
      note: translation?.note || record.note,
      typeLabel: typeNames[types.indexOf(record.type)] || record.type,
      continuityLabels: record.continuity?.map(
        (value) => canonNames[canons.indexOf(value)] || value
      ),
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
