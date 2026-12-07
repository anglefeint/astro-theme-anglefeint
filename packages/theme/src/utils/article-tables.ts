import { parse, type HTMLElement } from 'node-html-parser';

/** Build-time presentation only: keep native tables readable without client-side DOM work. */
export function wrapArticleTables(html: string): string {
  if (!/<table[\s>]/i.test(html)) return html;
  const root = parse(html);
  for (const table of root.querySelectorAll('table')) {
    // Author-supplied scroll containers and nested tables keep their existing ownership.
    if (table.closest('.article-table-scroll') || table.parentNode?.closest('table')) continue;
    const columns = Math.max(
      1,
      ...table
        .querySelectorAll('tr')
        .filter((row) => row.closest('table') === table)
        .map((row) =>
          row.childNodes.reduce((count, cell) => {
            if (!['TH', 'TD'].includes((cell as HTMLElement).tagName)) return count;
            const span = Number.parseInt((cell as HTMLElement).getAttribute('colspan') ?? '1', 10);
            return count + Math.min(1000, Math.max(1, span || 1));
          }, 0)
        )
    );
    const wrapper = parse(
      `<div class="article-table-scroll" tabindex="0" style="--article-table-columns:${columns}"></div>`
    ).firstChild as HTMLElement;
    table.replaceWith(wrapper);
    wrapper.appendChild(table);
  }
  return root.toString();
}
