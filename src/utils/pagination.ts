export type PageItem = number | 'gap';

const EDGE_PAGES = 1;
const SIBLING_PAGES = 1;

export function pageItems(page: number, pageCount: number): PageItem[] {
  const shown = new Set<number>();
  for (let index = 1; index <= Math.min(EDGE_PAGES, pageCount); index += 1) shown.add(index);
  for (let index = Math.max(1, pageCount - EDGE_PAGES + 1); index <= pageCount; index += 1) shown.add(index);
  for (let index = Math.max(1, page - SIBLING_PAGES); index <= Math.min(pageCount, page + SIBLING_PAGES); index += 1) shown.add(index);

  const sorted = [...shown].sort((a, b) => a - b);
  return sorted.flatMap((value, position) => {
    const previous = sorted[position - 1];
    if (previous === undefined || value - previous === 1) return [value];
    if (value - previous === 2) return [previous + 1, value];
    return ['gap', value];
  });
}
