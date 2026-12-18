import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

// Historical records keep their original paths so links from releases stay valid.
export function currentGuides() {
  return execFileSync(
    'git',
    [
      'ls-files',
      '-co',
      '--exclude-standard',
      '-z',
      '--',
      ':(top,glob)*.md',
      'docs/*.md',
      'translations/*.md',
      'packages/*/README.md',
      '.cursor/rules/*.mdc',
      'design/*/README.md',
      ':(exclude)docs/releases/[0-9]*',
      ':(exclude)docs/CODE_DOC_AUDIT.md',
      ':(exclude)**/REFACTORING*.md',
    ],
    { encoding: 'utf8' }
  )
    .split('\0')
    .filter((file) => file && existsSync(file));
}
