export function indexArchive(rows: NodeListOf<HTMLLIElement>) {
  const entries = Array.from(rows, (row) => {
    const tags: string[] = JSON.parse(row.dataset.tags!);
    const text = [row.querySelector('a')!.textContent, ...tags].join(' ').toLowerCase();
    return { row, text };
  });

  return function filterRows(term: string) {
    const visible: HTMLLIElement[] = [];
    const firstByMonth = new Map<string, HTMLLIElement>();
    for (const { row, text } of entries) {
      const hidden = !text.includes(term);
      if (row.hidden !== hidden) {
        row.hidden = hidden;
      }
      if (!hidden) {
        visible.push(row);
        const month = row.dataset.month!;
        if (!firstByMonth.has(month)) {
          firstByMonth.set(month, row);
        }
      }
    }
    return { visible, firstByMonth };
  };
}
