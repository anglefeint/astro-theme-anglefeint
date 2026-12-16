import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import ts from 'typescript';
import { planConfigSplit } from '../packages/theme/src/scaffold/config-split-plan.mjs';

const filename = path.resolve('user project/src/site.config.ts');
const factory = "import { defineThemeConfig as define } from '@anglefeint/astro-theme/config';";

function plan(fields, imports = '') {
  return planConfigSplit(
    ts,
    `${factory}\n${imports}\nexport const THEME_CONFIG = define({${fields}});`,
    filename
  );
}

test('split plan keeps import order and rebases only relative module specifiers per destination', () => {
  const imports = `import title, { author as owner } from './identity';
import * as copy from '../copy';
import { tracks } from 'library';
import './init';`;
  const { files } = plan(
    `
  analytics: {},
  // My identity
  site: { description: copy.description, author: owner, title },
  theme: { dlData: copy.data, music: tracks, home: { title } },
  i18n: { locales: { 'zh-hant': copy.zh, en: { title } }, defaultLocale: 'en' },
  aiReadableContent: {notes: copy.notes}
  `,
    imports
  );
  assert.deepEqual(
    [...files.keys()],
    [
      'src/settings/site.ts',
      'src/settings/dl-data.ts',
      'src/settings/music.ts',
      'src/settings/theme.ts',
      'src/settings/locales/zh-hant.ts',
      'src/settings/locales/en.ts',
      'src/settings/locales/index.ts',
      'src/site.config.ts',
    ]
  );
  assert.equal(
    files.get('src/settings/site.ts'),
    `import title, { author as owner } from "../identity";
import * as copy from "../../copy";

export const analytics = {};
// My identity
export const site = { description: copy.description, author: owner, title };
`
  );
  assert.equal(
    files.get('src/settings/locales/zh-hant.ts'),
    `import * as copy from "../../../copy";

export const locale = copy.zh;
`
  );
  assert.equal(
    files.get('src/settings/music.ts'),
    "import { tracks } from 'library';\n\nexport const music = tracks;\n"
  );
  assert.equal(
    files.get('src/settings/theme.ts'),
    `import title, { author as owner } from "../identity";
import { dlData } from './dl-data';
import { music } from './music';

export const theme = {
dlData,
music,
home: { title }
};
`
  );
  const entry = files.get('src/site.config.ts');
  assert.ok(entry.includes(imports));
  assert.ok(entry.includes('aiReadableContent: {notes: copy.notes}'));
  assert.deepEqual(planConfigSplit(ts, entry, filename), { already: true, files: new Map() });
});

test('imported settings remain intact when theme and locales are not inline literals', () => {
  const { files } = plan(
    'theme: base, i18n: { locales: languages }',
    "import { base, languages } from './values';"
  );
  assert.deepEqual(
    [...files.keys()],
    ['src/settings/theme.ts', 'src/settings/locales/index.ts', 'src/site.config.ts']
  );
  assert.ok(files.get('src/settings/locales/index.ts').includes('from "../../values";'));
});

test('planner rejects ambiguous names and unsafe expressions, including retained fields', () => {
  for (const [fields, expected] of [
    ['site: {}, site: {}', /Duplicate configuration key: site/],
    ['site: {}, aiReadableContent: { notes: run() }', /Functions, calls/],
    ['theme: {music: music}', /conflicts with generated export: music/],
    ['social: {}', /conflicts with generated entry: social/],
    ['site: {title: local}', /Cannot safely move local binding: local/],
    ["i18n: {locales: {'../bad': {}}}", /Invalid locale filename/],
    ['site: {', /syntax errors/],
  ]) {
    assert.throws(() => plan(fields, "import { music, social } from './values';"), expected);
  }
});

test('generated locale aliases skip imported names and stay unique', () => {
  const { files } = plan(
    'i18n: { defaultLocale: locale0, locales: { en: {}, de: {} } }',
    "import { locale0, locale1 } from './default';"
  );
  const index = files.get('src/settings/locales/index.ts');
  assert.match(index, /defaultLocale: locale0/);
  assert.match(index, /locale as locale2 } from '.\/en'/);
  assert.match(index, /locale as locale3 } from '.\/de'/);
});
