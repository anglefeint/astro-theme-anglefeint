import { socialIconNames } from '../check-installed-output.mjs';
export function buildSettings(locale, mode, checkCards) {
  return {
    social: {
      links:
        mode === 'always'
          ? [
              ...socialIconNames.map((icon) => ({
                href: `https://example.com/${icon}`,
                label: icon,
                icon,
                rel: icon === 'mastodon' && locale === 'en' ? ' ME me\tnofollow ' : undefined,
              })),
              {
                href: 'https://example.com/custom',
                label: 'Custom social',
                icon: 'github',
                iconSrc: '/share-test.png',
                rel: 'me',
              },
              { href: 'https://example.com/text', label: 'Text social', rel: 'nofollow' },
            ]
          : [],
    },
    analytics: { googleAnalyticsId: mode === 'always' ? 'G-TEST123456' : '' },
    site: {
      description: 'SITE_DESCRIPTION_SENTINEL',
      tagline: 'CUSTOM_FOOTER_SENTINEL',
      ogImage: '/share-test.png',
    },
    i18n: {
      defaultLocale: locale,
      routing: { defaultLocalePrefix: mode },
      locales: {
        en: {
          site: { homeTitle: 'INSTALLED_EN_HEADING' },
          messages: { home: { transmission: 'INSTALLED_SHARED_SIGNAL' } },
          about: {
            sections: {
              who: 'ABOUT_LINE_ONE\n\nABOUT_LINE_TWO',
              signature: 'SIGNATURE_ONE\nSIGNATURE_TWO',
            },
          },
        },
        zh: {
          site: { homeTitle: '安装版中文标题' },
          messages: {
            siteDescription: 'CUSTOM_ZH_DESCRIPTION',
            home: { transmission: '安装版中文信号' },
          },
        },
        fr: {
          meta: { label: 'French', enabled: true },
          site: { homeTitle: '<b>Jardin & numérique</b>' },
        },
      },
    },
    theme: {
      footer: { showCredits: mode === 'always' },
      enableAboutPage: mode === 'always',
      blogPageSize: 2,
      fragments: { enabled: checkCards },
    },
  };
}
