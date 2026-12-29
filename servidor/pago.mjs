// Servidor de pagos de GK LAB (Cloudflare Workers). Crea el cobro en Stripe y comprueba quién ha pagado.
// Las compras viven en Stripe. Los datos de la tarjeta y la cuenta donde se cobra no pasan nunca por aquí.
// La copia automática del cuaderno está en nube.mjs; aquí solo se comprueba que quien la pide ha comprado.
//
// Se configura en el panel de Cloudflare, nunca en el código:
//   STRIPE_SECRET_KEY  (secreto) clave secreta o restringida de Stripe
//   VENDEDOR, NIF, DIRECCION, CORREO  (texto) datos del vendedor, que la ley obliga a enseñar a quien compra
import { CUERPO } from './nube.mjs';
export { Cuaderno } from './nube.mjs';
const PRECIO = 799, MONEDA = 'eur', VERSION = '2026-09-30.endive', TIPOS = ['card', 'bizum'];      // con «card» van también Apple Pay y Google Pay
// Oferta con código. Al llegar la hora de «hasta» deja de valer sola y todo vuelve a PRECIO
const PROMO = { codigo: 'GKLAB27', precio: 399, hasta: Date.parse('2027-01-04T00:00:00+01:00') };
const promo = () => Date.now() < PROMO.hasta;
const rebaja = c => promo() && String(c || '').toUpperCase().replace(/\s/g, '') === PROMO.codigo;
// Códigos de regalo: 100 % de descuento y un solo uso. Aquí solo están sus huellas, que no sirven para averiguarlos. Cada uno queda unido
// al primer correo que lo usa y pasa a ser su código de acceso. Al quitar una huella de la lista, ese acceso se cierra (ver LEEME.md)
const REGALOS = ['829f48a41823d9efc8c2eb0e9cfa5c24690dbc458b6d1865c4cc3658ea656561'];
const DATOS = ['VENDEDOR', 'NIF', 'DIRECCION', 'CORREO'];
const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const no = (error, status = 400) => json({ ok: false, error }, status);
const clave = env => String(env.STRIPE_SECRET_KEY || '').replace(/[\s"']/g, '');      // al pegarla se cuelan espacios, saltos de línea o comillas
const pruebas = env => /^[sr]k_test_/.test(clave(env));
// La venta se abre cuando hay clave y, si es la de verdad, también los datos del vendedor. Si está cerrada dice qué falta, nunca el valor de nada
const falta = env => {
  const c = clave(env); if (!c) return [Object.entries(env).some(([k, v]) => k !== 'STRIPE_SECRET_KEY' && (/stripe.*key/i.test(k) || typeof v === 'string' && /^\W*[sr]k_(test|live)_/.test(v))) ? 'clave-con-otro-nombre' : 'clave'];
  if (!/^[sr]k_(test|live)_\w{10,}$/.test(c)) return [/^pk_/.test(c) ? 'clave-publicable' : 'clave-incorrecta'];
  return pruebas(env) ? [] : DATOS.filter(d => !String(env[d] || '').trim());
};
const activo = env => !falta(env).length;

async function stripe(env, metodo, ruta, datos) {
  const p = new URLSearchParams(), mete = (k, v) => v && typeof v === 'object' ? Object.entries(v).forEach(([x, y]) => mete(k ? `${k}[${x}]` : x, y)) : v != null && p.append(k, String(v)); mete('', datos || {});
  const get = metodo === 'GET', r = await fetch(`${env.STRIPE_API || 'https://api.stripe.com'}/v1/${ruta}${get && p.size ? '?' + p : ''}`, {
    method: metodo, body: get ? undefined : p, headers: { authorization: `Bearer ${clave(env)}`, 'stripe-version': VERSION, ...(get ? {} : { 'content-type': 'application/x-www-form-urlencoded', 'idempotency-key': crypto.randomUUID() }) }
  });
  const o = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(o.error?.message || 'stripe'), { status: r.status, code: o.error?.code });
  return o;
}

// Código de 12 letras y números sin los que se confunden (0, O, 1, I). Llega con el recibo y abre la app en otros dispositivos
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const conGuiones = c => 'GK-' + c.replace(/(.{4})(?=.)/g, '$1-');
const nuevoCodigo = () => conGuiones([...crypto.getRandomValues(new Uint8Array(12))].map(b => ABC[b % 32]).join(''));
const limpia = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^GK(?=.{12}$)/, '');
const correoDe = c => { const s = String(c || '').trim().toLowerCase(); return s.length <= 254 && /^[^\s@<>()",;:\\]+@[^\s@.<>()",;:\\]+(\.[^\s@.<>()",;:\\]+)+$/.test(s) ? s : ''; };
const ajeno = (req, url) => { const o = req.headers.get('origin'); return !!o && o !== url.origin || !/^application\/json/.test(req.headers.get('content-type') || ''); };
const nombreDe = n => { const s = String(n || '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim(); return s.length <= 100 && /^\p{L}\S* .*\p{L}/u.test(s) ? s : ''; };

// ───────── Códigos de regalo. No pasan por Stripe. Quién lo ha usado se guarda en un almacén propio (nube.mjs), que no se borra con la copia del cuaderno
const huella = async x => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)))].map(b => b.toString(16).padStart(2, '0')).join('');
const almacen = (env, n) => { const casa = env.SIN_REGION ? env.CUADERNO : env.CUADERNO.jurisdiction('eu'); return casa.get(casa.idFromName(n)); };      // en la Unión Europea; en las pruebas, fuera de Cloudflare, no hay regiones
const paseDe = codigo => huella('gk-nube:' + codigo);
const esRegalo = async (env, pase) => !!env.CUADERNO && REGALOS.includes(await huella('gk-regalo:' + pase));
// Dice si está usado y si lo usó ese correo. Con «canjea», si está libre se lo queda
async function regalo(env, pase, correo, canjea) {
  const r = await almacen(env, 'regalo:' + pase).fetch('https://cuaderno/regalo', { method: 'POST', headers: { 'x-gk-quien': correo ? await huella(`gk-correo:${pase}:${correo}`) : '', ...(canjea ? { 'x-gk-canjea': '1' } : {}) } });
  if (!r.ok) throw new Error('regalo ' + r.status); return r.json();
}
const accesoRegalo = (correo, codigo) => ({ ok: true, correo, codigo: conGuiones(codigo), regalo: true });

const CON = ['payment_intent.latest_charge'];
// Una compra vale si es de esta app, está pagada y no se ha devuelto entera
function estado(s) {
  if (s?.metadata?.app !== 'gk-lab' || s.mode !== 'payment') return 'no';
  if (s.payment_status !== 'paid') return s.status === 'complete' ? 'pendiente' : 'no';
  const c = s.payment_intent?.latest_charge; return c && typeof c === 'object' && c.refunded ? 'devuelto' : 'pagado';
}
const acceso = s => ({ ok: true, correo: s.customer_details?.email || s.customer_email || s.metadata.correo, codigo: s.metadata.codigo });

async function descuento(req, env) {
  const b = await req.json().catch(() => null), c = limpia(b?.codigo); if (rebaja(b?.codigo)) return json({ ok: true, codigo: PROMO.codigo, precio: PROMO.precio });
  const pase = c.length === 12 && await paseDe(c); if (!pase || !await esRegalo(env, pase)) return json({ ok: false, error: 'descuento' });
  return (await regalo(env, pase)).usado ? json({ ok: false, error: 'usado' }) : json({ ok: true, codigo: conGuiones(c), precio: 0, regalo: true });
}
async function comprar(req, env, url) {
  const b = await req.json().catch(() => null); if (!b || typeof b !== 'object') return no('datos');
  // Con un código de regalo no hay cobro: basta el correo, y entra al momento
  const dado = limpia(b.descuento), pase = dado.length === 12 && await paseDe(dado);
  if (pase && await esRegalo(env, pase)) {
    const correo = correoDe(b.correo); if (!correo) return no('correo'); if (b.acepto !== true) return no('acepto');
    return (await regalo(env, pase, correo, true)).suyo ? json(accesoRegalo(correo, dado)) : no('usado');
  }
  const nombre = nombreDe(b.nombre), correo = correoDe(b.correo); if (!nombre) return no('nombre'); if (!correo) return no('correo'); if (b.acepto !== true) return no('acepto');
  // Con un código que no vale no se cobra el precio entero sin avisar
  const con = !!String(b.descuento || '').trim(); if (con && !rebaja(b.descuento)) return no('descuento');
  const codigo = nuevoCodigo(), locale = ['es', 'en', 'fr'].includes(b.idioma) ? b.idioma : 'es', titulo = { es: 'GK LAB, versión completa', en: 'GK LAB, full version', fr: 'GK LAB, version complète' }[locale];
  const metadata = { app: 'gk-lab', nombre, correo, codigo, acepta_condiciones: new Date().toISOString(), ...(con ? { descuento: PROMO.codigo } : {}) };
  const s = await stripe(env, 'POST', 'checkout/sessions', {
    mode: 'payment', locale, submit_type: 'pay', allowed_payment_method_types: TIPOS, customer_email: correo, customer_creation: 'always', adaptive_pricing: { enabled: false }, metadata,
    line_items: [{ quantity: 1, price_data: { currency: MONEDA, unit_amount: con ? PROMO.precio : PRECIO, product_data: { name: titulo } } }],
    // La página de pago dura 24 horas. Con descuento se cierra al acabar la oferta, o a la media hora, que es lo mínimo en Stripe
    ...(con ? { expires_at: Math.floor(Math.min(Date.now() + 864e5 - 6e4, Math.max(PROMO.hasta, Date.now() + 186e4)) / 1e3) } : {}),
    // El recibo de Stripe lleva esta descripción: así el comprador recibe su código por correo
    payment_intent_data: { receipt_email: correo, metadata, description: `${titulo}. ${{ es: 'Tu código de acceso', en: 'Your access code', fr: 'Votre code d’accès' }[locale]}: ${codigo}` },
    success_url: `${url.origin}/?pago={CHECKOUT_SESSION_ID}#completa`, cancel_url: `${url.origin}/?pago=no#completa`
  });
  return json({ ok: true, url: s.url });
}

async function porSesion(env, id) {
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return no('sesion');
  const s = await stripe(env, 'GET', 'checkout/sessions/' + id, { expand: CON }), e = estado(s); return e === 'pagado' ? json(acceso(s)) : json({ ok: false, error: e });
}
async function porCodigo(req, env) {
  const b = await req.json().catch(() => null), correo = correoDe(b?.correo), codigo = limpia(b?.codigo); if (!correo) return no('correo'); if (codigo.length !== 12) return no('codigo');
  const pase = await paseDe(codigo); if (await esRegalo(env, pase)) { const r = await regalo(env, pase, correo); return r.suyo ? json(accesoRegalo(correo, codigo)) : json({ ok: false, error: r.usado ? 'no' : 'regalo' }); }
  const l = await stripe(env, 'GET', 'checkout/sessions', { limit: 100, status: 'complete', customer_details: { email: correo }, expand: CON.map(c => 'data.' + c) });
  // La respuesta es la misma si falla el correo o el código, para no decir quién ha comprado
  const s = (l.data || []).find(s => limpia(s.metadata?.codigo) === codigo), e = s ? estado(s) : 'no'; return e === 'pagado' ? json(acceso(s)) : json({ ok: false, error: e });
}

// ───────── Copia del cuaderno
// El dispositivo se identifica con un «pase» que sale de su código de compra; con el pase no se puede averiguar el código ni descifrar nada.
// Las cabeceras llevan «auth» en el nombre para que Cloudflare las tape en sus registros
const DUENO = 'd865e599048bebf67e69062ef21060f1a9abb33ecff3fd245fb39f1e2ea67995';      // huella del pase del dueño, que no pasa por Stripe
async function compraDe(env, correo, pase) {
  if (await huella('gk-dueno:' + pase) === DUENO) return 'pagado'; if (!correo) return 'no';
  if (await esRegalo(env, pase)) return (await regalo(env, pase, correo)).suyo ? 'pagado' : 'no';
  const l = await stripe(env, 'GET', 'checkout/sessions', { limit: 100, status: 'complete', customer_details: { email: correo }, expand: CON.map(c => 'data.' + c) });
  for (const s of l.data || []) if (s.metadata?.app === 'gk-lab' && await paseDe(limpia(s.metadata.codigo)) === pase) return estado(s);
  return 'no';
}
async function cuaderno(req, env, op) {
  const pase = req.headers.get('x-gk-auth-pase') || ''; let correo = ''; try { correo = correoDe(decodeURIComponent(req.headers.get('x-gk-auth-correo') || '')); } catch { }
  if (!/^[0-9a-f]{64}$/.test(pase)) return no('codigo'); if (!env.CUADERNO) return no('cerrado', 503);
  if (+req.headers.get('content-length') > CUERPO) return no('grande', 413); const cuerpo = await req.arrayBuffer(); if (cuerpo.byteLength > CUERPO) return no('grande', 413);
  const hilo = almacen(env, pase);
  const pide = (op, compra) => hilo.fetch('https://cuaderno/' + op, { method: 'POST', body: op === 'junta' ? cuerpo : undefined, headers: compra ? { 'x-gk-compra': compra } : {} });
  // Los datos van y vienen sin abrirlos aquí, que pueden ser grandes
  const pasa = x => new Response(x.body, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
  let r = await pide(op); if (r.status !== 409) return pasa(r); r = await r.json();
  // Primera vez, o hace una semana que no se comprueba la compra. Si Stripe no contesta, a quien ya estaba comprobado se le da un mes
  let e; try { e = await compraDe(env, correo, pase); } catch (x) { console.error('cuaderno', x.status || '', x.message); if (Date.now() - r.compra > 30 * 864e5) return no('stripe', 502); return pasa(await pide(op, 'luego')); }
  if (e !== 'pagado') { if (r.compra && e !== 'pendiente') await pide('baja'); return json({ ok: false, error: e }); }
  return pasa(await pide(op, 'pagado'));
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), via = req.method + ' ' + url.pathname; if (!url.pathname.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(req) : no('ruta', 404);
    if (via === 'GET /api/pago') return json(activo(env) ? { activo: true, precio: PRECIO, moneda: MONEDA, promo: promo() ? PROMO.hasta : null, pruebas: pruebas(env), vendedor: Object.fromEntries(DATOS.map(d => [d.toLowerCase(), String(env[d] || '').trim()])) } : { activo: false, falta: falta(env) });
    const nube = /^POST \/api\/cuaderno\/(estado|activa|junta|borra)$/.exec(via);
    if (nube) { if (ajeno(req, url)) return no('origen', 403); try { return await cuaderno(req, env, nube[1]); } catch (e) { console.error('cuaderno', e.message); return no('nube', 500); } }
    if (!['POST /api/descuento', 'POST /api/pago', 'GET /api/acceso', 'POST /api/acceso'].includes(via)) return no('ruta', 404);
    if (!activo(env)) return no('cerrado', 503);
    // Solo desde la propia página
    if (req.method === 'POST' && ajeno(req, url)) return no('origen', 403);
    try { return via === 'POST /api/descuento' ? await descuento(req, env) : via === 'POST /api/pago' ? await comprar(req, env, url) : via === 'POST /api/acceso' ? await porCodigo(req, env) : await porSesion(env, url.searchParams.get('sesion') || ''); }
    catch (e) { console.error('stripe', e.status || '', e.code || '', e.message); return e.status === 404 ? json({ ok: false, error: 'no' }) : json({ ok: false, error: 'stripe', ...(pruebas(env) ? { detalle: [e.status, e.code].filter(Boolean).join(' ') } : {}) }, 502); }
  }
};
