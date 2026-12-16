import path from 'node:path';
import { statSync } from 'node:fs';

// Public files belong to the site owner; package defaults support older starters.
export function resolveSiteIcons({ publicDir, base = '/', fallback }) {
  return Object.fromEntries(
    Object.entries(fallback).map(([name, bundledURL]) => {
      let exists = false;
      try {
        exists = statSync(path.join(publicDir, name)).isFile();
      } catch (error) {
        if (!['ENOENT', 'ENOTDIR'].includes(error.code)) {
          throw error;
        }
      }
      return [name, exists ? `${base.replace(/\/?$/, '/')}${name}` : bundledURL];
    })
  );
}
