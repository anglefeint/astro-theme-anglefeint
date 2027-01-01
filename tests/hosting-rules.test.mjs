import assert from 'node:assert/strict';
import test from 'node:test';
import { parseHeaders } from '../packages/theme/src/hosting/headers.mjs';
import { collectResources } from '../packages/theme/src/hosting/resources.mjs';
import { planHeaders, TERMINAL_HEADER_RULE } from '../packages/theme/src/hosting/rules.mjs';

test('the final available rule protects the terminal and reports uncovered exports', () => {
  const existing = parseHeaders(
    Array.from({ length: 99 }, (_, index) => '/custom/' + index + '\n  X-Test: keep').join('\n')
  );
  const resources = collectResources(['llms.txt'], '/site', {});
  const plan = planHeaders(existing, resources, '/site', true);
  assert.deepEqual(plan.additions, ['/site' + TERMINAL_HEADER_RULE]);
  assert.equal(plan.warnings.length, 1);
  assert.match(plan.warnings[0], /1 remaining exports/);
  assert.deepEqual(planHeaders(existing, resources, '/site', true), plan);
});

test('an explicit removal in one locale preserves grouping in other locales', () => {
  const existing = parseHeaders('/site/zh-hant/private/\n  ! Content-Type');
  const pages = ['zh-hant/private/index.html', 'zh-hant/public/index.html'];
  for (let index = 0; index < 120; index++) {
    pages.push('en/blog/' + index + '/index.html');
  }
  const resources = collectResources([], '/site', { site: true, pages });
  const plan = planHeaders(existing, resources, '/site', true);
  assert.deepEqual(plan.warnings, []);
  const rules = parseHeaders(plan.additions.join('\n'));
  assert.equal(
    rules.some((rule) => rule.matches('/site/zh-hant/private/')),
    false
  );
  assert.equal(
    rules.some((rule) => rule.path === '/site/en/*/'),
    true
  );
  for (const url of ['/site/en/blog/119/', '/site/zh-hant/public/']) {
    const matches = rules.filter((rule) => rule.matches(url));
    assert.deepEqual(
      matches.map((rule) => rule.fields.get('content-type')),
      ['text/html; charset=utf-8']
    );
  }
});
