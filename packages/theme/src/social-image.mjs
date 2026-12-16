import { fileURLToPath } from 'node:url';

/** Prerendered image endpoints; no production image server is required. */
export default function socialImage() {
  const endpoint = fileURLToPath(new URL('./social/endpoint.ts', import.meta.url));
  const fragmentEndpoint = fileURLToPath(new URL('./social/fragment-endpoint.ts', import.meta.url));
  const resolver = fileURLToPath(new URL('./social/resolve.mjs', import.meta.url));
  const renderer = new URL('./social/render.mjs', import.meta.url).href;
  return {
    name: 'anglefeint-social-image',
    hooks: {
      'astro:config:setup': ({ config, command, injectRoute, updateConfig }) => {
        injectRoute({
          pattern: '/_social/[key].png',
          entrypoint: endpoint,
          prerender: true,
        });
        injectRoute({
          pattern: '/_social/[key].jpg',
          entrypoint: fragmentEndpoint,
          prerender: true,
        });
        injectRoute({
          pattern: '/_social/custom/[key].jpg',
          entrypoint: fileURLToPath(new URL('./social/custom-endpoint.ts', import.meta.url)),
          prerender: true,
        });
        updateConfig({
          vite: {
            plugins: [
              {
                name: 'anglefeint-social-config',
                enforce: 'pre',
                resolveId(id, importer) {
                  // This build-only module must keep Node's package-local dependency
                  // resolution. Bundling it can inline Yoga's CommonJS glue into ESM
                  // under pnpm and lose __dirname/native module context.
                  if (
                    id === './render.mjs' &&
                    [endpoint, fragmentEndpoint].some(
                      (file) =>
                        importer?.split('?')[0].replaceAll('\\', '/') === file.replaceAll('\\', '/')
                    )
                  ) {
                    return { id: renderer, external: true };
                  }
                  // The custom-card modules also import native Sharp. Resolve them
                  // from this package rather than the consumer's prerender directory.
                  if (
                    (id === './inspect.mjs' || id === './custom.mjs') &&
                    importer?.split('?')[0].replaceAll('\\', '/') === resolver.replaceAll('\\', '/')
                  ) {
                    return {
                      id: new URL('./social/' + id.slice(2), import.meta.url).href,
                      external: true,
                    };
                  }
                  if (id === 'virtual:anglefeint-social') {
                    return '\0' + id;
                  }
                },
                load(id) {
                  if (id === '\0virtual:anglefeint-social') {
                    const custom = {
                      root: fileURLToPath(config.root),
                      cacheDir: fileURLToPath(new URL('anglefeint-social/', config.cacheDir)),
                    };
                    return `export const publicDir = ${JSON.stringify(fileURLToPath(config.publicDir))};
                      export const custom = ${JSON.stringify(custom)};
                      ${command === 'build' ? 'custom.publicCards = new Map();' : ''}`;
                  }
                },
              },
            ],
          },
        });
      },
    },
  };
}
