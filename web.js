// Versión web (fuera de claude.ai): guarda el cuaderno en el propio navegador con IndexedDB, sin enviar nada a ningún servidor.
// Ofrece a app.js las mismas cuatro piezas que claude.ai: db, user, downloads y assets. Dentro de claude.ai no hace nada.
(() => {
  if (window.claude?.use || !/^https?:$/.test(location.protocol)) return;
  const done = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const fail = e => Object.assign(new Error(e?.message || 'local'), { code: e?.name === 'QuotaExceededError' ? 'quota_exceeded' : 'local' });
  const files = new Map(), urls = new Map(), subs = new Map(), id = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel('app-para-edp') : null;
  // El nombre interno «app-para-edp» no se cambia: es donde los entrenadores ya tienen guardado su cuaderno
  let idb, asked;
  const read = store => idb.transaction(store).objectStore(store);
  let avisa = () => { };      // la copia automática (nube.js) se entera así de que el entrenador ha guardado algo
  const write = (store, fn, tell) => new Promise((ok, no) => {
    const t = idb.transaction(store, 'readwrite'); fn(t.objectStore(store));
    t.oncomplete = () => { chan?.postMessage(tell); if (store === 'docs') avisa(); ok(); }; t.onerror = t.onabort = () => no(fail(t.error));
  }).catch(e => { throw e.code === 'quota_exceeded' ? e : fail(e); });
  // Pide al navegador que no borre estos datos por falta de espacio. Solo tras el primer guardado
  const keep = () => { if (!asked) { asked = 1; navigator.storage?.persist?.().catch(() => { }); } };
  const under = p => IDBKeyRange.bound(p + '/', p + '/\uffff');
  const loadFiles = async () => { for (const f of await done(read('files').getAll())) files.set(f.id, f); };

  const ready = (async () => {
    const r = indexedDB.open('app-para-edp', 1); r.onupgradeneeded = () => { r.result.createObjectStore('docs'); r.result.createObjectStore('files', { keyPath: 'id' }); };
    idb = await done(r); idb.onversionchange = () => idb.close(); await loadFiles();
    const used = new Set((await done(read('docs').getAll())).flatMap(d => Array.isArray(d.files) ? d.files.map(f => f.id) : []));      // archivos que ya no están en ninguna sesión
    const old = [...files.values()].filter(f => !used.has(f.id) && Date.now() - f.t > 864e5); if (old.length) await write('files', s => old.forEach(f => { s.delete(f.id); files.delete(f.id); }), 'files');
  })();
  ready.catch(() => { });
  chan?.addEventListener('message', e => e.data === 'files' ? loadFiles() : subs.get(e.data)?.());

  const db = {
    doc: p => { const list = p.slice(0, p.lastIndexOf('/')); return { set: d => write('docs', s => s.put(d, p), list).then(keep), delete: () => write('docs', s => s.delete(p), list) }; },
    collection: p => ({
      onSnapshot(f, err) {
        const go = async () => { try { const s = read('docs'), [k, v] = await Promise.all([done(s.getAllKeys(under(p))), done(s.getAll(under(p)))]); f({ docs: k.map((x, i) => ({ id: x.slice(p.length + 1), data: () => v[i] })), metadata: { fromCache: false } }); } catch (e) { err?.(fail(e)); } };
        subs.set(p, go); go(); return () => subs.delete(p);
      }
    })
  };
  const assets = {
    async upload(b) {
      if (!/^(image\/(jpeg|png|webp|gif)|application\/pdf|video\/(mp4|webm))$/.test(b.type)) throw Object.assign(new Error('Ese tipo de archivo no se puede adjuntar. Prueba con PDF, fotos o vídeos MP4.'), { code: 'unsupported_type' });
      const f = { id: id(), blob: new Blob([b], { type: b.type }), t: Date.now() }; await write('files', s => s.put(f), 'files'); files.set(f.id, f); keep(); return { id: f.id, contentType: b.type };
    }
  };
  const downloads = { async save({ filename, data }) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), a = Object.assign(document.createElement('a'), { href: u, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); } };
  // Lo que necesita nube.js: leer el cuaderno entero y cambiarlo de una vez. «nube/base» es lo último que se sabe que hay en la copia; va en el
  // mismo almacén que el cuaderno para que, si el navegador lo borra, se pierdan a la vez y no parezca que el entrenador lo ha borrado todo
  const RAIZ = 'data/users/local/lists/', BASE = 'nube/base';
  const todo = async s => { const [k, v] = await Promise.all([done(s.getAllKeys(under(RAIZ.slice(0, -1)))), done(s.getAll(under(RAIZ.slice(0, -1))))]); return new Map(k.map((x, i) => [x.slice(RAIZ.length), v[i]])); };
  const almacen = {
    al: f => { avisa = f; },
    async lee() { await ready; const s = read('docs'), [docs, base] = await Promise.all([todo(s), done(s.get(BASE))]); return { docs, base }; },
    // «fn» recibe lo que hay en ese instante y dice qué poner y qué quitar. Todo o nada, en una sola transacción
    async cambia(fn) {
      await ready; const t = idb.transaction('docs', 'readwrite'), s = t.objectStore('docs'), fin = new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(fail(t.error)); }), listas = new Set();
      try { const [docs, base] = await Promise.all([todo(s), done(s.get(BASE))]), r = fn(docs, base); for (const [p, d] of r.pon || []) { s.put(d, RAIZ + p); listas.add(p.split('/')[0]); } for (const p of r.quita || []) { s.delete(RAIZ + p); listas.add(p.split('/')[0]); } r.base ? s.put(r.base, BASE) : s.delete(BASE); }
      catch (e) { try { t.abort(); } catch { } fin.catch(() => { }); throw e; }
      await fin; for (const l of listas) { chan?.postMessage(RAIZ + l); subs.get(RAIZ + l)?.(); }
    }
  };
  const parts = { db, assets, downloads, user: { id: async () => 'local' } };

  window.claude = { use: async n => { if (n !== 'downloads') await ready; return parts[n] || null; } };
  window.EDP_WEB = {
    almacen,
    url: i => { if (!urls.has(i) && files.has(i)) urls.set(i, URL.createObjectURL(files.get(i).blob)); return urls.get(i) || ''; },
    ios: (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !navigator.standalone
  };
})();
