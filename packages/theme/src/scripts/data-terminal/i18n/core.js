const coreKeys = ['search', 'random', 'directory', 'related', 'published', 'type', 'all'];
const core = {
  ja: ['検索', 'ランダム', '資料一覧', '関連資料', '公開', '種類', 'すべて'],
  ko: ['검색', '무작위 발견', '자료 목록', '관련 자료', '발표', '유형', '전체 자료'],
  de: [
    'Suchen',
    'Zufallsfund',
    'Verzeichnis',
    'Verwandte Quellen',
    'Veröffentlicht',
    'Typ',
    'Alle Quellen',
  ],
  es: ['Buscar', 'Al azar', 'Directorio', 'Relacionados', 'Publicado', 'Tipo', 'Todos'],
  'pt-br': ['Buscar', 'Ao acaso', 'Diretório', 'Relacionados', 'Publicado', 'Tipo', 'Todos'],
  ru: [
    'Поиск',
    'Случайная находка',
    'Каталог',
    'Связанные материалы',
    'Опубликовано',
    'Тип',
    'Все материалы',
  ],
  'zh-hant': ['搜尋', '隨機發現', '檔案目錄', '關聯檔案', '原始發表', '類型', '全部檔案'],
};

export function coreLabels(locale) {
  return Object.fromEntries((core[locale] || []).map((value, i) => [coreKeys[i], value]));
}
