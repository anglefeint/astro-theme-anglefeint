import { createEffectScope } from '../effects/lifecycle.js';
import { DECODER_INPUT_LIMIT } from './common.js';

// Closed history holds summaries only; decoding/export retain the original records.
export function renderDecoderHistory(
  root,
  records,
  { labels, pageLabels, formatName, onBack, signal }
) {
  const scope = createEffectScope('decoder-history');
  if (signal?.aborted) {
    scope.dispose();
    return scope.dispose;
  }
  if (signal) {
    scope.listen(signal, 'abort', scope.dispose, { once: true });
  }
  const doc = root.ownerDocument;
  root.replaceChildren();
  records.forEach((record, index) => {
    const item = doc.createElement('li');
    const details = doc.createElement('details');
    const summary = doc.createElement('summary');
    summary.textContent = formatName(record.format);
    details.append(summary);
    function expand() {
      if (!details.open) {
        return;
      }
      details.removeEventListener('toggle', expand);
      for (const [label, value] of [
        [labels.input, record.input],
        [labels.output, record.text],
      ]) {
        const heading = doc.createElement('p');
        heading.textContent = label;
        const content = doc.createElement('pre');
        content.textContent = value;
        details.append(heading, content);
      }
      if (record.steps) {
        const steps = doc.createElement('ol');
        for (const key of record.steps) {
          const li = doc.createElement('li');
          li.textContent = pageLabels[key];
          steps.append(li);
        }
        details.append(steps);
      }
      const back = doc.createElement('button');
      back.type = 'button';
      back.textContent = pageLabels.back;
      back.disabled = record.text.length > DECODER_INPUT_LIMIT;
      scope.listen(back, 'click', () => onBack(record, index));
      details.append(back);
    }
    scope.listen(details, 'toggle', expand);
    item.append(details);
    root.append(item);
  });
  return scope.dispose;
}
