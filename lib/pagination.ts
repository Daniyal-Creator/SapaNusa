export type Page<Item> = {
  items: Item[];
  /** Indeks halaman yang benar-benar ditampilkan, sudah dibatasi ke halaman yang ada. */
  pageIndex: number;
  pageCount: number;
  /** Nomor urut item pertama dan terakhir di halaman ini, dimulai dari 1; 0 bila kosong. */
  firstItemNumber: number;
  lastItemNumber: number;
};

export function getPage<Item>(
  allItems: readonly Item[],
  requestedPageIndex: number,
  pageSize: number,
): Page<Item> {
  const pageCount = Math.max(1, Math.ceil(allItems.length / pageSize));
  const pageIndex = Math.min(Math.max(requestedPageIndex, 0), pageCount - 1);
  const start = pageIndex * pageSize;
  const items = allItems.slice(start, start + pageSize);

  return {
    items,
    pageIndex,
    pageCount,
    firstItemNumber: items.length === 0 ? 0 : start + 1,
    lastItemNumber: start + items.length,
  };
}
