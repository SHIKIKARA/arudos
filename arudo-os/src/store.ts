export interface Base { id: string; version: number; updatedAt: string; deletedAt: string | null }
export interface Note extends Base { title: string; body: string }
export interface Task extends Base { title: string; done: boolean }

/** Repository: ganti isinya dengan SQLite/IndexedDB tanpa mengubah UI. */
export function repo<T extends Base>(key: string) {
  const read = (): T[] => {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    try { return JSON.parse(raw) as T[]; }
    catch { localStorage.setItem(`${key}.rusak`, raw); return []; }
  };
  const write = (items: T[]) => {
    try { localStorage.setItem(key, JSON.stringify(items)); }
    catch { alert("Gagal menyimpan: penyimpanan penuh atau diblokir."); }
  };
  const update = (id: string, patch: Partial<T>) =>
    write(read().map(i => i.id === id
      ? { ...i, ...patch, version: i.version + 1, updatedAt: new Date().toISOString() } : i));
  return {
    list: () => read().filter(i => !i.deletedAt),
    add(data: Omit<T, keyof Base>): T {
      const item = { ...data, id: crypto.randomUUID(), version: 1,
        updatedAt: new Date().toISOString(), deletedAt: null } as T;
      write([item, ...read()]);
      return item;
    },
    update,
    remove: (id: string) => update(id, { deletedAt: new Date().toISOString() } as Partial<T>),
  };
}
