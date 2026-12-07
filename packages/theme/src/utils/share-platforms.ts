export const DEFAULT_SHARE_PLATFORMS = ['x', 'telegram', 'email'] as const;
export type SharePlatform = (typeof DEFAULT_SHARE_PLATFORMS)[number];

export function normalizeSharePlatforms(value: unknown = DEFAULT_SHARE_PLATFORMS): SharePlatform[] {
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.some((platform) => !DEFAULT_SHARE_PLATFORMS.includes(platform)) ||
    new Set(value).size !== value.length
  ) {
    throw new Error(
      'theme.sharing.platforms must be a non-empty array of unique x, telegram or email values.'
    );
  }
  return [...value];
}
