import { createFragmentShareFrame, FRAGMENT_SHARE_OUTLINE } from './share-menu-frame.js';
import { SOCIAL_ICON_PATHS } from '../../utils/social-icons.ts';

const namespace = 'http://www.w3.org/2000/svg';
const icons = {
  x: { path: 'M5 4h4l10 16h-4ZM19 4 5 20', outline: true },
  telegram: { path: SOCIAL_ICON_PATHS.telegram, viewBox: '0 0 16 16' },
  email: { path: 'M3 5h18v14H3ZM3 5l9 8 9-8', outline: true },
};

// Fragments presentation only. Navigation, positioning and lifecycle remain generic.
export function decorateFragmentShareMenu(panel, links, targets) {
  panel.dataset.skin = 'fragments';
  panel.style.setProperty('--fragment-share-outline', FRAGMENT_SHARE_OUTLINE);
  const doc = panel.ownerDocument;
  panel.append(createFragmentShareFrame(doc));
  links.forEach((link, index) => {
    const icon = icons[targets[index].id];
    if (!icon) {
      return;
    }
    const svg = doc.createElementNS(namespace, 'svg');
    svg.setAttribute('viewBox', icon.viewBox || '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = doc.createElementNS(namespace, 'path');
    path.setAttribute('d', icon.path);
    path.setAttribute('fill', icon.outline ? 'none' : 'currentColor');
    if (icon.outline) {
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.4');
      path.setAttribute('stroke-linejoin', 'round');
    }
    svg.append(path);
    const label = doc.createElement('span');
    label.textContent = link.textContent;
    link.replaceChildren(svg, label);
  });
  // Presentation supplies an alignment preference; the generic host clamps to the viewport.
  return { align: 'center' };
}
