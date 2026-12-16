const keys =
  'collection|publicSources|universeCollection|document|terminal|minimize|maximize|restore|closeWindow|waiting|loadingProgress|localMark'.split(
    '|'
  );
const rows = {
  en: 'COLLECTION|PUBLIC SOURCES|UNIVERSE COLLECTION|DOCUMENT|Terminal|Minimize|Maximize|Restore|Close source window|Waiting for the reader…|Loading source|local',
  zh: '收藏|公开资料|虚构世界档案集|资料|终端|最小化|最大化|还原|关闭资料窗口|正在等待阅读器响应…|资料加载中|本地',
  'zh-hant':
    '收藏|公開資料|虛構世界檔案集|資料|終端|最小化|最大化|還原|關閉資料視窗|正在等待閱讀器回應…|資料載入中|本機',
  ja: 'コレクション|公開資料|架空世界コレクション|資料|端末|最小化|最大化|元に戻す|資料ウィンドウを閉じる|ビューアーの応答を待機中…|資料を読み込み中|ローカル',
  ko: '컬렉션|공개 자료|가상 세계 컬렉션|자료|터미널|최소화|최대화|복원|자료 창 닫기|뷰어 응답 대기 중…|자료 불러오는 중|로컬',
  de: 'SAMMLUNG|ÖFFENTLICHE QUELLEN|FIKTIVES UNIVERSUM|DOKUMENT|Terminal|Minimieren|Maximieren|Wiederherstellen|Quellenfenster schließen|Warten auf die Ansicht…|Quelle wird geladen|lokal',
  es: 'COLECCIÓN|FUENTES PÚBLICAS|UNIVERSO FICTICIO|DOCUMENTO|Terminal|Minimizar|Maximizar|Restaurar|Cerrar ventana de fuente|Esperando al visor…|Cargando fuente|local',
  'pt-br':
    'COLEÇÃO|FONTES PÚBLICAS|UNIVERSO FICTÍCIO|DOCUMENTO|Terminal|Minimizar|Maximizar|Restaurar|Fechar janela da fonte|Aguardando o leitor…|Carregando fonte|local',
  ru: 'КОЛЛЕКЦИЯ|ОТКРЫТЫЕ ИСТОЧНИКИ|ВЫМЫШЛЕННАЯ ВСЕЛЕННАЯ|ДОКУМЕНТ|Терминал|Свернуть|Развернуть|Восстановить|Закрыть окно источника|Ожидание просмотра…|Загрузка источника|локально',
};
export const controlLocales = Object.fromEntries(
  Object.entries(rows).map(([locale, row]) => {
    const values = row.split('|');
    if (values.length !== keys.length) {
      throw new Error(`Invalid DL Data controls: ${locale}`);
    }
    return [locale, Object.fromEntries(keys.map((key, i) => [key, values[i]]))];
  })
);
const readerKeys =
  'loading|receiving|rendering|progress|failed|retry|previous|next|page|fit|zoom|text|scan|pdf|prose'.split(
    '|'
  );
const readers = {
  en: 'Reading source…|Receiving PDF|Rendering page…|Source loading progress|Could not read this source. Retry or use the original source below.|Retry|Previous page|Next page|Page|Fit width|Zoom|Page text|Original scan|PDF document|Text · reading segments',
  zh: '正在读取原始资料…|正在接收 PDF|正在绘制页面…|资料加载进度|读取失败，可重试或打开原始来源。|重试|上一页|下一页|页码|适宽|缩放|本页文字|原始扫描件|PDF 正文|正文 · 阅读分段',
  'zh-hant':
    '正在讀取原始資料…|正在接收 PDF|正在繪製頁面…|資料載入進度|讀取失敗，可重試或開啟原始來源。|重試|上一頁|下一頁|頁碼|符合頁寬|縮放|本頁文字|原始掃描件|PDF 本文|本文 · 閱讀分段',
  ja: '原資料を読み込み中…|PDFを受信中|ページを描画中…|資料の読み込み状況|読み込めません。再試行するか原資料を開いてください。|再試行|前のページ|次のページ|ページ|幅に合わせる|倍率|ページの文字|元のスキャン|PDF文書|本文 · 読書区分',
  ko: '원본 읽는 중…|PDF 수신 중|페이지 그리는 중…|자료 로딩 진행률|읽지 못했습니다. 다시 시도하거나 원본을 여세요.|다시 시도|이전 페이지|다음 페이지|페이지|너비에 맞춤|배율|페이지 텍스트|원본 스캔|PDF 문서|본문 · 읽기 구간',
  de: 'Quelle wird gelesen…|PDF wird empfangen|Seite wird gerendert…|Ladefortschritt|Quelle nicht lesbar. Erneut versuchen oder Original öffnen.|Erneut versuchen|Vorherige Seite|Nächste Seite|Seite|Breite einpassen|Zoom|Seitentext|Originalscan|PDF-Dokument|Text · Leseabschnitte',
  es: 'Leyendo fuente…|Recibiendo PDF|Dibujando página…|Progreso de carga|No se pudo leer. Reintenta o abre el original.|Reintentar|Página anterior|Página siguiente|Página|Ajustar ancho|Zoom|Texto de la página|Escaneo original|Documento PDF|Texto · segmentos de lectura',
  'pt-br':
    'Lendo fonte…|Recebendo PDF|Renderizando página…|Progresso da carga|Falha na leitura. Tente novamente ou abra o original.|Tentar novamente|Página anterior|Próxima página|Página|Ajustar largura|Zoom|Texto da página|Digitalização original|Documento PDF|Texto · trechos de leitura',
  ru: 'Чтение источника…|Получение PDF|Отрисовка страницы…|Ход загрузки|Не удалось прочитать. Повторите или откройте оригинал.|Повторить|Предыдущая страница|Следующая страница|Страница|По ширине|Масштаб|Текст страницы|Исходный скан|Документ PDF|Текст · разделы для чтения',
};
export const readerLocales = Object.fromEntries(
  Object.entries(readers).map(([locale, row]) => {
    const values = row.split('|');
    if (values.length !== readerKeys.length) {
      throw new Error(`Invalid DL Data reader: ${locale}`);
    }
    return [locale, Object.fromEntries(readerKeys.map((key, i) => [key, values[i]]))];
  })
);

const processingLabels = {
  en: 'Preparing document…',
  zh: '正在准备文档…',
  'zh-hant': '正在準備文件…',
  ja: '文書を準備中…',
  ko: '문서 준비 중…',
  de: 'Dokument wird vorbereitet…',
  es: 'Preparando documento…',
  'pt-br': 'Preparando documento…',
  ru: 'Подготовка документа…',
};
for (const [locale, text] of Object.entries(processingLabels)) {
  readerLocales[locale].processing = text;
}
