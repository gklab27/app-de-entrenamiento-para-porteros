// Copia automática del cuaderno, solo para quien ha comprado y en la web con venta. La parte del servidor está en servidor/nube.mjs.
// Todo se cifra aquí con una clave que sale del código de compra. Al servidor llegan datos cifrados, sin nombres ni tipos.
// En cada dispositivo manda su propio cuaderno: la app funciona igual sin conexión y la copia se pone al día cuando se puede.
const Nube = (() => {
  const NO = { on: false, puede: false, codigo: false, hay: false, fase: '', error: '', start() { }, mira() { }, ya() { } }, A = window.EDP_WEB?.almacen;
  if (!Pago.aqui || !A || !crypto.subtle) return NO;
  const enc = new TextEncoder(), dec = new TextDecoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, de64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const lee = k => { try { return localStorage.getItem(k); } catch { return null; } }, pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
  const limpio = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^GK(?=.{12}$)/, '');

  // ───────── Claves
  let llave, de = '';      // «de» es el código del que ha salido la clave que hay en memoria
  async function claves() {
    const c = limpio(Pago.acc?.codigo || ''); if (!c) return null; if (de === c) return llave;
    const m = await crypto.subtle.importKey('raw', await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('gk-lab-cuaderno-1'), iterations: 310000 }, await crypto.subtle.importKey('raw', enc.encode(c), 'PBKDF2', false, ['deriveBits']), 256), 'HKDF', false, ['deriveKey']);
    const saca = (info, alg, uso) => crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: enc.encode(info) }, m, alg, false, uso);
    llave = { datos: await saca('datos', { name: 'AES-GCM', length: 256 }, ['encrypt', 'decrypt']), rutas: await saca('rutas', { name: 'HMAC', hash: 'SHA-256', length: 256 }, ['sign']), pase: hex(await crypto.subtle.digest('SHA-256', enc.encode('gk-nube:' + c))) };
    de = c; return llave;
  }
  const nombre = async (K, p) => hex(await crypto.subtle.sign('HMAC', K.rutas, enc.encode(p))).slice(0, 32);
  async function cierra(K, k, p, texto) { const iv = crypto.getRandomValues(new Uint8Array(12)), x = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(k) }, K.datos, enc.encode(p + '\n' + texto))), u = new Uint8Array(12 + x.length); u.set(iv); u.set(x, 12); return b64(u); }
  async function abre(K, k, c) { const u = de64(c), t = dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12), additionalData: enc.encode(k) }, K.datos, u.subarray(12))), i = t.indexOf('\n'); return [t.slice(0, i), t.slice(i + 1)]; }

  // ───────── Juntar dos versiones del mismo dato a partir de la última que tenían en común
  const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // l = este dispositivo, r = la copia, b = la común. Lo que solo ha cambiado uno se respeta. Si los dos han tocado lo mismo queda lo de este
  // dispositivo, que es el que se está usando; si no se sabe qué había antes, queda lo de la copia. Un borrado nunca gana a un cambio
  function junta(b, l, r, sin = b === undefined) {
    if (igual(l, r) || igual(r, b)) return l; if (igual(l, b)) return r; if (l === undefined) return r; if (r === undefined) return l;
    if (obj(l) && obj(r)) { const o = {}; for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) { const v = junta(obj(b) ? b[k] : undefined, l[k], r[k], sin); if (v !== undefined) o[k] = v; } return o; }
    return sin ? r : l;
  }
  // De las fotos no se guarda la versión común, que ocuparía el doble: basta una huella para saber si han cambiado
  function marca(p, t) { if (!p.startsWith('photos/')) return t; let a = 0xdeadbeef, c = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const x = t.charCodeAt(i); a = Math.imul(a ^ x, 2654435761); c = Math.imul(c ^ x, 1597334677); } return `#${t.length}.${(a >>> 0).toString(36)}.${(c >>> 0).toString(36)}`; }
  const vale = (p, d) => /^(teams|keepers|photos|sessions|evals|drills|prefs)\/[\w-]{1,60}$/.test(p) && obj(d) && (!/^(sessions|evals)\//.test(p) || /^\d{4}-\d\d-\d\d$/.test(d.date));
  const nueva = id => ({ cuaderno: id || '', desde: 0, docs: {} });

  // ───────── Conversación con el servidor
  const GRANDE = 1.6e6, plazo = ms => AbortSignal.timeout?.(ms);      // GRANDE es el tope por dato, igual que en servidor/nube.mjs. Los iPhone antiguos no tienen «timeout»
  async function pide(op, K, cuerpo) {
    let r; try { r = await fetch('/api/cuaderno/' + op, { method: 'POST', headers: { 'content-type': 'application/json', 'x-gk-auth-pase': K.pase, 'x-gk-auth-correo': encodeURIComponent(Pago.acc?.correo || '') }, body: JSON.stringify(cuerpo || {}), signal: plazo(40000) }); } catch { return { ok: false, error: 'red' }; }
    return r.json().catch(() => ({ ok: false, error: 'nube' }));
  }
  const quedan = (docs, base) => { const l = []; for (const [p, d] of docs) { const t = JSON.stringify(d), b = base.docs[p]; if (!b || b.j !== marca(p, t)) l.push([p, b?.n || 0, t]); } for (const [p, b] of Object.entries(base.docs)) if (b.j !== null && !docs.has(p)) l.push([p, b.n, null]); return l; };
  // Una vuelta entera: manda lo que ha cambiado aquí, recoge lo de los demás dispositivos y repite hasta que todo coincide
  async function vuelta(K) {
    let pasos = 0, traidos = 0, roto = 0; const no = {};
    for (; ;) {
      if (++pasos > 60) return { error: 'nube' };
      let { docs, base } = await A.lee(); base ||= nueva();
      // No queda ni un dato pero había copia: ante la duda no se borra todo de golpe en los demás dispositivos, se recupera
      if (!docs.size && Object.keys(base.docs).length) { base = nueva(); await A.cambia(() => ({ base })); }
      const lote = []; let peso = 0, falta = false;
      for (const [p, n, t] of quedan(docs, base)) { if (no[p] === t) continue; if (lote.length && (peso + (t?.length || 0) > 7e5 || lote.length >= 200)) { falta = true; break; } peso += t?.length || 0; const k = await nombre(K, p), c = t === null ? null : await cierra(K, k, p, t); if (c?.length > GRANDE) { no[p] = t; no._ = 'grande'; continue; } lote.push({ p, t, k, n, c }); }
      const r = await pide('junta', K, { cuaderno: base.cuaderno, desde: base.desde, cambios: lote.map(({ k, n, c }) => ({ k, n, c })) });
      if (r.error === 'otra') { await A.cambia(() => ({ base: nueva(r.cuaderno) })); continue; }
      if (!r.ok) return { error: r.error || 'nube' };
      const sabe = {}; for (const [p, b] of Object.entries(base.docs)) sabe[b.k] = p; for (const x of lote) sabe[x.k] = x.p;
      const llegan = [], malos = []; for (const x of [...r.choques, ...r.cosas]) {
        if (x.c === null) { if (sabe[x.k]) llegan.push([sabe[x.k], x.k, x.n, null]); continue; }
        try { const [p, t] = await abre(K, x.k, x.c); if (!vale(p, JSON.parse(t))) throw 0; llegan.push([p, x.k, x.n, t]); } catch { roto++; if (sabe[x.k]) malos.push([sabe[x.k], x.k, x.n]); }
      }
      for (const x of lote) if (r.no[x.k]) { no[x.p] = x.t; no._ = r.no[x.k]; }
      let medio = false;
      await A.cambia((ahora, base2) => {
        const base = base2 || nueva(), pon = new Map(), quita = new Set(); base.cuaderno = r.cuaderno; medio = ocupado();
        for (const x of lote) if (r.hechos[x.k]) base.docs[x.p] = { k: x.k, n: r.hechos[x.k], j: x.t === null ? null : marca(x.p, x.t) };
        // Con una ficha abierta a medio escribir no se cambia nada debajo: lo de los demás dispositivos espera a que se cierre
        if (medio) return { base };
        for (const [p, k, n, t] of llegan) {
          const b = base.docs[p]; if (b && n <= b.n) continue;
          const d = ahora.get(p), l = d === undefined ? null : JSON.stringify(d), cambiado = l === null ? !!b && b.j !== null : b?.j !== marca(p, l); let q = t;
          if (cambiado && l !== null) q = t === null ? l : JSON.stringify(junta(b?.j && b.j[0] !== '#' ? JSON.parse(b.j) : undefined, d, JSON.parse(t)));
          if (q === null) { if (l !== null) { quita.add(p); ahora.delete(p); traidos++; } } else if (q !== l) { const v = JSON.parse(q); pon.set(p, v); ahora.set(p, v); traidos++; }
          base.docs[p] = { k, n, j: t === null ? null : marca(p, t) };
        }
        // Un dato que ha llegado estropeado se repara mandando el de aquí en la siguiente vuelta
        for (const [p, k, n] of malos) if (!(base.docs[p]?.n >= n)) base.docs[p] = { k, n, j: ahora.has(p) ? '' : null };
        base.desde = Math.max(base.desde, r.hasta); return { pon, quita, base };
      });
      if (medio) { if (falta) continue; return { medio }; } if (r.mas || falta || r.choques.length) continue;
      const f = await A.lee(), q = quedan(f.docs, f.base || nueva()).filter(([p, , t]) => no[p] !== t); if (!q.length) return { traidos, roto, lleno: no._ };
    }
  }

  // ───────── Cuándo se hace
  // Con «ocupado» se manda lo de aquí, pero lo que llega de fuera espera
  let pinta = () => { }, ocupado = () => false, corre = null, otra = false, reloj = 0, falla = 0;
  const N = {
    fase: '', error: '', hay: false, cuando: +lee('gk-nube-t') || 0, pendiente: false, avisar: () => { },
    get on() { return !!Pago.acc?.codigo && lee('gk-nube') === 'si'; }, get puede() { return !!Pago.acc; }, get codigo() { return !!Pago.acc?.codigo; }, get visto() { return lee('gk-nube'); },
    start(o) {
      ({ pinta, ocupado, avisar: N.avisar } = o); A.al(() => { if (N.on) { N.pendiente = true; luego(2500); pinta(); } });
      addEventListener('online', () => N.ya()); document.addEventListener('visibilitychange', () => { if (!document.hidden || N.pendiente) N.ya(); });
      setInterval(() => { if (!document.hidden) N.ya(); }, 3e5); N.mira();
    },
    // Al abrir la app o meter el código. Si la copia ya está en marcha en otro dispositivo y este está vacío, se une solo.
    // Si aquí ya hay un cuaderno se pregunta antes, por si dos entrenadores han compartido el código: juntarlos mezclaría sus porteros
    async mira() {
      if (!N.codigo) return; if (N.on) return N.ya();
      const r = await pide('estado', await claves()); N.hay = !!(r.ok && r.activa); if (!N.hay || N.on) return pinta();
      if ([...(await A.lee()).docs.keys()].some(p => !p.startsWith('prefs/'))) return pinta();
      pon('gk-nube', 'si'); const x = await N.ya(); if (x?.traidos) N.avisar(x.traidos);
    },
    async activa() { N.fase = 'activa'; N.error = ''; pinta(); const K = await claves(), r = K ? await pide('activa', K) : { error: 'codigo' }; N.fase = ''; if (!r.ok) { N.error = r.error; pinta(); return false; } pon('gk-nube', 'si'); const x = await N.ya(); if (N.hay && x?.traidos) N.avisar(x.traidos); return true; },
    ahora_no() { pon('gk-nube', 'no'); pinta(); },
    // Borra la copia del servidor. El cuaderno de este dispositivo no se toca, y los demás dispositivos dejan de copiar en cuanto lo ven
    async borra() { N.fase = 'borra'; N.error = ''; pinta(); await corre; const r = await pide('borra', await claves()); N.fase = ''; if (!r.ok) { N.error = r.error; pinta(); return false; } await fuera(); return true; },
    // Pone la copia al día. Si ya hay una vuelta en marcha, se hace otra al terminar
    ya() {
      if (!N.on) return Promise.resolve(); if (corre) { otra = true; return corre; } clearTimeout(reloj); if (ocupado() && !N.pendiente) { luego(5000); return Promise.resolve(); }
      return corre = (async () => {
        N.fase = 'copia'; pinta(); let r; const va = async () => { try { return await vuelta(await claves()); } catch (e) { console.error('copia', e); return { error: 'nube' }; } };
        // Con la app abierta en dos pestañas, la copia la hace una cada vez
        r = navigator.locks ? await navigator.locks.request('gk-nube', { signal: plazo(30000) }, va).catch(() => ({ error: 'nube' })) : await va(); N.fase = ''; corre = null;
        if (r.error) { N.error = r.error; if (/^(apagada|no|devuelto)$/.test(r.error)) { await fuera(r.error); return r; } falla++; luego(Math.min(6e5, 15e3 * 2 ** falla)); }
        else { falla = 0; N.error = r.lleno || ''; N.pendiente = false; if (r.medio) luego(5000); else { N.cuando = Date.now(); pon('gk-nube-t', N.cuando); } }
        if (otra) { otra = false; luego(800); } pinta(); return r;
      })();
    }
  };
  async function fuera(e) { clearTimeout(reloj); N.hay = false; pon('gk-nube', 'no'); pon('gk-nube-t', null); N.cuando = 0; N.pendiente = false; N.error = e || ''; await A.cambia(() => ({})); pinta(); }
  const luego = ms => { clearTimeout(reloj); reloj = setTimeout(() => N.ya(), ms); };
  N._ = { junta, vuelta };
  return N;
})();

