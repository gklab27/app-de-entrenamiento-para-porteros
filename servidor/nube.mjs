// Copia automática del cuaderno (Cloudflare Durable Objects). Hay un almacén por compra, en la Unión Europea.
// Aquí solo llegan datos ya cifrados en el dispositivo del entrenador: el servidor no ve porteros, sesiones ni nombres.
//
// Cada dato (una ficha, una sesión, una foto…) es una fila con un número que crece con cada cambio. Un dispositivo manda sus cambios
// diciendo qué número tenía; si otro dispositivo lo cambió antes, no se pisa: se le devuelve la versión nueva y la app junta las dos.
const DIA = 864e5, LLENO = 25e6, GRANDE = 1.6e6, PAGINA = 9e5;
export const CUERPO = 2.2e6;                         // lo máximo que se acepta en una petición
const VALE = 7 * DIA, OLVIDO = 730 * DIA, BAJA = 30 * DIA;      // cada cuánto se repasa la compra; cuándo se borra lo que nadie usa; y lo de una compra devuelta
const j = (o, status = 200) => Response.json(o, { status });

export class Cuaderno {
  constructor(ctx) { this.s = ctx.storage; this.q = ctx.storage.sql; }
  hay() { return this.q.exec("SELECT name FROM sqlite_master WHERE name = 'dato'").toArray().length > 0; }
  crea() { this.q.exec('CREATE TABLE IF NOT EXISTS dato (k TEXT PRIMARY KEY, n INTEGER NOT NULL, c TEXT)'); this.q.exec('CREATE INDEX IF NOT EXISTS por_n ON dato (n)'); this.q.exec('CREATE TABLE IF NOT EXISTS ficha (k TEXT PRIMARY KEY, v)'); }
  lee() { return Object.fromEntries(this.q.exec('SELECT k, v FROM ficha').toArray().map(r => [r.k, r.v])); }
  pon(o) { for (const [k, v] of Object.entries(o)) this.q.exec('INSERT INTO ficha (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v', k, v); }

  // Solo lo llama servidor/pago.mjs. «x-gk-compra» lo pone él después de preguntar a Stripe: nunca llega de fuera
  async fetch(req) {
    const op = new URL(req.url).pathname.slice(1), visto = req.headers.get('x-gk-compra'), ahora = Date.now();
    if (op === 'regalo') return j(this.regalo(req.headers.get('x-gk-quien'), !!req.headers.get('x-gk-canjea')));
    if (op === 'baja') { if (this.hay()) { this.pon({ compra: 0 }); await this.s.setAlarm(ahora + BAJA); } return j({ ok: true }); }
    if (visto === 'pagado') { this.crea(); this.pon({ compra: ahora }); await this.s.setAlarm(ahora + OLVIDO); }
    const f = this.hay() ? this.lee() : {};
    if (!f.compra || visto !== 'luego' && ahora - f.compra > VALE) return j({ ok: false, error: 'repasa', compra: f.compra || 0 }, 409);      // el 409 es solo para pago.mjs
    if (op === 'estado') return j({ ok: true, activa: !!f.activa });
    if (op === 'activa') { if (!f.activa) this.pon({ activa: 1, id: crypto.randomUUID(), n: f.n || 0, total: f.total || 0 }); return j({ ok: true, activa: true }); }
    if (op === 'borra') { await this.s.deleteAlarm(); await this.s.deleteAll(); return j({ ok: true, activa: false }); }
    if (op !== 'junta') return j({ ok: false, error: 'ruta' }, 404);
    const b = await req.json().catch(() => null), desde = b?.desde, cambios = b?.cambios;
    if (!Number.isInteger(desde) || desde < 0 || !Array.isArray(cambios) || cambios.length > 500 || cambios.some(c => !/^[0-9a-f]{32}$/.test(c?.k) || !Number.isInteger(c.n) || c.n < 0 || c.c !== null && (typeof c.c !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(c.c)))) return j({ ok: false, error: 'datos' }, 400);
    return j(this.s.transactionSync(() => this.junta(b.cuaderno, desde, cambios)));
  }

  // Un código de regalo tiene su propio almacén, sin fecha de borrado. Guarda la huella del correo que lo usó, no el correo
  regalo(quien, canjea) {
    let f = this.hay() ? this.lee() : {}; if (!f.quien && quien && canjea) { this.crea(); this.pon({ quien, desde: Date.now() }); f = { quien }; }
    return { usado: !!f.quien, suyo: !!f.quien && f.quien === quien };
  }

  junta(id, desde, cambios) {
    const f = this.hay() ? this.lee() : {}; if (!f.activa) return { ok: false, error: 'apagada' };      // se vuelve a leer: otro dispositivo ha podido escribir mientras llegaba esta petición
    // La copia se borró y se volvió a empezar: el dispositivo tiene que compararlo todo desde el principio
    if (id ? id !== f.id : desde > 0) return { ok: false, error: 'otra', cuaderno: f.id };
    let n = f.n, total = f.total; const hechos = {}, choques = [], no = {};
    for (const { k, n: tenia, c } of cambios) {
      const [a] = this.q.exec('SELECT n, c, LENGTH(c) AS l FROM dato WHERE k = ?', k).toArray();
      if ((a?.n || 0) !== tenia) { choques.push({ k, n: a?.n || 0, c: a?.c ?? null }); continue; }
      if (c && c.length > GRANDE) { no[k] = 'grande'; continue; }
      const t = total - (a?.l || 0) + (c?.length || 0); if (c && t > LLENO && t > total) { no[k] = 'lleno'; continue; }
      total = t; hechos[k] = ++n; this.q.exec('INSERT INTO dato (k, n, c) VALUES (?, ?, ?) ON CONFLICT (k) DO UPDATE SET n = excluded.n, c = excluded.c', k, n, c);
    }
    if (n !== f.n) this.pon({ n, total });
    // Lo que ha cambiado desde la última vez, en orden y por páginas. Lo que acaba de mandar este dispositivo no se le repite
    const cosas = []; let hasta = desde, bytes = 0, mas = false;
    for (const r of this.q.exec('SELECT k, n, c, LENGTH(c) AS l FROM dato WHERE n > ? ORDER BY n', desde)) {
      const suyo = hechos[r.k] === r.n; if (!suyo && cosas.length && bytes + (r.l || 0) > PAGINA) { mas = true; break; }
      hasta = r.n; if (!suyo) { cosas.push({ k: r.k, n: r.n, c: r.c }); bytes += r.l || 0; }
    }
    return { ok: true, cuaderno: f.id, hechos, choques: choques.filter(c => !cosas.some(x => x.k === c.k)), cosas, hasta, mas, no };
  }
  // Se cumple el plazo sin que nadie la use, o el de una compra devuelta
  async alarm() { await this.s.deleteAll(); }
}
