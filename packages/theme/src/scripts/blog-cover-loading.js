/** Activate the existing image recipe only when its archive displays covers. */
export function activateBlogCovers(browser) {
  if (browser.dataset.view !== 'cards') {
    return;
  }
  for (const template of browser.querySelectorAll('template[data-blog-cover]')) {
    template.replaceWith(template.content.cloneNode(true));
  }
}