// Uso sin conexión e instalación, solo para quien ha comprado: a quien está mirando la página de venta no se le guarda nada
const Offline = (() => {
  const O = { puede: Pago.aqui && 'serviceWorker' in navigator && !!window.caches, lista: false, fallo: false, prompt: null, suelta: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, start() { }, mira() { } }; if (!O.puede) return O;
  let pinta = () => { }, ocupado = () => false, nueva = () => { }, reg = null, visto = 0; const antes = !!navigator.serviceWorker.controller;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); O.prompt = e; pinta(); }); addEventListener('appinstalled', () => { O.prompt = null; pinta(); });
  // La versión nueva entra al abrir la app. Si ya está abierta se avisa, y nunca se recarga con una ficha a medio escribir
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (antes && !ocupado()) location.reload(); });
  Object.assign(O, {
    start(o) { ({ pinta, ocupado, nueva } = o); O.mira(true); document.addEventListener('visibilitychange', () => { if (!document.hidden && reg && Date.now() - visto > 36e5) { visto = Date.now(); reg.update().catch(() => { }); } }); },
    async mira(alAbrir) {
      try {
        // Sin acceso (una compra devuelta) se quita lo guardado, también lo que se haya colado mientras se quitaba la vez anterior
        if (!Pago.acc) { const r = await navigator.serviceWorker.getRegistration(); if (alAbrir) { r?.active?.postMessage('fuera'); await r?.unregister(); for (const n of await caches.keys()) if (n.startsWith('gk-')) await caches.delete(n); } return; }
        reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); visto = Date.now(); if (reg.waiting && antes && alAbrir) return O.actualiza();
        reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) nueva(); }); });
        reg.installing?.addEventListener('statechange', e => { if (e.target.state === 'redundant' && !reg.active) { O.fallo = true; pinta(); } });
        const r = await navigator.serviceWorker.ready; O.lista = true; O.fallo = false; pinta();
        r.active.postMessage({ guarda: performance.getEntriesByType('resource').map(x => new URL(x.name)).filter(u => u.origin === location.origin && /^\/(rffm\.json$|cal\/|escudos\/|ligas\/)/.test(u.pathname)).map(u => u.pathname) });
      } catch (e) { O.fallo = !O.lista; pinta(); }
    },
    actualiza() { reg?.waiting?.postMessage('ya'); },
    async instala() { const p = O.prompt; if (!p) return; O.prompt = null; await p.prompt(); pinta(); }
  });
  return O;
})();
