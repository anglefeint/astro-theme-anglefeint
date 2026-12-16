import { bindCssMeasurements } from '../effects/css-measurements.js';

export function initArticleChrome() {
  const header = document.querySelector('body > header');
  const main = document.querySelector('main.ai-content');
  const toast = document.querySelector('.ai-stage-toast');
  if (!header || !main) {
    return;
  }
  // The fixed toast is a sibling of main and cannot inherit main's custom property.
  return bindCssMeasurements(
    [main, toast].filter(Boolean).map((target) => ({
      source: header,
      target,
      property: '--article-nav-height',
    }))
  );
}
