export interface TocItem {
  title: string;
  url: string;
  items: TocItem[];
}

export interface TocEntry {
  title: string;
  id: string;
  depth: number;
}

/** Two levels at most; a lone top-level heading is skipped so its sections show. */
export function flattenToc(items: TocItem[] = []): TocEntry[] {
  const roots =
    items.length === 1 && items[0].items.length ? items[0].items : items;
  return roots.flatMap((item) => [
    { title: item.title, id: item.url.replace(/^#/, ""), depth: 0 },
    ...item.items.map((child) => ({
      title: child.title,
      id: child.url.replace(/^#/, ""),
      depth: 1,
    })),
  ]);
}
