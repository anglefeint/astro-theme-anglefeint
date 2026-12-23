const labels: Record<string, [string, string, string, string, string]> = {
  zh: ['文章档案', '全部', '搜索本页文章', '阅读全文', '没有匹配的文章'],
  'zh-hant': ['文章檔案', '全部', '搜尋本頁文章', '閱讀全文', '沒有符合的文章'],
  en: ['Archive', 'All', 'Search this page', 'Read article', 'No matching articles'],
  ja: ['記事一覧', 'すべて', 'このページを検索', '記事を読む', '該当する記事はありません'],
  ko: ['글 보관함', '전체', '이 페이지 검색', '글 읽기', '일치하는 글이 없습니다'],
  de: ['Archiv', 'Alle', 'Auf dieser Seite suchen', 'Artikel lesen', 'Keine passenden Artikel'],
  es: ['Archivo', 'Todo', 'Buscar en esta página', 'Leer artículo', 'Sin resultados'],
  'pt-br': ['Arquivo', 'Todos', 'Buscar nesta página', 'Ler artigo', 'Nenhum resultado'],
  ru: ['Архив', 'Все', 'Поиск на странице', 'Читать статью', 'Ничего не найдено'],
};
export function archiveLabels(locale: string) {
  return labels[locale] ?? labels.en;
}

const loadErrors: Record<string, string> = {
  zh: '未能加载文章，请重新选择标签。',
  'zh-hant': '無法載入文章，請重新選擇標籤。',
  en: 'Could not load articles. Select the tag again to retry.',
  ja: '記事を読み込めませんでした。タグをもう一度選択してください。',
  ko: '글을 불러오지 못했습니다. 태그를 다시 선택해 주세요.',
  de: 'Artikel konnten nicht geladen werden. Bitte wähle das Tag erneut aus.',
  es: 'No se pudieron cargar los artículos. Vuelve a seleccionar la etiqueta.',
  'pt-br': 'Não foi possível carregar os artigos. Selecione a tag novamente.',
  ru: 'Не удалось загрузить статьи. Выберите тег ещё раз.',
};

export function tagLoadError(locale: string) {
  return loadErrors[locale] ?? loadErrors.en;
}
