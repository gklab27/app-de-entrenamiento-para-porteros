// Versión completa: límites de la gratuita, compra y código de acceso. La parte que cobra está en servidor/pago.mjs.
// Se compra en la web con venta, que lleva <meta name="gk-pago"> y está en SITIO. Las demás copias tienen los mismos límites y mandan a comprar allí.
// En localhost, para las pruebas, la app está abierta entera.
const Pago = (() => {
  const SITIO = 'https://gklab.vladrevnic7.workers.dev', aqui = !!document.querySelector('meta[name="gk-pago"]'), DIA = 864e5;
  const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  let info = aqui ? lee('gk-pago') : null, acc = lee('gk-acceso');
  const pide = async (ruta, datos) => {
    let r; try { r = await fetch('/api/' + ruta, datos ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos) } : { cache: 'no-store' }); return await r.json(); }
    catch { return { ok: false, error: r && r.status < 500 ? 'stripe' : 'red' }; }
  };
  const entra = r => { acc = { correo: r.correo, codigo: r.codigo, t: Date.now() }; pon('gk-descuento', null); pon('gk-acceso', acc); pon('gk-compra', null); };
  const P = {
    LIM: { teams: 1, keepers: 2, sessions: 5 }, SITIO, aqui, f: { nombre: '', correo: '', acepto: false, codigo: '', descuento: '' }, rebaja: null, error: '', busy: '', aviso: '',
    get on() { return aqui ? !!info?.activo : !!SITIO && location.origin !== SITIO && location.hostname !== 'localhost'; }, get full() { return !P.on || !!acc; }, get acc() { return acc; }, get info() { return info || {}; },
    // Pregunta si la venta está abierta, recoge la vuelta de Stripe y, una vez por semana, comprueba que la compra sigue valiendo. Sin conexión no quita nada
    async start(pinta) {
      if (!aqui) return; const u = new URL(location.href), v = u.searchParams.get('pago');
      if (v) { u.searchParams.delete('pago'); history.replaceState(null, '', u); if (v === 'no') P.aviso = 'no'; else pon('gk-compra', v); }
      const i = await pide('pago'); if ('activo' in i) { info = i; pon('gk-pago', i); } pinta();
      const d = lee('gk-descuento'); if (d && !acc && info?.promo) { P.f.descuento = d; await P.descuenta(pinta, true); }
      const c = lee('gk-compra'); if (c && !acc) await P.recoge(c, pinta);
      if (acc && Date.now() - acc.t > 7 * DIA) { const r = await pide('acceso', acc); if (r.ok) entra(r); else if (/^(no|devuelto)$/.test(r.error)) { acc = null; pon('gk-acceso', null); P.error = r.error; pinta(); } }
    },
    // Bizum y algunos bancos tardan unos segundos en confirmar
    async recoge(c, pinta) {
      P.busy = 'recoge'; pinta(); let r;
      for (let n = 0; n < 8; n++) { r = await pide('acceso?sesion=' + encodeURIComponent(c)); if (r.ok || !/^(pendiente|red)$/.test(r.error)) break; await new Promise(k => setTimeout(k, 2500)); }
      P.busy = ''; if (r.ok) { entra(r); P.aviso = 'hecho'; } else { P.error = r.error; if (r.error === 'no' || r.error === 'devuelto') pon('gk-compra', null); } pinta();
    },
    async paga(pinta) { P.error = P.aviso = ''; P.busy = 'paga'; pinta(); const r = await pide('pago', { ...P.f, idioma: Idioma.id }); if (r.ok && /^https:\/\/|^http:\/\/localhost/.test(r.url)) return location.assign(r.url); P.busy = ''; P.error = r.error || 'stripe'; if (P.error === 'descuento') P.quita(); pinta(); },
    // Comprueba el código de descuento y enseña el precio rebajado antes de pagar. Se recuerda por si se vuelve de Stripe sin pagar
    async descuenta(pinta, solo) {
      if (!P.f.descuento.trim()) return; P.error = P.aviso = ''; P.busy = 'descuento'; pinta(); const r = await pide('descuento', { codigo: P.f.descuento }); P.busy = '';
      if (r.ok) { P.rebaja = r; P.f.descuento = r.codigo; pon('gk-descuento', r.codigo); } else if (r.error === 'descuento') { P.quita(); if (!solo) P.error = 'descuento'; } else if (!solo) P.error = r.error; pinta();
    },
    quita() { P.rebaja = null; P.f.descuento = ''; pon('gk-descuento', null); },
    async activa(pinta) { P.error = P.aviso = ''; P.busy = 'activa'; pinta(); const r = await pide('acceso', { correo: P.f.correo, codigo: P.f.codigo }); P.busy = ''; if (r.ok) { entra(r); P.aviso = 'hecho'; } else P.error = r.error; pinta(); }
  };
  // Al volver atrás desde Stripe el navegador puede enseñar la página como estaba
  addEventListener('pageshow', e => { if (e.persisted && P.busy === 'paga') { P.busy = ''; P.pinta?.(); } });
  return P;
})();
