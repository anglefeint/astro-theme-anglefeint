import { defaults } from '../scaffold/project-config.mjs';
import { parseHeaders } from './headers.mjs';
import { readHeaders, writeHeaders } from './files.mjs';
import { collectResources } from './resources.mjs';
import { planHeaders } from './rules.mjs';

export { TERMINAL_HEADER_RULE } from './rules.mjs';

export async function writeTerminalHeaders(directory) {
  await writeExportHeaders(directory, [], '', { site: true, utf8: false });
}

export async function writeExportHeaders(directory, files, prefix = '', options = {}) {
  const existing = await readHeaders(directory);
  const { utf8 = defaults.site.hosting.utf8, site = false } = options;
  const resources = utf8 ? collectResources(files, prefix, options) : null;
  const { additions, warnings } = planHeaders(parseHeaders(existing), resources, prefix, site);
  for (const warning of warnings) {
    console.warn(warning);
  }
  await writeHeaders(directory, existing, additions);
}
