import { loadProjectModule } from '../../packages/theme/src/scaffold/project-config.mjs';
import { expandTopics } from '../../packages/theme/src/project/dl-topics.mjs';
import { URL, fileURLToPath } from 'node:url';

export async function demoArchive() {
  const { THEME_CONFIG } = await loadProjectModule(
    fileURLToPath(new URL('../../src/site.config.ts', import.meta.url))
  );
  const { topics, unlisted, menu } = THEME_CONFIG.theme.dlData;
  const { atlas, records, knowledge } = expandTopics(topics, unlisted);
  return { topics: atlas, records, knowledge: knowledge[0], menu };
}
