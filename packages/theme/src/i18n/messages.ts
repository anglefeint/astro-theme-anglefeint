import { catalog } from './catalog.mjs';
import type { LinkActionLabels } from './link-actions';
import type { HelpMessages } from './help';
import type { FragmentMessages } from './fragments';
import type { TerminalMessages } from './terminal';
import type { DecoderPageMessages } from './decoder';

export type Messages = {
  help: HelpMessages;
  fragments: FragmentMessages;
  footer: { theme: string; builtWith: string };
  music: {
    mute: string;
    unmute: string;
    label: string;
    play: string;
    pause: string;
    prev: string;
    next: string;
    open: string;
    close: string;
    hide: string;
    progress: string;
    volume: string;
    queue: string;
    idle: string;
    loading: string;
    playing: string;
    paused: string;
    blocked: string;
    error: string;
    noScript: string;
  };
  imagePreview: { open: string; close: string };
  codeCopy: { copy: string; copied: string; failed: string };
  search: {
    label: string;
    close: string;
    placeholder: string;
    hint: string;
    loading: string;
    empty: string;
    error: string;
    retry: string;
    more: string;
    results: string;
  };
  siteTitle: string;
  siteDescription: string;
  langLabel: string;
  harbor: typeof catalog.en.messages.harbor;
  dataTerminal: typeof catalog.en.messages.dataTerminal;
  scaffold: typeof catalog.en.messages.scaffold;
  nav: {
    menu: string;
    frontier: string;
    decoder: string;
    dlData: string;
    home: string;
    blog: string;
    about: string;
    status: string;
    statusAria: string;
  };
  home: {
    openDoor: string;
    transmission: string;
    hero: string;
    latest: string;
    viewAll: string;
    noPosts: string;
  };
  windowControls: { collapse: string; expand: string; restore: string; fullscreen: string };
  terminal: TerminalMessages;
  scriptFolders: { copyTitle: string; copied: string; failed: string };
  decoderPage: DecoderPageMessages;
  decoder: {
    input: string;
    placeholder: string;
    format: string;
    auto: string;
    decode: string;
    clear: string;
    copy: string;
    reuse: string;
    supported: string;
    html: string;
    unicode: string;
    jwtWarning: string;
    copied: string;
    copyFailed: string;
    output: string;
    local: string;
    ready: string;
    running: string;
    done: string;
    empty: string;
    tooLong: string;
    invalid: string;
    binary: string;
    unknown: string;
    ambiguous: string;
    example: string;
  };
  about: {
    keyboard: string;
    lights: string;
    title: string;
    description: string;
    who: string;
    what: string;
    ethos: string;
    now: string;
    contact: string;
    regenerate: string;
  };
  linkActions: LinkActionLabels;
  blog: {
    title: string;
    pageTitle: string;
    archiveDescription: string;
    pageDescription: string;
    previous: string;
    next: string;
    jumpTo: string;
    jumpGo: string;
    jumpInputLabel: string;
    backToBlog: string;
    backToTop: string;
    related: string;
    comments: string;
    tags: string;
    allPosts: string;
    noTags: string;
    taggedPosts: string;
    toc: string;
    responseOutput: string;
    rqBadge: string;
    rqReplayAria: string;
    metaAuthor: string;
    copySectionLink: string;
    metaPublished: string;
    metaUpdated: string;
    metaReadMinutes: string;
    systemStatusAria: string;
    systemModelLabel: string;
    systemModeLabel: string;
    systemStateLabel: string;
    promptContextLabel: string;
    latencyLabel: string;
    confidenceLabel: string;
    statsWords: string;
    statsTokens: string;
    heroMonitor: string;
    heroSignalSync: string;
    heroModelOnline: string;
    regenerate: string;
    relatedAria: string;
    backToBlogAria: string;
    paginationAria: string;
    toastP10: string;
    toastP30: string;
    toastP60: string;
    toastDone: string;
  };
};

export const DEFAULT_MESSAGES: Record<string, Messages> = Object.fromEntries(
  Object.entries(catalog).map(([code, locale]) => [
    code,
    {
      ...locale.messages,
      home: { ...locale.messages.home, transmission: catalog.en.messages.home.transmission },
    },
  ])
);
