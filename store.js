/* Everything a person saves stays in their own browser: text in localStorage, sample photos in IndexedDB. */
(function (root) {
  const NAME = "prompt-library";
  const empty = () => ({ favs: [], recent: [], copies: {}, votes: {}, notes: {}, saved: [], templates: [], chains: [], history: [], activity: [] });
  let data = empty();
  try { data = Object.assign(empty(), JSON.parse(localStorage.getItem(NAME)) || {}); } catch { /* blocked or damaged: start empty */ }
  const save = () => { try { localStorage.setItem(NAME, JSON.stringify(data)); return true; } catch { return false; } };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const Store = {
    get data() { return data; },
    save, id,
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } },
    isFav: x => data.favs.includes(x),
    toggleFav(x) { data.favs = data.favs.includes(x) ? data.favs.filter(f => f !== x) : [x, ...data.favs]; save(); return data.favs.includes(x); },
    copied(promptId, title, text) {
      data.recent = [{ id: promptId, title, text, at: Date.now() }, ...data.recent.filter(r => r.text !== text)].slice(0, 20);
      if (promptId) data.copies[promptId] = (data.copies[promptId] || 0) + 1;
      save();
    },
    add(list, item, max) { data[list] = [Object.assign({ id: id(), at: Date.now() }, item), ...data[list]].slice(0, max || 200); return save(); },
    update(list, itemId, change) { data[list] = data[list].map(x => (x.id === itemId ? Object.assign({}, x, change) : x)); return save(); },
    remove(list, itemId) { data[list] = data[list].filter(x => x.id !== itemId); save(); },
    // One line for everything that leaves the device. The content itself is not kept.
    sent(to, what) { this.add("activity", { to, what }, 100); if (this.onSent) this.onSent(); },
    export: () => JSON.stringify({ app: NAME, version: 1, data: Object.assign({}, data, { activity: [] }) }, null, 2),
    import(text) {
      const file = JSON.parse(text);
      if (file.app !== NAME || !file.data) throw new Error("not a backup");
      const next = empty();
      for (const k of Object.keys(next)) {
        const v = file.data[k];
        if (v === undefined || k === "activity") continue;
        if (Array.isArray(next[k]) !== Array.isArray(v) || typeof v !== "object" || !v) throw new Error("damaged backup");
        next[k] = v;
      }
      next.activity = data.activity;
      data = next; save();
    },
    clear() { data = empty(); try { localStorage.clear(); sessionStorage.clear(); } catch { /* blocked */ } return Samples.clear(); }
  };

  // Sample photos and videos: { id, prompt, title, text, before, after, ai, at }
  const open = () => new Promise((ok, no) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("samples", { keyPath: "id" });
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  async function tx(mode, run) {
    const db = await open();
    return new Promise((ok, no) => {
      const t = db.transaction("samples", mode), r = run(t.objectStore("samples"));
      t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); };
    });
  }
  const Samples = {
    all: () => tx("readonly", s => s.getAll()).catch(() => []),
    add: x => tx("readwrite", s => s.put(Object.assign({ id: id(), at: Date.now() }, x))),
    remove: x => tx("readwrite", s => s.delete(x)),
    clear: () => tx("readwrite", s => s.clear()).catch(() => {})
  };
  root.Store = Store; root.Samples = Samples;
})(globalThis);
