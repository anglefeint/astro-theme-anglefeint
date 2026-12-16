export const source = 'a'.repeat(40),
  tree = 'b'.repeat(40);
export function announcementFixture({
  tag = false,
  local = false,
  localWrong = false,
  existing = false,
  lookupError,
  verifyError,
} = {}) {
  const calls = [];
  return {
    calls,
    session: {
      stage: async (_label, action) => action({}),
      run: async (cmd, args) => calls.push([cmd, ...args]),
    },
    check: async () => ({
      receipt: { version: '1.0.0', source },
      identity: {
        tagSource: tag ? source : undefined,
        repository: { gh: 'github.com/owner/repo' },
      },
      notesFile: 'reviewed.md',
    }),
    capture: async (cmd, args) => {
      if (cmd === 'git') {
        if (args[0] === 'tag') {
          return local ? 'v1.0.0' : '';
        }
        return localWrong ? tree : source;
      }
      if (lookupError) {
        throw lookupError;
      }
      if (existing) {
        return '{}';
      }
      throw Object.assign(new Error('missing'), { code: 1, stderr: 'release not found\n' });
    },
    verify: async () => {
      calls.push(['verify']);
      if (verifyError) {
        throw verifyError;
      }
      return { receipt: { status: 'identity-verified' } };
    },
  };
}
