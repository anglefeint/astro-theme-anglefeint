// A media attribute alone still allows desktop browsers to download the stylesheet.
export function initMobileStyle() {
  const template = document.querySelector<HTMLTemplateElement>('template[data-music-mobile]');
  if (!template || template.dataset.bound) return;
  template.dataset.bound = 'true';
  const link = template.content.querySelector('link')!;
  const viewport = matchMedia(link.media);
  if (viewport.matches) {
    template.replaceWith(link);
    return;
  }
  const controller = new AbortController();
  const options = { once: true, signal: controller.signal };
  viewport.addEventListener('change', () => template.replaceWith(link), options);
  document.addEventListener('astro:before-swap', () => controller.abort(), options);
}
