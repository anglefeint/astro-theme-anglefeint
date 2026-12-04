export type LinkActionLabels = { copy: string; share: string; shareFailed: string };
export const LINK_ACTION_LABELS: Record<string, LinkActionLabels> = {
  en: {
    copy: 'Copy article link',
    share: 'Share',
    shareFailed: 'Unable to share. Copy the link instead.',
  },
  zh: {
    copy: '复制文章链接',
    share: '分享',
    shareFailed: '未能分享，请复制链接。',
  },
  'zh-hant': {
    copy: '複製文章連結',
    share: '分享',
    shareFailed: '無法分享，請複製連結。',
  },
  ja: {
    copy: '記事のリンクをコピー',
    share: '共有',
    shareFailed: '共有できません。リンクをコピーしてください。',
  },
  ko: {
    copy: '글 링크 복사',
    share: '공유',
    shareFailed: '공유할 수 없습니다. 링크를 복사하세요.',
  },
  es: {
    copy: 'Copiar enlace del artículo',
    share: 'Compartir',
    shareFailed: 'No se pudo compartir. Copia el enlace.',
  },
  'pt-br': {
    copy: 'Copiar link do artigo',
    share: 'Compartilhar',
    shareFailed: 'Não foi possível compartilhar. Copie o link.',
  },
  de: {
    copy: 'Artikellink kopieren',
    share: 'Teilen',
    shareFailed: 'Teilen fehlgeschlagen. Bitte den Link kopieren.',
  },
  ru: {
    copy: 'Скопировать ссылку на статью',
    share: 'Поделиться',
    shareFailed: 'Не удалось поделиться. Скопируйте ссылку.',
  },
};
