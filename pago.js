// Versión completa: quién la tiene, compra y código de acceso. La parte que cobra está en servidor/pago.mjs.
// Se compra en la web con venta, que lleva <meta name="gk-pago"> y está en SITIO. Las demás copias también están cerradas y mandan a comprar allí.
// En localhost, para las pruebas, la app está abierta entera.
const Pago = (() => {
  const SITIO = 'https://gklab.vladrevnic7.workers.dev', aqui = !!document.querySelector('meta[name="gk-pago"]'), DIA = 864e5;
  // La oferta que se anuncia en el inicio. Quien decide el precio es el servidor: tiene que coincidir con PROMO en servidor/pago.mjs
  const OFERTA = { codigo: 'GKLAB27', precio: 399, hasta: Date.parse('2027-01-04T00:00:00+01:00') };
  // Acceso del dueño: huellas de su código personal, de su cuenta en claude.ai y de su copia de seguridad. Con ellas no se puede averiguar ninguno
  const MIO = ['1db2faaad5fbbfcb18d61a89d86c5a2480203830e2dcfe5b01c348873610c649', '54ebc0e5230730c08b83e9546e4b271c792cd0acc14c6273fa4697d4d8dbc90c', '1ae2f3c5b6b81c633a1a051468848003c346cd9db23d8a2eec497753b9a9b23c'];
  const mio = async x => { try { return MIO.includes([...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('gk-lab:' + x)))].map(b => b.toString(16).padStart(2, '0')).join('')); } catch { return false; } };
  const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  let info = aqui ? lee('gk-pago') : null, acc = lee('gk-acceso');
  const pide = async (ruta, datos) => {
    let r; try { r = await fetch('/api/' + ruta, datos ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos) } : { cache: 'no-store' }); return await r.json(); }
    catch { return { ok: false, error: r && r.status < 500 ? 'stripe' : 'red' }; }
  };
  const entra = r => { acc = { correo: r.correo, codigo: r.codigo, t: Date.now(), ...(r.mio ? { mio: true } : {}), ...(r.regalo ? { regalo: true } : {}) }; P.quita(); pon('gk-acceso', acc); pon('gk-compra', null); P.alEntrar?.(); };
  const P = {
    SITIO, aqui, f: { nombre: '', correo: '', acepto: false, codigo: '', descuento: '' }, rebaja: null, error: '', busy: '', aviso: '',
    get on() { return aqui || !!SITIO && location.origin !== SITIO && location.hostname !== 'localhost'; }, get full() { return !P.on || !!acc; }, get acc() { return acc; }, get info() { return info || {}; },
    get oferta() { return Date.now() < OFERTA.hasta && info?.promo !== null && !P.rebaja ? OFERTA : null; },
    // En claude.ai el dueño entra con su cuenta, sin código
    async cuenta(id) { if (!acc && P.on && await mio(id)) acc = { correo: '', codigo: '', t: Date.now(), mio: true }; },
    // En la web lo reconoce al restaurar una copia de su cuaderno
    async copia(db) { if (P.on && !acc?.mio) for (const id of Object.keys(db?.teams || {}).slice(0, 50)) if (await mio('copia:' + id)) { entra({ correo: '', codigo: '', mio: true }); return true; } return false; },
    // Pregunta si la venta está abierta, recoge la vuelta de Stripe y, una vez por semana, comprueba que la compra sigue valiendo. Sin conexión no quita nada
    async start(pinta) {
      if (!aqui) return; const u = new URL(location.href), v = u.searchParams.get('pago');
      if (v) { u.searchParams.delete('pago'); history.replaceState(null, '', u); if (v === 'no') P.aviso = 'no'; else pon('gk-compra', v); }
      const i = await pide('pago'); if ('activo' in i) { info = i; pon('gk-pago', i); } pinta();
      const d = lee('gk-descuento'); if (d && !acc) { P.f.descuento = d; await P.descuenta(pinta, true); }
      const c = lee('gk-compra'); if (c && !acc) await P.recoge(c, pinta);
      if (acc && !acc.mio && Date.now() - acc.t > 7 * DIA) { const r = await pide('acceso', acc); if (r.ok) entra(r); else if (/^(no|devuelto)$/.test(r.error)) { acc = null; pon('gk-acceso', null); P.error = r.error; pinta(); } }
    },
    // Bizum y algunos bancos tardan unos segundos en confirmar
    async recoge(c, pinta) {
      P.busy = 'recoge'; pinta(); let r;
      for (let n = 0; n < 8; n++) { r = await pide('acceso?sesion=' + encodeURIComponent(c)); if (r.ok || !/^(pendiente|red)$/.test(r.error)) break; await new Promise(k => setTimeout(k, 2500)); }
      P.busy = ''; if (r.ok) { entra(r); P.aviso = 'hecho'; } else { P.error = r.error; if (r.error === 'no' || r.error === 'devuelto') pon('gk-compra', null); } pinta();
    },
    async paga(pinta) { P.error = P.aviso = ''; P.busy = 'paga'; pinta(); const r = await pide('pago', { ...P.f, idioma: Idioma.id }); if (r.ok && r.regalo) { entra(r); P.busy = ''; P.aviso = 'hecho'; return pinta(); } if (r.ok && /^https:\/\/|^http:\/\/localhost/.test(r.url)) return location.assign(r.url); P.busy = ''; P.error = r.error || 'stripe'; if (/^(descuento|usado)$/.test(P.error)) P.quita(); pinta(); },
    // Comprueba el código de descuento y enseña el precio rebajado antes de pagar. Se recuerda por si se vuelve de Stripe sin pagar
    async descuenta(pinta, solo) {
      if (!P.f.descuento.trim()) return; P.error = P.aviso = ''; P.busy = 'descuento'; pinta(); const r = await pide('descuento', { codigo: P.f.descuento }); P.busy = '';
      if (r.ok) { P.rebaja = r; P.f.descuento = r.codigo; pon('gk-descuento', r.codigo); } else if (/^(descuento|usado)$/.test(r.error)) { P.quita(); if (!solo) P.error = r.error; } else if (!solo) P.error = r.error; pinta();
    },
    quita() { P.rebaja = null; P.f.descuento = ''; pon('gk-descuento', null); },
    async activa(pinta) { P.error = P.aviso = ''; P.busy = 'activa'; pinta();
      const c = P.f.codigo.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^GK(?=.{12}$)/, ''), r = await mio(c) ? { ok: true, mio: true, correo: P.f.correo.trim(), codigo: 'GK-' + c.replace(/(.{4})(?=.)/g, '$1-') } : await pide('acceso', { correo: P.f.correo, codigo: P.f.codigo }); P.busy = ''; if (r.ok) { entra(r); P.aviso = 'hecho'; }
      // Un código de regalo sin usar, escrito donde va el de la compra: se pone como descuento, que es donde se canjea
      else if (r.error === 'regalo') { P.f.descuento = P.f.codigo; P.f.codigo = ''; return P.descuenta(pinta); } else P.error = r.error; pinta(); }
  };
  // Al volver atrás desde Stripe el navegador puede enseñar la página como estaba
  addEventListener('pageshow', e => { if (e.persisted && P.busy === 'paga') { P.busy = ''; P.pinta?.(); } });
  return P;
})();
