const viewLabels: Record<string, [string, string, string]> = {
  en: ['Article view', 'Cards', 'List'],
  zh: ['文章展示方式', '卡片', '列表'],
  'zh-hant': ['文章顯示方式', '卡片', '列表'],
  ja: ['記事の表示方法', 'カード', 'リスト'],
  ko: ['글 보기 방식', '카드', '목록'],
  es: ['Vista de artículos', 'Tarjetas', 'Lista'],
  'pt-br': ['Visualização dos artigos', 'Cartões', 'Lista'],
  de: ['Artikelansicht', 'Karten', 'Liste'],
  ru: ['Вид статей', 'Карточки', 'Список'],
};
export const blogViewLabels = (locale: string) => viewLabels[locale] ?? viewLabels.en;
