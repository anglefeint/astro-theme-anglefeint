import { THEME_CONFIG } from '@anglefeint/user-config';
import { THEME } from '@anglefeint/site-config/theme';
import { getAboutConfig } from '@anglefeint/site-config/about';
import type { Messages } from '../../i18n/messages';
import { localePath, type Locale } from '@anglefeint/site-i18n/config';
import { getDataLabels } from '../../scripts/data-terminal/labels.js';
import type { HelpFeature, HelpStation } from '../../project/schema';

type Feature = HelpFeature & { path?: string };

export function createStationGuide(locale: Locale, messages: Messages) {
  const { site } = THEME_CONFIG;
  const { help, home, fragments, blog, decoderPage, decoder, terminal } = messages;
  const guide = help.descriptions;
  const data = getDataLabels(locale);
  const { sidebar } = getAboutConfig(locale);
  const machineLink = (path: string) => ({
    path,
    href: import.meta.env.PROD ? new URL(path, import.meta.env.SITE).href : undefined,
  });
  const defaults: Record<HelpStation, Record<string, Feature | false>> = {
    home: {
      nav: { icon: 'compass', title: 'Frontier', description: guide.nav },
      latest: {
        icon: 'latest',
        title: home.latest,
        description: guide.latest,
        href: localePath(locale, '/blog/'),
      },
      notes: THEME.fragments.enabled && {
        icon: 'notes',
        title: fragments.title,
        description: guide.notes,
        href: localePath(locale, '/fragments/'),
      },
      door: { icon: 'key', title: home.openDoor, description: guide.door },
      music: THEME.music.enabled && { icon: 'music', title: help.music, description: guide.music },
    },
    blog: {
      tags: THEME.tags.enabled && {
        icon: 'tag',
        title: blog.tags,
        description: guide.tags,
        href: localePath(locale, '/tags/'),
      },
      jump: THEME.pagination.jump.enabled && {
        icon: 'jump',
        title: blog.jumpInputLabel,
        description: guide.jump,
      },
      search: THEME.search.enabled && {
        icon: 'search',
        title: help.search,
        description: guide.search,
      },
    },
    article: {
      toc: THEME.toc.enabled && { icon: 'contents', title: blog.toc, description: guide.toc },
      media: { icon: 'media', title: help.media, description: guide.article },
      share: { icon: 'share', title: help.share, description: guide.share },
      replay: { icon: 'replay', title: blog.regenerate, description: guide.replay },
      queen: THEME.effects.enableRedQueen && {
        icon: 'queen',
        title: 'Red Queen',
        description: blog.rqReplayAria,
      },
      comments: THEME.comments.enabled && {
        icon: 'chat',
        title: blog.comments,
        description: guide.discuss,
      },
      rss: { icon: 'rss', title: 'RSS', description: guide.rss, href: '/' + locale + '/rss.xml' },
    },
    fragments: {
      notes: { icon: 'notes', title: fragments.title, description: guide.fragments },
      comments: THEME.fragments.comments.enabled && {
        icon: 'chat',
        title: fragments.comments,
        description: guide.discuss,
      },
    },
    decoder: {
      text: { icon: 'code', title: decoderPage.textTask, description: guide.text },
      call: { icon: 'call', title: decoderPage.callTask, description: guide.call },
      address: { icon: 'address', title: decoderPage.addressTask, description: guide.address },
    },
    data: {
      atlas: { icon: 'graph', title: data.knowledgeAtlas, description: guide.data },
      files: { icon: 'folder', title: data.fileBrowser, description: data.fileKeys },
      discover: {
        icon: 'search',
        title: data.search + ' / ' + data.random,
        description: guide.discover,
      },
      terminal: { icon: 'terminal', title: data.terminal, description: guide.local },
    },
    about: {
      launch: { icon: 'launch', title: help.launch, description: guide.launch },
      terminal: { icon: 'terminal', title: help.terminal, description: terminal.hint },
      oracle: { icon: 'eye', title: 'Oracle', description: guide.oracle },
      lights: { icon: 'beam', title: messages.about.lights, description: guide.beams },
      ai: { icon: 'spark', title: sidebar.ai, description: guide.ai },
      decode: {
        icon: 'code',
        title: help.decode,
        description:
          guide.decode +
          ' Base64 · URL · Hex · ' +
          decoder.html +
          ' · ' +
          decoder.unicode +
          ' · JWT',
      },
      keyboard: { icon: 'keyboard', title: messages.about.keyboard, description: guide.keys },
      scripts: { icon: 'script', title: help.scripts, description: guide.scripts },
      window: { icon: 'window', title: help.window, description: guide.window },
    },
    ai: {
      llms: {
        icon: 'script',
        title: 'llms.txt',
        description: guide.read,
        ...machineLink('/llms.txt'),
      },
      webMcp: site.webMcp.enabled && { icon: 'link', title: 'WebMCP', description: guide.web },
      ard: site.ard.enabled && {
        icon: 'graph',
        title: 'ARD',
        description: guide.ard,
        ...machineLink('/.well-known/ard.json'),
      },
    },
  };
  return (key: HelpStation, name: string) => {
    const {
      name: displayName,
      dwellSeconds = THEME_CONFIG.help.dwellSeconds,
      order = [],
      features,
      extra = {},
    } = THEME_CONFIG.help.stations[key] ?? {};
    const copy = help.stations[key];
    const items: Feature[] = [];
    for (const id of new Set([...order, ...Object.keys(defaults[key]), ...Object.keys(extra)])) {
      const item = defaults[key][id] ?? extra[id];
      if (item) items.push({ ...item, ...features?.[id], ...copy?.features?.[id] });
    }
    return { name: copy?.name ?? displayName ?? name, dwellSeconds, items };
  };
}
