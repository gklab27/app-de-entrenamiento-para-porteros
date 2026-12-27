// Lee partidos y clasificaciones escritos como sea: pegados de una web o de Excel, un CSV o una página con tablas.
// No sabe nada de la app: recibe texto y devuelve { games, table, left }, con left = líneas que parecían un partido y no se han entendido.
const Liga = (() => {
  // Minúsculas y sin acentos, letra a letra, para que las posiciones coincidan con las del texto original
  const flat = s => [...String(s)].map(c => { const f = c.normalize('NFD')[0].toLowerCase(); return f.length === c.length ? f : c; }).join('');
  const key = s => flat(s).replace(/[.'"’´`]/g, '').replace(/\s+/g, ' ').trim(), pad = n => String(n).padStart(2, '0');
  const MES = [['juin|juny|xun', 6], ['juil|juli|july|jul|xul', 7], ['jun', 6], ['ene|jan|gen|xan', 1], ['feb|fev', 2], ['mar', 3], ['abr|apr|avr', 4], ['may|mai', 5], ['ago|aug|aou', 8], ['sep|set', 9], ['oct|out', 10], ['nov', 11], ['dic|dec|des', 12]];
  const mes = w => MES.find(([p]) => new RegExp('^(' + p + ')').test(w))?.[1], ANY = '(?:' + MES.map(m => m[0]).join('|') + ')[a-z]*';
  const DAYS = /\b(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|dilluns|dimarts|dimecres|dijous|divendres|dissabte|diumenge|luns|mercores|xoves|venres|monday|tuesday|wednesday|thursday|friday|saturday|sunday|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|(?:lun|mar|mie|jue|vie|sab|dom|mon|tue|wed|thu|fri|sat|sun|sam|dim)(?=[.,]? \d|[.,]?$))\b[.,]?/g;
  const NOISE = /^(?:vs?|contra|finalizado|final|finalitzat|terminado|jugado|ft|full time|termine|aplazado|ajornat|postponed|reporte|suspendido|pendiente|programado|scheduled|sin jugar|acta|ver|ver acta|detalles?|mapa|[-–—.:·|/]+)$/;
  const HEAD = [['j', /^(jornada|jor|jorn|j|round|matchday|journee|xornada|ronda|week|semana|n|no)$/], ['d', /^(fecha|date|data|dia|day|jour)$/], ['h', /^(hora|time|heure|hour|kick ?off|ko)$/], ['a', /^(equipo )?(local|casa|home|domicile|locaux|recevant|home team|equip local|equipe domicile|equipe a domicile)$/], ['b', /^(equipo )?(visitante|visitant|fuera|away|exterieur|visiteurs?|away team|equip visitant|equipe exterieur|equipe visiteuse)$/], ['s', /^(resultado|result|resultat|score|marcador)$/], ['x', /^(gl|goles? (del )?local|home goals|home score|buts domicile|gols local)$/], ['y', /^(gv|goles? (del )?visitante|away goals|away score|buts exterieur|gols visitant)$/], ['f', /^(campo|camp|field|venue|stade|terrain|lugar|lieu|instalacion|pitch|ground|ubicacion|estadio)$/]];
  const real = (y, m, d) => { const x = new Date(Date.UTC(y, m - 1, d)); return x.getUTCMonth() === m - 1 && x.getUTCDate() === d; };

  // Saca de una celda la jornada, la fecha, la hora y el resultado; lo que queda es texto (equipos, campo)
  function cell(raw, y0) {
    let t = String(raw).replace(/[\u00a0\u2007\u202f]/g, ' '), f = flat(t); const o = { items: [] }, year = m => m >= 7 ? y0 : y0 + 1;
    const cut = (re, fn) => { const m = f.match(re); if (!m) return; const v = fn(m); if (v == null) return; const i = m.index; t = t.slice(0, i) + '\u0001'.repeat(1) + t.slice(i + m[0].length); f = f.slice(0, i) + '\u0001' + f.slice(i + m[0].length); return v; };
    o.j = cut(/\b(?:jornada|jorn\.?|xornada|round|matchday|journee|semana|week)\s*(?:n[º°.o]*)?\s*(\d{1,2})\b|\b(\d{1,2})\s*(?:[ªaº°]|er|ere|e|eme|st|nd|rd|th)?\s*(?:jornada|xornada|round|journee)\b|^\s*j\.?\s?(\d{1,2})\s*$/, m => +(m[1] || m[2] || m[3]) + '');
    const day = (d, m, y) => { y = y ? +y < 100 ? 2000 + +y : +y : year(+m); if (+m > 12 && +d <= 12) [d, m] = [m, d]; return real(y, +m, +d) ? `${y}-${pad(m)}-${pad(d)}` : null; };
    o.d = cut(/\b(20\d\d)[-/.](\d\d?)[-/.](\d\d?)(?:t(?=\d))?/, m => day(m[3], m[2], m[1])) || cut(/\b(\d{1,2})([/.-])(\d{1,2})\2(\d{4}|\d{2})\b/, m => day(m[1], m[3], m[4])) || cut(new RegExp(`\\b(\\d{1,2})(?:er|st|nd|rd|th|º)?[ -](?:de |d'|of )?(${ANY})\\b\\.?(?:[ ,-]+(?:de |del )?(20\\d\\d))?`), m => day(m[1], mes(m[2]), m[3])) || cut(new RegExp(`\\b(${ANY})\\.? (\\d{1,2})(?:st|nd|rd|th)?\\b(?:,? (20\\d\\d))?`), m => day(m[2], mes(m[1]), m[3])) || cut(/(?:^|[^\d/])(\d{1,2})\/(\d{1,2})(?![\d/])/, m => day(m[1], m[2]));
    o.h = cut(/\b([01]?\d|2[0-3])\s?[h:]\s?([0-5]\d)(?::[0-5]\d)?(?:\s?(?:h|hs|hrs|horas)\b\.?)?/, m => `${pad(m[1])}:${m[2]}`) || cut(/\b([01]?\d|2[0-3])\s?(?:h|hs|hrs|horas)\b\.?/, m => `${pad(m[1])}:00`) || cut(/\b(1\d|2[0-3])\.([0-5]\d)\b/, m => `${m[1]}:${m[2]}`);
    const k = f.replace(DAYS, m => '\u0001'.repeat(m.length)); if (k !== f && (o.d || o.h || !/[a-z]/.test(k))) { t = [...t].map((c, i) => k[i] === '\u0001' ? '\u0001' : c).join(''); f = k; }
    const sc = f.match(/(^|[^\d])(\d{1,2})\s*[-–—:]\s*(\d{1,2})(?!\d)/), put = s => s.split('\u0001').forEach(x => { x = x.replace(/^[\s,;·|()–—-]+|[\s,;·|(–—-]+$/g, '').replace(/\s+/g, ' '); if (!x || NOISE.test(flat(x))) return; o.items.push(/^\d{1,3}$/.test(x) ? { k: 'n', v: +x } : { k: 't', v: x }); });
    if (sc) { put(t.slice(0, sc.index + sc[1].length)); o.items.push({ k: 's', x: +sc[2], y: +sc[3] }); put(t.slice(sc.index + sc[0].length)); }
    else { const w = f.match(/^(.*?\S)\s+(?:vs?\.?|contra|contre)\s+(\S.*)$/); if (w) { put(t.slice(0, w[1].length)); o.items.push({ k: 'v' }); put(t.slice(t.length - w[2].length)); } else if (/^\s*(?:vs?\.?|contra|contre|[-–—])\s*$/.test(f)) o.items.push({ k: 'v' }); else put(t); }
    return o;
  }

  function csv(line, sep) { const out = []; let c = '', q = false; for (let i = 0; i < line.length; i++) { const x = line[i]; if (q) { if (x === '"') line[i + 1] === '"' ? (c += '"', i++) : q = false; else c += x; } else if (x === '"' && !c) q = true; else if (x === sep) { out.push(c); c = ''; } else c += x; } out.push(c); return out; }
  // PJ = G + E + P y, casi siempre, Pts = 3G + E: con eso se sabe qué columna es cada una sin depender del idioma ni del orden
  function row(n, a) {
    let best = null;
    for (let i = 0; i + 3 < a.length; i++) {
      const [pj, g, e, p, gf, gc] = a.slice(i, i + 6); if (pj !== g + e + p) continue; const rest = a.filter((_, j) => j < i || j > i + 5), pts = rest.find(v => v === 3 * g + e);
      const s = (pts != null ? 4 : 0) + (gc != null && gf >= 0 && gc >= 0 ? 2 : 0) + (pj ? 1 : 0); if (!best || s > best.s) best = { s, r: { n, pj, g, e, p, gf: gf ?? null, gc: gc ?? null, pts: pts ?? 3 * g + e } };
    }
    return best && best.s > 1 ? best.r : null;
  }

  function read(text, y0) {
    const games = [], table = [], left = [], lines = String(text).replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).filter(l => l.trim());
    const tabs = lines.filter(l => l.includes('\t')).length, many = c => lines.filter(l => csv(l, c).length > 3).length > lines.length * .6;
    const sep = tabs ? '\t' : many(';') ? ';' : many(',') ? ',' : many('|') ? '|' : '', split = l => sep ? sep === '\t' ? l.split('\t') : csv(l, sep) : l.split(/ {2,}/);
    let ctx = { j: '', d: '' }, map = null, buf = [], stats = false;
    const add = g => { if (key(g.a) === key(g.b)) return; games.push(g); };
    const clean = s => s.replace(/^\d{1,2}[.)]\s+/, '').trim();
    for (const l of lines) {
      const raw = split(l).map(c => c.trim()), hs = raw.map(c => HEAD.find(([, re]) => re.test(key(c)))?.[0]);
      if (!/\d/.test(l) && hs.includes('a') && hs.includes('b')) { map = hs; buf = []; continue; }
      if (/\b(pts|ptos|puntos|points|punts)\b/.test(key(l)) && /\b(pj|mp|pld|played|jugados|jug|j|p)\b/.test(key(l))) { stats = true; map = null; buf = []; continue; }
      if (map && raw.length >= Math.max(map.lastIndexOf('a'), map.lastIndexOf('b')) + 1) {
        const at = k => { const i = map.indexOf(k); return i < 0 ? '' : raw[i] || ''; }, c = cell(at('s'), y0), d = cell(at('d'), y0), h = cell(at('h'), y0), s = c.items.find(i => i.k === 's'), n = v => /^\d{1,2}$/.test(v) ? +v : null, a = clean(at('a')), b = clean(at('b')), j = at('j').match(/\d{1,2}/)?.[0];
        if (a && b) { add({ j: j ? +j + '' : at('j') || ctx.j, d: d.d || ctx.d, h: h.h || d.h || '', a, b, x: s ? s.x : n(at('x')), y: s ? s.y : n(at('y')), f: at('f') }); continue; }
      }
      const cs = raw.filter(Boolean).map(c => cell(c, y0)), items = cs.flatMap(c => c.items), j = cs.find(c => c.j)?.j, d = cs.find(c => c.d)?.d, h = cs.find(c => c.h)?.h;
      const tx = items.map((x, i) => ({ ...x, i })).filter(x => x.k === 't' && /[a-z]/.test(flat(x.v))), nums = items.map((x, i) => ({ ...x, i })).filter(x => x.k === 'n'), sc = items.findIndex(x => x.k === 's'), vs = items.findIndex(x => x.k === 'v');
      // Fila de clasificación: un nombre y, detrás, seis números o más
      if (tx.length && sc < 0) { const a = items.slice(tx[0].i + 1).filter(x => x.k === 'n').map(x => x.v); if (a.length >= (stats ? 4 : 6)) { const r = row(clean(tx[0].v), a); if (r) { table.push(r); buf = []; continue; } } }
      const mid = sc >= 0 ? sc : vs, s = sc >= 0 ? items[sc] : null, base = { j: j || ctx.j, d: d || ctx.d, h: h || '' };
      let A, B, after = [];
      if (tx.length >= 2) {
        const p = mid >= 0 ? tx.filter(x => x.i < mid).at(-1) : null, q = mid >= 0 ? tx.find(x => x.i > mid) : null;
        [A, B] = p && q ? [p, q] : tx; after = tx.filter(x => x.i > B.i);
      } else if (tx.length === 1 && mid < 0) { const m = tx[0].v.match(/^(.+?\S)\s+[-–—]\s+(\S.+)$/); if (m && (d || h || j || nums.length > 1)) { A = { v: m[1], i: tx[0].i }; B = { v: m[2], i: tx[0].i }; } }
      if (A && B && (mid >= 0 || d || h || j || ctx.j || ctx.d || nums.length > 1)) {
        const g = nums.filter(x => x.i > A.i), two = !s && g.length >= 2 ? g.slice(0, 2) : null, lead = nums.find(x => x.i < A.i);
        add({ ...base, j: j || (lead && lead.v < 60 ? lead.v + '' : base.j), a: clean(A.v), b: clean(B.v), x: s ? s.x : two ? two[0].v : null, y: s ? s.y : two ? two[1].v : null, f: after.map(x => x.v).sort((p, q) => q.length - p.length)[0] || '' }); buf = []; continue;
      }
      // Solo jornada o fecha: vale para los partidos que vienen debajo
      if (j && j !== ctx.j) ctx = { j, d: d || '' }; else if (d) ctx.d = d; if (!items.length) { if (h) ctx.h = h; continue; }
      // Copiado con cada dato en su línea: equipo, resultado (o «vs») y equipo
      if (cs.length === 1 && items.length === 1) {
        buf.push(items[0]); if (buf.length > 3) buf.shift(); const [p, q, r] = buf;
        if (buf.length === 3 && p.k === 't' && (q.k === 's' || q.k === 'v') && r.k === 't') { add({ j: ctx.j, d: ctx.d, h: ctx.h || '', a: clean(p.v), b: clean(r.v), x: q.k === 's' ? q.x : null, y: q.k === 's' ? q.y : null, f: '' }); ctx.h = ''; buf = []; }
        continue;
      }
      if (s || (d && tx.length)) left.push(l.trim().replace(/\s+/g, ' ').slice(0, 90));
    }
    return { games, table, left };
  }

  // Une lo leído con lo que ya había. En una liga, A contra B en casa de A solo se juega una vez
  function merge(old, neu) {
    const out = old.map(g => ({ ...g })), n = { add: 0, upd: 0 }, far = (p, q) => p && q && Math.abs(new Date(p) - new Date(q)) > 60 * 864e5;
    for (const g of neu) {
      const o = out.find(x => key(x.a) === key(g.a) && key(x.b) === key(g.b) && (x.j && g.j ? x.j === g.j : !far(x.d, g.d)));
      if (!o) { out.push({ ...g }); n.add++; continue; }
      let ch = false; for (const k of ['j', 'd', 'h', 'f', 'x', 'y']) if (g[k] != null && g[k] !== '' && o[k] !== g[k]) { o[k] = g[k]; ch = true; } if (ch) n.upd++;
    }
    return { games: out, ...n };
  }

  const url = s => { s = String(s || '').trim(); if (!s) return ''; if (!/^[a-z][a-z\d+.-]*:/i.test(s)) s = 'https://' + s; try { const u = new URL(s); return /^https?:$/.test(u.protocol) && /\.[a-z]{2,}$/i.test(u.hostname) ? u.href : ''; } catch { return ''; } };
  // Una hoja de cálculo de Google compartida se pide en CSV; el resto de direcciones, tal cual
  function source(u) {
    const p = u.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/e\/([\w-]+)/); const gid = u.match(/[?#&]gid=(\d+)/)?.[1];
    if (p) return `https://docs.google.com/spreadsheets/d/e/${p[1]}/pub?output=csv${gid ? `&gid=${gid}&single=true` : ''}`;
    const m = u.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/); return m ? `https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv${gid ? `&gid=${gid}` : ''}` : u;
  }
  // De una página web solo interesan los títulos (jornada, fecha) y las filas de sus tablas
  function page(html) {
    const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelectorAll('script,style,noscript').forEach(e => e.remove());
    return [...d.querySelectorAll('h1,h2,h3,h4,h5,h6,caption,tr,li,p')].filter(e => e.matches('tr') || !e.closest('tr')).map(e => e.matches('tr') ? [...e.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim()).join('\t') : e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
  }
  return { read, merge, url, source, page, key };
})();
if (typeof module !== 'undefined') module.exports = Liga;
