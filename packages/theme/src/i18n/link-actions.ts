export type LinkActionLabels = {
  copy: string;
  share: string;
  shareFailed: string;
  shareX: string;
  shareTelegram: string;
  shareEmail: string;
  newTab: string;
};
export const LINK_ACTION_LABELS: Record<string, LinkActionLabels> = {
  en: {
    shareX: 'Share on X',
    shareTelegram: 'Share on Telegram',
    shareEmail: 'Share by email',
    newTab: 'opens in a new tab',
    copy: 'Copy article link',
    share: 'Share',
    shareFailed: 'Unable to share. Copy the link instead.',
  },
  zh: {
    shareX: '分享到 X',
    shareTelegram: '分享到 Telegram',
    shareEmail: '通过邮件分享',
    newTab: '在新标签页中打开',
    copy: '复制文章链接',
    share: '分享',
    shareFailed: '未能分享，请复制链接。',
  },
  'zh-hant': {
    shareX: '分享到 X',
    shareTelegram: '分享到 Telegram',
    shareEmail: '透過電子郵件分享',
    newTab: '在新分頁中開啟',
    copy: '複製文章連結',
    share: '分享',
    shareFailed: '無法分享，請複製連結。',
  },
  ja: {
    shareX: 'X で共有',
    shareTelegram: 'Telegram で共有',
    shareEmail: 'メールで共有',
    newTab: '新しいタブで開きます',
    copy: '記事のリンクをコピー',
    share: '共有',
    shareFailed: '共有できません。リンクをコピーしてください。',
  },
  ko: {
    shareX: 'X로 공유',
    shareTelegram: 'Telegram으로 공유',
    shareEmail: '이메일로 공유',
    newTab: '새 탭에서 열림',
    copy: '글 링크 복사',
    share: '공유',
    shareFailed: '공유할 수 없습니다. 링크를 복사하세요.',
  },
  es: {
    shareX: 'Compartir en X',
    shareTelegram: 'Compartir en Telegram',
    shareEmail: 'Compartir por correo',
    newTab: 'se abre en una pestaña nueva',
    copy: 'Copiar enlace del artículo',
    share: 'Compartir',
    shareFailed: 'No se pudo compartir. Copia el enlace.',
  },
  'pt-br': {
    shareX: 'Compartilhar no X',
    shareTelegram: 'Compartilhar no Telegram',
    shareEmail: 'Compartilhar por e-mail',
    newTab: 'abre em uma nova aba',
    copy: 'Copiar link do artigo',
    share: 'Compartilhar',
    shareFailed: 'Não foi possível compartilhar. Copie o link.',
  },
  de: {
    shareX: 'Auf X teilen',
    shareTelegram: 'Auf Telegram teilen',
    shareEmail: 'Per E-Mail teilen',
    newTab: 'öffnet in einem neuen Tab',
    copy: 'Artikellink kopieren',
    share: 'Teilen',
    shareFailed: 'Teilen fehlgeschlagen. Bitte den Link kopieren.',
  },
  ru: {
    shareX: 'Поделиться в X',
    shareTelegram: 'Поделиться в Telegram',
    shareEmail: 'Отправить по почте',
    newTab: 'откроется в новой вкладке',
    copy: 'Скопировать ссылку на статью',
    share: 'Поделиться',
    shareFailed: 'Не удалось поделиться. Скопируйте ссылку.',
  },
};
