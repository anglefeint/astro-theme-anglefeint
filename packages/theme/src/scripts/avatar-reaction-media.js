// Keep the preload, picture source and playback eligibility aligned.
export const AVATAR_REACTION_POINTER_MEDIA = '(hover: hover) and (pointer: fine)';
export const AVATAR_REACTION_MOTION_MEDIA = '(prefers-reduced-motion: no-preference)';
export const AVATAR_REACTION_MEDIA = `${AVATAR_REACTION_POINTER_MEDIA} and ${AVATAR_REACTION_MOTION_MEDIA}`;
export const AVATAR_REACTION_PLACEHOLDER =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E';
