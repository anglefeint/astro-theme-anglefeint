import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { Converter } from 'opencc-js';
import { STARTER_MANAGED_FILES } from './starter-manifest.mjs';

// Maintainer-only check. Personal projects can register any language.
const traditional = Converter({ from: 'cn', to: 't' });
const japanese = Converter({ from: 't', to: 'jp' });
// OpenCC does not round-trip the Japanese characters for trace, carry and desk.
const japaneseHomographs = new Set([0x8e2a, 0x643a, 0x673a]);
const sharedForms = new Set(['群', '里', '秘', '游', '后', '台', '峰', '准']);
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter((file) => file && existsSync(file));
const delivered = new Set(STARTER_MANAGED_FILES);
const errors = [];
function reviewCharacters(path, text, isJapanese) {
  const characters = new Set(text.match(/\p{Script=Han}/gu));
  const unexpected = [...characters].filter((c) => {
    // Shared forms also occur in names, titles and ordinary Traditional Chinese.
    const mapped = traditional(c);
    if (sharedForms.has(c) || mapped === c) {
      return false;
    }
    // Japanese text can contain Chinese examples alongside Japanese shinjitai.
    return !isJapanese || (japanese(mapped) !== c && !japaneseHomographs.has(c.codePointAt(0)));
  });
  if (unexpected.length) {
    errors.push(path + ' — review ' + unexpected.join(' '));
  }
}
const localePath = /(?:^|[/.])zh(?:-cn|-hans)?(?:[/.]|$)/i;
for (const path of new Set([...files, ...STARTER_MANAGED_FILES])) {
  reviewCharacters(path, path, false);
  if (localePath.test(path)) {
    errors.push(path);
  }
}
let checked = 0;
for (const path of files) {
  const bytes = readFileSync(path);
  if (bytes.subarray(0, 8000).includes(0)) {
    continue;
  }
  checked++;
  const text = bytes.toString('utf8');
  // Historical records, migration instructions and cleanup lists can mention old routes.
  const product =
    delivered.has(path) || /^(?:src|packages\/theme|scripts\/starter-templates|tests)\//.test(path);
  const registry = /(?:locales\/index\.ts(?:\.template)?|i18n\/catalog\.mjs)$/.test(path);
  if (
    (registry && /\bzh\b(?!-hant)/i.test(text)) ||
    (product &&
      /\/zh\/|--locales\s+(?:[\w-]+,)*zh(?:[,\s\x60'"]|$)|\bzh-(?:CN|Hans)\b|['"]zh['"]\s*:/.test(
        text
      ))
  ) {
    errors.push(path + ' references a retired default locale');
  }
  const isJapanese = /(?:^|[/.])ja[/.]/.test(path);
  const content = path.endsWith('.json')
    ? JSON.stringify(JSON.parse(text), (key, value) => {
        if (key === 'ja') {
          reviewCharacters(path, JSON.stringify(value), true);
          return undefined;
        }
        return value;
      })
    : text;
  reviewCharacters(path, content, isJapanese);
}
if (errors.length) {
  throw new Error(errors.join('\n'));
}
console.log('Checked default locale paths and copy in ' + checked + ' text files.');
