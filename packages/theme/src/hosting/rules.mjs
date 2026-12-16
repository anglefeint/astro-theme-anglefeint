import { matcher } from './headers.mjs';

const MAX_RULES = 100;
const MAX_PATH_LENGTH = 2000;
const TERMINAL_PATH = '/:locale/terminal/*';
export const TERMINAL_HEADER_RULE = formatRule(TERMINAL_PATH, 'X-Robots-Tag', 'noindex');

export function planHeaders(existing, resources, prefix, site) {
  const plan = { remaining: MAX_RULES - existing.length, additions: [], warnings: [] };
  if (site) {
    const path = prefix + TERMINAL_PATH;
    const reserved = existing.some((rule) => rule.path === path && rule.fields.has('x-robots-tag'));
    if (!reserved && !appendRule(plan, path, 'X-Robots-Tag', 'noindex')) {
      plan.warnings.push('_headers limit reached. Configure terminal noindex on your host.');
    }
  }
  if (resources) {
    const overrides = existing.filter((rule) => rule.fields.has('content-type'));
    planContentTypes(plan, resources, prefix, overrides);
  }
  return plan;
}

function planContentTypes(plan, { types, patterns }, prefix, overrides) {
  const urls = [...types.keys()];
  const pending = new Set(urls.filter((url) => !overrides.some((rule) => rule.matches(url))));
  const coverage = { types, pending, overrides };
  for (const pattern of patterns) {
    const targets = matchGroup(plan, coverage, prefix + pattern, urls);
    if (pattern === '/*/' && targets.some((url) => pending.has(url))) {
      // Isolate exceptions by language before spending the remaining rules on individual pages.
      const languages = new Set(targets.map((url) => url.slice(prefix.length + 1).split('/')[0]));
      for (const language of languages) {
        matchGroup(plan, coverage, prefix + '/' + language + '/*/', targets);
      }
    }
  }
  for (const url of pending) {
    coverPaths(plan, coverage, url, [url]);
  }
  if (pending.size) {
    plan.warnings.push(
      '_headers limit reached. Configure UTF-8 on your host for ' +
        pending.size +
        ' remaining exports.'
    );
  }
}

function matchGroup(plan, coverage, pattern, urls) {
  const matches = matcher(pattern);
  const targets = urls.filter(matches);
  if (!coverage.overrides.some((rule) => matches(rule.path))) {
    coverPaths(plan, coverage, pattern, targets);
  }
  return targets;
}

function coverPaths(plan, { types, pending }, route, targets) {
  if (!targets.length) {
    return;
  }
  const type = types.get(targets[0]);
  if (targets.some((url) => !pending.has(url) || types.get(url) !== type)) {
    return;
  }
  if (!appendRule(plan, route, 'Content-Type', type + '; charset=utf-8')) {
    return;
  }
  for (const url of targets) {
    pending.delete(url);
  }
}

function appendRule(plan, route, name, value) {
  if (plan.remaining <= 0 || route.length > MAX_PATH_LENGTH || /[\r\n]/.test(route)) {
    return false;
  }
  plan.additions.push(formatRule(route, name, value));
  plan.remaining--;
  return true;
}

function formatRule(route, name, value) {
  return route + '\n  ' + name + ': ' + value;
}
