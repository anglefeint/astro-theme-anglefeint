import { DEFAULT_SHARE_PLATFORMS } from '../utils/share-platforms.ts';

// Dispatch only: the caller owns menu UI, errors and resource lifetime.
// Keep native sharing synchronous with the click's user activation.
export function shareLinkOrFallback(data, { navigator, fallback }) {
  let supported = false;
  try {
    supported =
      typeof navigator.share === 'function' &&
      (typeof navigator.canShare !== 'function' || navigator.canShare(data));
  } catch {
    // Some browsers expose the API but reject capability checks by policy.
  }
  return supported ? navigator.share(data) : fallback();
}

// Ordinary links need no platform SDK, clipboard access or browser share API.
export function createShareTargets({ title, url }, labels, platforms = DEFAULT_SHARE_PLATFORMS) {
  const intent = (base) => {
    const target = new URL(base);
    target.searchParams.set('url', url);
    target.searchParams.set('text', title);
    return target.href;
  };
  const targets = {
    x: {
      id: 'x',
      label: labels.shareX,
      href: intent('https://x.com/intent/tweet'),
      external: true,
    },
    telegram: {
      id: 'telegram',
      label: labels.shareTelegram,
      href: intent('https://t.me/share/url'),
      external: true,
    },
    email: {
      id: 'email',
      label: labels.shareEmail,
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`,
      external: false,
    },
  };
  return platforms.map((platform) => targets[platform]);
}
