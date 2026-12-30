{
  // ───────── Utilidades
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nf = (v, d = 0) => v == null || !isFinite(v) ? '—' : v.toLocaleString(Idioma.loc, { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: 'always' });
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const dt = s => new Date(s + 'T12:00');
  const add = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
  const diff = (a, b) => Math.round((dt(a) - dt(b)) / 864e5);
  const monday = s => add(s, -((dt(s).getDay() + 6) % 7));
  const fmt = (s, o) => /^\d{4}-\d\d-\d\d$/.test(s || '') ? dt(s).toLocaleDateString(Idioma.loc, o) : '—';
  const dShort = s => fmt(s, { day: 'numeric', month: 'short' });
  const dLong = s => fmt(s, { weekday: 'long', day: 'numeric', month: 'long' });
  const range = (a, b) => a.slice(0, 7) === b.slice(0, 7) ? T('{0} al {1}', +a.slice(8), fmt(b, { day: 'numeric', month: 'long' })) : T('{0} al {1}', dShort(a), dShort(b));
  const age = b => { if (!/^\d{4}-/.test(b || '')) return null; const t = today(); return t.slice(0, 4) - b.slice(0, 4) - (t.slice(5) < b.slice(5) ? 1 : 0); };
  const plu = (n, a, b) => `${n} ${T(Idioma.one(n) ? a : b || a + 's')}`;
  const season = () => { const d = new Date(), y = d.getFullYear() - (d.getMonth() < 6 ? 1 : 0); return `${y}-${y + 1}`; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
  const put = (o, p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((a, x) => a[x] ??= {}, o)[l] = v; };
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const byDate = (a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || ''));
  const P = { cloud: 'M7 19h10a4.500 4.500 0 00.6-9A6 6 0 006 9.500 4.800 4.800 0 007 19zM12 11v5M9.500 13.500L12 11l2.500 2.500', phone: 'M7 2.500h10v19H7zM11 18.500h2', lock: 'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5zM12 15v2', check: 'M5 12.5l4.5 4.5L19 7', home: 'M3 11l9-7 9 7v9H3zM9 20v-6h6v6', gk: 'M12 11a4 4 0 100-8 4 4 0 000 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7', clip: 'M7 4h10v17H7zM10 2h4v4h-4zM10 11h4M10 15h4', load: 'M3 20h18M6 20v-6M11 20V9M16 20V4', star: 'M4 6h9M4 12h13M4 18h6M17 6h3M20 12h0M14 18h6', cal: 'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5', cup: 'M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4M12 13v4M8 20h8M10 17h4v3h-4z', globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9z', menu: 'M4 7h16M4 12h16M4 17h16', swap: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4', doc: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7M9 7h3', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM9 19.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z', save: 'M12 4v11M7 10l5 5 5-5M4 20h16', back: 'M12 15V4M7 9l5-5 5 5M4 20h16', pen: 'M4 20l1-4.500L16.500 4a2 2 0 013 3L8 18.500zM14.500 6l3.500 3.500', eye: 'M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9.500-4.500-1.500-8-4.500-8-9.500V6z', plus: 'M12 5v14M5 12h14', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', warn: 'M12 3l10 18H2zM12 10v5M12 18v.2', file: 'M6 3h8l4 4v14H6zM14 3v4h4', cam: 'M3 8h4l2-3h6l2 3h4v11H3zM12 17a3.500 3.500 0 100-7 3.500 3.500 0 000 7z' };
  const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const opt = (list, val, empty) => (empty != null ? `<option value="">${esc(empty)}</option>` : '') + list.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(val ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join('');

  // Títulos que pone la app («Jornada 5»): se guardan en el idioma de ese momento y se enseñan en el actual
  const ttl = s => { const m = /^(?:Jornada|Matchday|Journée) (\d+)$/.exec(s?.title || ''); return m ? T('Jornada {0}', m[1]) : s?.title || ''; };
  // Tablas de textos que se rehacen al cambiar de idioma
  let BAND, SIGN, ERR, COLS, NAV, noWeek;
  function words() {
    localize();
    BAND = { na: T('Faltan datos'), lo: T('Por debajo de lo habitual'), ok: T('Habitual'), hi: T('Alta'), vh: T('Muy alta') };
    SIGN = { '+': T('Positivo'), '-': T('Negativo') };
    ERR = { quota_exceeded: T('El almacén está lleno. Borra fotos o sesiones antiguas para seguir guardando.'), invalid_argument: T('No tienes permiso para guardar aquí. Pide al propietario acceso de edición.'), revoked: T('Se ha perdido el acceso al almacén. Vuelve a abrir la página.'), not_granted: T('Esta vista no puede guardar datos.'), local: T('El navegador no ha podido guardar. Recarga la página y vuelve a intentarlo.') };
    COLS = [[T('PJ'), T('Partidos jugados'), r => r[2], ''], [T('G'), T('Ganados'), r => r[3], 'o'], [T('E'), T('Empatados'), r => r[4], 'o'], [T('P'), T('Perdidos'), r => r[5], 'o'], [T('GF'), T('Goles a favor'), r => r[6], 'o'], [T('GC'), T('Goles en contra'), r => r[7], ''], [T('DG'), T('Diferencia de goles'), r => (r[6] - r[7] > 0 ? '+' : '') + String(r[6] - r[7]).replace('-', '−'), 'o3']];
    NAV = [['inicio', T('Inicio'), 'home'], ['porteros', T('Porteros'), 'gk'], ['microciclo', T('Microciclo'), 'cal'], ['liga', T('Resultados'), 'cup'], ['equipos', T('Mi equipo'), 'shield']];
    noWeek = `<p class="note">${T('No hay sesiones esta semana.')} <button class="link" type="button" data-a="new-session">${T('Planificar una')}</button></p>`;
  }

  // ───────── Estado
  const LISTS = ['teams', 'keepers', 'photos', 'sessions', 'evals', 'drills', 'prefs'];
  const empty = () => Object.fromEntries(LISTS.map(l => [l, {}]));
  const WEB = window.EDP_WEB;      // versión web: el cuaderno vive en este navegador (web.js)
  const S = { db: empty(), mode: 'load', slow: false, team: '', week: 0, asof: '', type: '', q: '', D: null, parked: null, cat: null, dl: null, assets: null, busy: 0 };
  let base = null, db = null, loadIx = {}, charts = {};
  const L = l => Object.entries(S.db[l]).map(([id, d]) => ({ id, ...d }));
  const teams = () => L('teams').sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  const keepers = t => L('keepers').filter(k => !(t ?? S.team) || k.teamId === (t ?? S.team)).sort((a, b) => (a.teamId || '').localeCompare(b.teamId || '') || (a.num || 99) - (b.num || 99));
  const sessions = () => L('sessions').filter(s => !S.team || s.teamId === S.team).sort(byDate);
  const evalsOf = k => L('evals').filter(e => e.keeperId === k).sort(byDate);
  const teamName = id => S.db.teams[id]?.name || T('Sin equipo');

  // ───────── Equipo activo, escudo y colores
  const isOwn = t => t?.comp?.id === 'otra';      // competición que no está en la app: sus datos los pone el entrenador (t.own)
  const groupRow = (t, name) => { const g = t && catGroup(t); return g && name ? (g.table || g.teams).find(r => r[0] === name) : null; };
  const crestOf = t => isOwn(t) ? -1 : groupRow(t, t?.rffm)?.[1] ?? -1, rivalIx = s => { const t = S.db.teams[s.teamId]; return isOwn(t) ? -1 : groupRow(t, s.rival)?.[1] ?? -1; };
  // Catálogos de ligas ya cargados, uno por federación. S.cat es el que se está mirando; el de cada equipo sale del identificador de su competición
  const CATS = {}, catK = k => typeof CATS[k] === 'object' ? CATS[k] : null, feder = c => Regiones.por[Regiones.de(c?.id)];
  function carga(k) {
    if (CATS[k]) return; CATS[k] = 'load';
    fetch(Regiones.archivo(k), { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject()).then(d => {
      CATS[k] = Regiones.prepara(k, d); if (k === S.reg) mira(k); if (k === 'mad' && S.mode === 'demo') enlaza(S.db); if (S.D?.k === 'team' && S.D.reg === k) S.D.d.ftype ||= d.comps[0]?.type; if (S.mode !== 'load') render();
    }, () => { CATS[k] = 'err'; if (S.mode !== 'load') render(); });
  }
  function mira(k) { S.reg = k; carga(k); S.cat = catK(k); }
  const nombreReg = k => k === 'nac' ? T('Ligas nacionales') : Regiones.por[k].name;
  const eligeReg = (id, k, extra = '') => `<label class="reg">${T('Comunidad')}<select id="${id}">${opt(Regiones.L.map(r => [r.k, nombreReg(r.k) + (r.k === 'nac' ? '' : ` (${r.fed})`)]), k)}${extra}</select></label>`;
  const catNote = (k, a = '') => CATS[k] === 'err' ? `<p class="note">${T('No se han podido cargar las ligas de {0}.', esc(nombreReg(k)))} <button type="button" class="link" data-a="cal-retry">${T('Reintentar')}</button>${a}</p>` : `<p class="note">${T('Cargando las ligas de {0}…', esc(nombreReg(k)))}</p>`;
  const crestColors = ix => { const e = Regiones.escudo(ix); return e && catK(e.k)?.crests?.[e.i]?.filter(Tema.valid); };
  const colorsOf = t => [t?.colors, crestColors(crestOf(t)), logoOf(t) && t.logoc, t?.tint].find(c => Tema.valid(c?.[0]))?.slice(0, 2).map(c => Tema.valid(c) ? c : '#ffffff') || null;
  const SH = 'M12 1.800l8.600 3v6.400c0 5.500-3.700 9-8.600 11-4.900-2-8.600-5.500-8.600-11V4.800z';
  // Las láminas llevan 6 × 6 escudos ya recortados. En grande se usa la versión HD (3 × 3 por lámina), que sustituye a la normal en cuanto carga
  const webp = /^[\w-]+\.webp$/, hd = {}, sprite = (f, j, n) => `background-image:url(${f});background-size:${n * 100}% ${n * 100}%;background-position:${j % n * 100 / (n - 1)}% ${Math.floor(j / n) * 100 / (n - 1)}%`;
  const lamina = (k, n) => webp.test(n || '') ? Regiones.ruta(k, 'escudos/' + n) : '';
  function wantHd(k, ix, s) {
    const f = s * Math.max(1, window.devicePixelRatio || 1) > 112 ? lamina(k, catK(k)?.hd?.[Math.floor(ix / 9)]) : ''; if (!f) return '';
    if (!hd[f]) { const im = hd[f] = new Image(); im.onload = () => { im.ok = true; document.querySelectorAll(`.cr[data-hd="${f}"]`).forEach(e => { e.style.cssText = `--s:${e.style.getPropertyValue('--s')};${sprite(f, +e.dataset.j, 3)}`; }); }; im.onerror = () => delete hd[f]; im.src = f; }
    return f;
  }
  function crest(ix, s = 32, c) {
    const q = Regiones.escudo(ix), f = q ? lamina(q.k, catK(q.k)?.sheets?.[Math.floor(q.i / 36)]) : '';
    if (f) { ix = q.i; const j = ix % 36, h = wantHd(q.k, ix, s); return `<span class="cr" aria-hidden="true"${h ? ` data-hd="${h}" data-j="${ix % 9}"` : ''} style="--s:${s}px;${h && hd[h].ok ? sprite(h, ix % 9, 3) : sprite(f, j, 6)}"></span>`; }
    return `<span class="cr" aria-hidden="true" style="--s:${s}px"><svg viewBox="0 0 24 24"><path d="${SH}" fill="${c ? c[0] : 'var(--line)'}"/><path d="M12 1.800l8.600 3v6.400c0 5.500-3.700 9-8.600 11z" fill="${c ? c[1] || '#ffffff' : 'var(--s2)'}"/><path d="${SH}" fill="none" stroke="#fff" stroke-opacity="${c ? .8 : .3}" stroke-width="1.100"/></svg></span>`;
  }
  // Escudo subido por el entrenador, para los equipos que no tienen uno en su federación
  const logoOf = t => typeof t?.logo === 'string' && /^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/.test(t.logo) && crestOf(t) < 0 ? t.logo : '';
  const teamCrest = (t, s) => { const l = logoOf(t); return l ? `<span class="cr" aria-hidden="true" style="--s:${s}px;background-image:url(${l});background-size:contain;background-position:center"></span>` : crest(crestOf(t), s, colorsOf(t)); };
  const crestIn = (g, n, ix, s) => g?.own && n === g.own.rffm ? teamCrest(g.own, s) : crest(ix, s);
  // Lo que la pizarra necesita del club para sus vallas y su paleta: nombre, colores y dónde está el escudo
  function clubDe(t) {
    const c = t && colorsOf(t); if (!c) return t ? { ...Pizarra.GK, n: t.club || t.name } : Pizarra.GK; const l = logoOf(t), q = Regiones.escudo(crestOf(t)), f = q ? lamina(q.k, catK(q.k)?.sheets?.[Math.floor(q.i / 36)]) : '';
    return { n: t.club || t.name, c: [c[0], c[1] || '#ffffff'], e: l ? { f: l, j: 0, n: 1 } : f ? { f, j: q.i % 36, n: 6 } : null };
  }
  const active = () => S.db.teams[S.team] ? { id: S.team, ...S.db.teams[S.team] } : teams().length === 1 ? teams()[0] : null;
  function palette() {
    if (S.D?.k === 'team') return colorsOf(S.D.d);
    const t = active(), all = t ? [colorsOf(t)] : teams().map(colorsOf);
    return all.length && all.every(c => String(c) === String(all[0])) ? all[0] : null;
  }
  let painted;
  function paint() {
    if (S.mode === 'load') return; const c = palette(), k = String(c); if (k === painted) return; painted = k; Tema.apply(c);
    if (S.mode === 'cloud' && !S.D) try { c ? localStorage.setItem('bp-colores', JSON.stringify(c)) : localStorage.removeItem('bp-colores'); } catch { }
  }
  const pref = o => { S.chosen = true; if (S.mode !== 'load') return save('prefs', 'ui', { ...S.db.prefs?.ui, team: S.team, ...o }); };
  // Titular: el nombre escrito en Ajustes o, si no hay, el de su cuenta de Claude (S.who). Este último nunca se guarda
  const myName = () => S.db.prefs?.ui?.name || S.real?.db.prefs?.ui?.name || '', holder = () => myName() || S.who || '';
  function paintSwitch() {
    const el = $('sw'), ts = S.mode === 'load' || closed() ? [] : teams(), t = active(); el.hidden = !ts.length; $('app').classList.toggle('has', ts.length > 0); if (!ts.length) return;
    const line = x => [x.comp?.name, x.group?.name].filter(Boolean).join(', ') || x.club || T('Sin liga');
    const h = `<summary aria-label="${T('Cambiar de equipo. Ahora: {0}', esc(t ? t.name : T('todos los equipos')))}">${t ? teamCrest(t, 44) : crest(-1, 44)}<span><b>${esc(t ? t.name : T('Todos los equipos'))}</b><small>${esc(t ? line(t) : plu(ts.length, 'equipo'))}</small></span>${ic('right')}</summary><div>${ts.map(x => `<button type="button" data-a="team" data-v="${esc(x.id)}" aria-pressed="${x.id === t?.id}">${teamCrest(x, 36)}<span><b>${esc(x.name)}</b><small>${esc(line(x))}</small></span></button>`).join('')}${ts.length > 1 ? `<button type="button" data-a="team" data-v="" aria-pressed="${!t}">${crest(-1, 36)}<span><b>${T('Todos los equipos')}</b><small>${T('Ver el cuaderno completo')}</small></span></button>` : ''}<button type="button" data-a="new-team"><span style="display:grid;place-items:center">${ic('plus')}</span><b>${T('Añadir equipo')}</b></button><a href="#equipos"><span style="display:grid;place-items:center">${ic('shield')}</span><b>${T('Mi equipo y ajustes')}</b></a></div>`;
    if (el._h !== h) { el._h = h; el.innerHTML = h; }
  }

  function toast(msg, label = '', fn) {
    const t = $('toast'); t.firstElementChild.textContent = msg; t.lastElementChild.textContent = label; t.hidden = false;
    t.lastElementChild.onclick = () => { t.hidden = true; fn?.(); };
    clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, label ? 8000 : 3800);
  }
  const chain = {};
  async function save(list, id, data) {
    const clean = JSON.parse(JSON.stringify(data)); delete clean.id;
    const prev = S.db[list][id]; S.db[list][id] = clean; reindex();
    if (S.mode !== 'cloud') return true;
    const key = list + id, run = (chain[key] || Promise.resolve()).then(() => db.doc(`${base}/${list}/${id}`).set(clean));
    chain[key] = run.catch(() => { });
    try { await run; return true; } catch (e) { if (prev) S.db[list][id] = prev; else delete S.db[list][id]; reindex(); toast(ERR[e.code] || T('No se ha podido guardar. Revisa la conexión y vuelve a intentarlo.')); return false; }
  }
  async function removeKeeper(id) {
    const all = [['keepers', id], ['photos', id], ...evalsOf(id).map(e => ['evals', e.id])].filter(([l, i]) => S.db[l][i]).map(([l, i]) => [l, i, S.db[l][i]]);
    for (const [l, i] of all) await remove(l, i);
    toast(T('Portero borrado, con su foto y evaluaciones'), T('Deshacer'), async () => { for (const [l, i, d] of all) await save(l, i, d); render(); });
  }
  async function remove(list, id, msg) {
    const old = S.db[list][id]; if (!old) return;
    delete S.db[list][id]; reindex(); render();
    if (S.mode === 'cloud') try { await db.doc(`${base}/${list}/${id}`).delete(); } catch (e) { S.db[list][id] = old; reindex(); render(); return toast(ERR[e.code] || T('No se ha podido borrar.')); }
    if (msg) toast(msg, T('Deshacer'), async () => { await save(list, id, old); render(); });
  }

  // ───────── Carga: RPE × minutos (Foster), ventana de 7 y 28 días
  const ua = p => p && p.st === 'p' && p.rpe != null && p.rpe !== '' && p.min ? p.rpe * p.min : null;
  function reindex() {
    loadIx = {};
    for (const s of Object.values(S.db.sessions)) for (const [k, p] of Object.entries(s.players || {})) { const v = ua(p); if (v != null) (loadIx[k] ??= {})[s.date] = (loadIx[k][s.date] || 0) + v; }
  }
  const sum = (k, end, n) => { let t = 0; for (let i = 0; i < n; i++) t += loadIx[k]?.[add(end, -i)] || 0; return t; };
  function metrics(k, end) {
    const days = Object.keys(loadIx[k] || {}).filter(d => d <= end).sort(), week = [...Array(7)].map((_, i) => loadIx[k]?.[add(end, -i)] || 0);
    const acute = week.reduce((a, b) => a + b, 0), past = days.length ? diff(end, days[0]) : 0, enough = days.length && past >= 20;
    // Media por semana de los últimos 28 días. Si los registros empezaron hace menos, se reparte entre los días que hay: si no, una carga igual cada semana parecería una subida
    const chronic = sum(k, end, 28) / Math.max(1, Math.min(4, (past + 1) / 7));
    const m = acute / 7, sd = Math.sqrt(avg(week.map(v => (v - m) ** 2))), ratio = enough && chronic ? acute / chronic : null, mono = acute && sd ? m / sd : null;
    const band = ratio == null ? 'na' : ratio < .8 ? 'lo' : ratio <= 1.3 ? 'ok' : ratio <= 1.5 ? 'hi' : 'vh';
    return { acute, chronic, ratio, mono, strain: mono ? acute * mono : null, band };
  }
  const bandTag = b => b === 'hi' || b === 'vh' ? `<span class="tag warn">${ic('warn')}${BAND[b]}</span>` : `<span class="tag">${BAND[b]}</span>`;
  const weeks = (k, end, n) => [...Array(n)].map((_, i) => { const e = add(end, -7 * (n - 1 - i)); return { end: e, v: sum(k, e, 7) }; });
  // Un portero borrado sigue apuntado en sus sesiones, por si se deshace el borrado, pero no cuenta
  const asiste = s => Object.entries(s.players || {}).filter(([k]) => S.db.keepers[k]), present = s => asiste(s).filter(([, p]) => p.st === 'p');
  const sLoad = s => avg(present(s).map(([, p]) => ua(p)).filter(v => v != null));
  // Con 0 minutos no hay carga que apuntar: el portero no jugó
  const pending = s => s.date <= today() && present(s).some(([, p]) => p.min !== 0) && !present(s).some(([, p]) => ua(p) != null);
  const blockAvg = (e, b) => avg(b.items.map(([c]) => e?.scores?.[c]).filter(v => v != null));
  const total = e => avg(BLOCKS.map(b => blockAvg(e, b)).filter(v => v != null));

  // ───────── Piezas
  function jersey(id, num) {
    return `<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="250" fill="var(--s2)"/><path d="M66 62L30 82 2 168l36 14 14-34v102h96V148l14 34 36-14-28-86-36-20c-6 16-62 16-68 0z" fill="var(--jer)"/><path d="M134 62l36 20 28 86-36 14-14-34v102h-26c14-60 12-130-14-177 12-1 23-4 26-11z" fill="var(--jer2)"/><path d="M66 62c6 16 62 16 68 0l-8-5c-9 9-43 9-52 0z" fill="#fff" opacity=".85"/><text x="100" y="188" text-anchor="middle" font-family="'Instrument Sans',Arial,sans-serif" font-size="84" font-weight="800" fill="var(--onjer)" style="font-stretch:70%">${esc(num || '')}</text></svg>`;
  }
  const photoOf = id => { const d = S.db.photos[id]?.d; return typeof d === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d) ? d : null; };
  const pic = (k, cls = '', badge = '') => { const p = photoOf(k.id); return `<span class="ph ${cls}">${p ? `<img src="${p}" alt="">${cls ? '' : `<span class="n">${esc(k.num || '')}</span>`}` : jersey(k.id, k.num)}${badge}</span>`; };
  const head = (h, p, right = '') => `<div class="head"><div><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div><div class="row">${right}</div></div>`;
  const btn = (a, l, c = '', x = '') => `<button type="button" class="b ${c}" data-a="${a}" ${x}>${l}</button>`;
  // Sin la versión completa solo se abren el inicio, la compra, Ajustes (para que nadie se quede sin su copia de seguridad) y el ejemplo.
  // El ejemplo se puede tocar entero, pero vive en la memoria: no guarda, no descarga y no admite archivos, así que no sirve de cuaderno gratis
  const closed = () => !Pago.full && S.mode !== 'demo', visita = () => !Pago.full && S.mode === 'demo', FREE = /^(lang|yo|idioma|backup|restore|dto|dto-quita|copia-codigo|ya|demo|demo-end|enlace|instala|piz-ver)$/;
  const PART = { 'new-session': 'sesiones', 'new-keeper': 'porteros', 'new-eval': 'evaluacion', 'new-team': 'equipos', league: 'equipos', 'ver-liga': 'liga', 'drill-new': 'sesiones' };
  function gate(a) {
    if (visita() ? !/^(backup|restore|csv|report|pick-file|drill-png)$/.test(a) : !closed() || FREE.test(a)) return false;
    S.why = visita() ? 'saca' : PART[a] || ''; location.hash === '#completa' ? render(true) : location.hash = '#completa'; return true;
  }

  const sRow = s => {
    const v = sLoad(s), pl = (s.rpeT || 0) * (s.dur || 0), n = present(s).length;
    return `<li><a class="li" href="#sesion-${esc(s.id)}"><span class="day"><b>${+s.date.slice(8) || ''}</b><small>${esc(fmt(s.date, { weekday: 'short' }))}</small></span><span class="riv">${s.type === 'm' ? crest(rivalIx(s), 38) : ''}<span><b>${esc(s.type === 'm' && s.rival ? `${ttl(s) || T('Partido')}: ${s.rival}` : ttl(s) || TYPES[s.type])}</b><small class="mute">${esc([TYPES[s.type], active() ? '' : teamName(s.teamId), s.time, n ? plu(n, 'portero') : ''].filter(Boolean).join(' · '))}</small></span></span><span>${v != null ? `<b class="tn">${T('{0} UA', nf(v))}</b><small class="mute">${T('de media')}</small>` : pending(s) ? `<span class="tag warn">${ic('warn')}${T('Falta la carga')}</span>` : `<span class="tn mute">${pl ? nf(pl) + (' ' + T('UA previstas')) : T('Planificada')}</span>`}</span></a></li>`;
  };

  function score(s, size) {
    const t = S.db.teams[s.teamId], us = `<div>${teamCrest(t, size)}<span>${esc(t?.name || T('Tu equipo'))}</span></div>`, them = `<div>${crest(rivalIx(s), size)}<span>${esc(s.rival || T('Rival sin indicar'))}</span></div>`, out = s.venue === 'Visitante', done = s.gf != null && s.gc != null, a = out ? s.gc : s.gf, b = out ? s.gf : s.gc;
    return `<div class="score">${out ? them : us}<span class="num ${done ? '' : 'v'}" style="height:${size}px;display:grid;place-items:center">${done ? `${esc(a)} : ${esc(b)}` : esc(s.time || T('contra'))}</span>${out ? us : them}</div>`;
  }
  // ───────── Resultados y calendario de las federaciones. Cada archivo cal/NN.json trae varias ligas y se pide solo cuando hace falta
  const cal = {}, memo = new WeakMap(), compOf = id => { if (!id || id === 'otra') return; const k = Regiones.de(id); carga(k); return catK(k)?.comps.find(c => c.id === id); };
  const sinCat = id => { const q = CATS[Regiones.de(id)]; return typeof q === 'string' ? q : 'none'; };
  function fixtures(c, gid, id = c?.id) {
    if (!c || !Number.isInteger(c.cal)) return sinCat(id);
    const reg = Regiones.de(c.id), k = reg + c.cal;
    if (!cal[k]) { cal[k] = 'load'; fetch(Regiones.ruta(reg, `cal/${pad(c.cal)}.json`), { cache: 'no-cache' }).then(x => x.ok ? x.json() : Promise.reject()).then(d => cal[k] = d.g, () => cal[k] = 'err').then(() => { if (!S.D) render(); }); }
    return typeof cal[k] === 'string' ? cal[k] : cal[k][gid] || 'none';
  }
  function matches(k) {
    if (typeof k === 'string') return []; if (memo.has(k)) return memo.get(k);
    const day = d => d ? `20${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4, 6)}` : '';
    const l = k.r.flatMap(([n, d0, ms], ri) => ms.map(([a, b, x, y, d, h, f], i) => ({ ri, i, n, a: k.t[a], b: k.t[b], x, y, date: day(d || d0), moved: !!d && Math.abs(diff(day(d), day(d0) || day(d))) > 4, time: h ? `${h.slice(0, 2)}:${h.slice(2)}` : '', field: k.f[f] || '', done: x != null })));
    memo.set(k, l); return l;
  }
  const when = (a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99'));
  // Liga propia: los partidos guardados en el equipo, con la misma forma que los de las federaciones. La jornada puede ser un número, un texto («Semifinal») o faltar: entonces se agrupan por semana
  const roundKey = g => g.j || (g.d ? 'w' + monday(g.d) : ''), roundName = k => /^\d+$/.test(k) ? T('Jornada {0}', k) : /^w\d{4}-/.test(k) ? T('Semana del {0}', range(k.slice(1), add(k.slice(1), 6))) : k || T('Sin fecha');
  function ownRounds(t) {
    const o = new Map(); for (const g of t.own?.games || []) if (g.a && g.b) { const k = roundKey(g), d = g.d || '9'; if (!o.has(k) || d < o.get(k)) o.set(k, d); }
    return [...o].sort(([a, p], [b, q]) => /^\d+$/.test(a) && /^\d+$/.test(b) ? a - b : p.localeCompare(q)).map(x => x[0]);
  }
  function ownList(t) {
    const rs = ownRounds(t);
    return (t.own?.games || []).map((g, i) => {
      if (!g.a || !g.b) return null; const k = roundKey(g), m = { own: true, ri: rs.indexOf(k), i, n: g.j || '', a: g.a, b: g.b, x: g.x ?? null, y: g.y ?? null, date: g.d || '', moved: false, time: g.h || '', field: g.f || '' };
      // Si el resultado solo está en la sesión o en el informe de ese partido, vale igual
      if ((m.x == null || m.y == null) && t.id && m.date && (m.a === t.rffm || m.b === t.rffm)) { const s = sessionOf(t, m); if (s?.gf != null && s.gc != null) [m.x, m.y] = m.a === t.rffm ? [s.gf, s.gc] : [s.gc, s.gf]; }
      m.done = m.x != null && m.y != null; return m;
    }).filter(Boolean);
  }
  // Clasificación propia: la escrita por el entrenador o, si están los partidos de todo el grupo, la que sale de sus resultados
  function ownTable(t) {
    const ms = ownList(t).filter(m => m.done).sort(when), man = (t.own?.table || []).filter(r => r.n), o = {}, at = n => o[n] ??= [n, -1, 0, 0, 0, 0, 0, 0, 0, ''];
    for (const m of ms) for (const [n, f, c] of [[m.a, m.x, m.y], [m.b, m.y, m.x]]) { const r = at(n), k = f > c ? 3 : f === c ? 4 : 5; r[2]++; r[k]++; r[6] += f; r[7] += c; r[8] += k === 3 ? 3 : k === 4 ? 1 : 0; r[9] += 'GEP'[k - 3]; }
    const sort = l => l.sort((a, b) => b[8] - a[8] || b[6] - b[7] - a[6] + a[7] || b[6] - a[6] || a[0].localeCompare(b[0]));
    if (man.length) { const l = man.map(r => { const [g, e, p, f, c] = [r.g, r.e, r.p, r.gf, r.gc].map(v => +v || 0); return [r.n, -1, r.pj ?? g + e + p, g, e, p, f, c, r.pts ?? 3 * g + e, o[r.n]?.[9] || '']; }); return l.every((r, i) => !i || r[8] <= l[i - 1][8]) ? l : sort(l); }
    if (!ms.some(m => m.a !== t.rffm && m.b !== t.rffm)) return null;
    ownNames(t).forEach(at); return sort(Object.values(o));
  }
  const ownNames = t => [...new Set([...(t.own?.table || []).map(r => r.n), ...(t.own?.games || []).flatMap(g => [g.a, g.b])].filter(Boolean))];
  const ownGroup = t => ({ id: 'propia', name: t.group?.name || '', own: t, table: ownTable(t), teams: ownNames(t).map(n => [n, -1]) });
  const allGames = t => isOwn(t) ? ownList(t) : matches(fixtures(compOf(t?.comp?.id), t?.group?.id, t?.comp?.id)), calState = t => t.rffm && !isOwn(t) ? fixtures(compOf(t.comp?.id), t.group?.id, t.comp?.id) : '';
  const teamGames = t => t?.rffm ? allGames(t).filter(m => m.a === t.rffm || m.b === t.rffm).sort(when) : [];
  const other = (t, m) => m.a === t.rffm ? m.b : m.a, coming = m => !m.done && (m.date >= today() || m.own && !m.date);
  // El partido oficial visto desde nuestro equipo, con la misma forma que una sesión
  const asSession = (t, m) => { const home = m.a === t.rffm; return { type: 'm', teamId: t.id, title: m.own && !m.n ? T('Partido') : roundName(String(m.n)), date: m.date, time: m.time, rival: other(t, m), venue: home ? 'Local' : 'Visitante', gf: home ? m.x : m.y, gc: home ? m.y : m.x }; };
  const sessionOf = (t, m) => L('sessions').find(s => s.type === 'm' && s.teamId === t.id && s.rival === other(t, m) && s.date && Math.abs(diff(s.date, m.date)) < 5);
  const official = s => { const t = { id: s.teamId, ...S.db.teams[s.teamId] }, m = s.type === 'm' && s.gf == null && s.gc == null && s.rival && s.date ? teamGames(t).find(m => m.done && other(t, m) === s.rival && Math.abs(diff(s.date, m.date)) < 5) : null; return m ? asSession(t, m) : null; };
  function card(g, m, mine, t) {
    const ix = n => g?.own ? -1 : (g?.table || g?.teams || []).find(r => r[0] === n)?.[1] ?? -1, win = m.done && m.x !== m.y ? m.x > m.y ? 'a' : 'b' : '', own = t?.rffm && (m.a === t.rffm || m.b === t.rffm), ses = own && sessionOf(t, m);
    const row = (n, k) => `<span class="eq ${win && win !== k ? 'lo' : ''}">${crestIn(g, n, ix(n), 30)}<span>${esc(n)}</span></span>`, d = fmt(m.date, { weekday: 'short', day: 'numeric', month: 'short' });
    const state = m.done ? '' : coming(m) ? m.moved ? T('Aplazado de la jornada {0}', m.n) : '' : m.own || soloCal(t?.comp || S.lg) ? T('Sin resultado') : T('Sin resultado publicado');
    return `<li class="mc ${mine && (m.a === mine || m.b === mine) ? 'me' : ''}"><div>${row(m.a, 'a')}${row(m.b, 'b')}</div>${m.done ? `<div class="sc num"><span class="${win === 'b' ? 'lo' : ''}">${esc(m.x)}</span><span class="${win === 'a' ? 'lo' : ''}">${esc(m.y)}</span></div>` : `<div class="wh">${!m.date ? `<span>${T('Sin fecha')}</span>` : `<span>${esc(m.time ? d : fmt(m.date, { weekday: 'long' }))}</span><b class="num">${esc(m.time || dShort(m.date))}</b>`}</div>`}
      <p><span class="tx">${esc([m.done ? [d, m.time].filter(Boolean).join(', ') : m.time || !m.date || !coming(m) ? '' : T('Hora por confirmar'), m.field, state].filter(Boolean).join(' · '))}</span>${own ? `<span class="acts">${m.date && m.date <= today() ? infLink(t, m, ses) : ''}${fxLink(t, m, ses)}</span>` : ''}</p></li>`;
  }
  const soloCal = c => !!feder(c?.id ? c : { id: c?.comp })?.solo;
  const fxLink = (t, m, s, c = 'link') => s ? `<a class="${c}" href="#sesion-${esc(s.id)}">${T('Abrir sesión')}</a>` : `<button type="button" class="${c}" data-a="fx" data-tm="${esc(t.id)}" data-v="${m.ri}" data-i="${m.i}">${m.done || m.date < today() ? T('Anotar carga') : T('Preparar')}</button>`;
  const infLink = (t, m, s, c = 'link', l = T('informe')) => { const k = repOf(s); return k ? `<a class="${c}" href="#informe-${esc(s.id)}.${esc(k)}">${T('Ver {0}', l)}</a>` : `<button type="button" class="${c}" data-a="inf" ${s ? `data-id="${esc(s.id)}"` : `data-tm="${esc(t.id)}" data-v="${m.ri}" data-i="${m.i}"`}>${T('Hacer {0}', l)}</button>`; };
  // Partidos de un equipo, por fecha: los de la federación y los que el entrenador ha apuntado por su cuenta, sin repetir
  function games(t) {
    const used = new Set(), l = teamGames(t).filter(m => m.date).map(m => { const o = asSession(t, m), ses = sessionOf(t, m); if (ses) used.add(ses.id); return { m, ses, date: m.date, field: m.field, o: ses ? { ...ses, date: m.date, time: m.time || ses.time, gf: ses.gf ?? o.gf, gc: ses.gc ?? o.gc, venue: ses.venue || o.venue } : o }; });
    for (const s of L('sessions')) if (s.type === 'm' && s.teamId === t.id && s.date && !used.has(s.id)) l.push({ ses: s, date: s.date, o: s });
    return l.map(g => ({ ...g, t, done: g.o.gf != null && g.o.gc != null })).sort((a, b) => when(a.o, b.o));
  }
  const calNote = k => k === 'load' ? `<p class="note">${T('Cargando partidos…')}</p>` : k === 'err' ? `<p class="note">${T('No se han podido cargar los partidos.')} <button type="button" class="link" data-a="cal-retry">${T('Reintentar')}</button></p>` : `<p class="note">${T('La federación aún no ha publicado partidos de este grupo.')}</p>`;

  // Clasificación con escudos. Las columnas secundarias se pliegan cuando el panel es estrecho
  const zone = n => /desc(?:en|ien)/i.test(n) ? 'd' : /asc(?:en|ien)|play.?off/i.test(n) ? '' : 'zn', run = f => `<span class="run" role="img" aria-label="${T('Últimos partidos, del más antiguo al más reciente: {0}', [...f].map(c => T({ G: 'ganado', E: 'empatado', P: 'perdido' }[c])).join(', '))}">${[...f].slice(-5).map(c => `<i class="${c}">${T(c)}</i>`).join('')}</span>`;
  function table(st, from = 0, to = 99, short) {
    const cs = short ? COLS.filter((_, i) => i === 0 || i === 5) : COLS, g = st.g;
    return `<table class="std"><thead><tr><th><span class="sr">${T('Posición')}</span></th><th>${T('Equipo')}</th>${cs.map(c => `<th class="${c[3]}"><abbr title="${c[1]}">${c[0]}</abbr></th>`).join('')}${short ? '' : `<th class="o2" style="text-align:center">${T('Últimos 5')}</th>`}<th><abbr title="${T('Puntos')}">${T('Pts')}</abbr></th></tr></thead><tbody>${g.table.slice(from, to).map((r, k) => { const i = from + k, z = g.zones?.[r[10]]; return `<tr class="${i === st.i ? 'me' : ''}"><td class="${z ? 'z ' + zone(z) : ''}"${z ? ` title="${esc(T(z))}"` : ''}>${i + 1}</td><td><span class="eq">${crestIn(g, r[0], r[1], short ? 30 : 34)}<span>${esc(r[0]).replace(/\//g, '/<wbr>')}</span></span></td>${cs.map(c => `<td class="${c[3]}">${esc(c[2](r))}</td>`).join('')}${short ? '' : `<td class="o2" style="text-align:center">${run(String(r[9] || '').replace(/[^GEP]/g, ''))}</td>`}<td class="pt">${esc(r[8])}</td></tr>`; }).join('')}</tbody></table>`;
  }

  // ───────── Gráficos (SVG al ancho real)
  const ro = new ResizeObserver(es => es.forEach(e => draw(e.target)));
  function draw(el) {
    const c = charts[el.id], W = Math.round(el.clientWidth); if (!c || !W || el._w === W) return; el._w = W;
    el.innerHTML = c.kind === 'goal' ? goalChart(c, W) : c.kind === 'line' ? lineChart(c, W) : barChart(c, W);
  }
  const chart = (id, c, label) => { charts[id] = c; return `<div class="goal" id="${id}" role="img" aria-label="${esc(label)}" data-chart></div>`; };
  const nice = m => { if (m <= 0) return 400; const p = 10 ** Math.floor(Math.log10(m)); return [1, 2, 2.5, 4, 5, 8, 10].map(x => x * p).find(x => x >= m * 1.04) || 10 * p * 1.25; };
  const top = (x, y, w, h, r = 4) => h <= 0 ? '' : `M${x} ${y + h}V${y + Math.min(r, h)}q0-${Math.min(r, h)} ${r}-${Math.min(r, h)}h${w - 2 * r}q${r} 0 ${r} ${Math.min(r, h)}V${y + h}z`;
  function goalChart({ days }, W) {
    const post = W < 520 ? 6 : 7, H = Math.max(210, Math.min(330, W * .43)), gy = H - 1, x0 = post, x1 = W - post, band = (x1 - x0) / 7, max = nice(Math.max(...days.flatMap(d => [d.plan, d.real || 0]))), y = v => gy - v / max * (H - post - 40), t = today();
    let net = ''; for (let i = 1; i < Math.round((x1 - x0) / 26); i++) net += `M${(x0 + i * (x1 - x0) / Math.round((x1 - x0) / 26)).toFixed(1)} ${post}V${gy}`; for (let v = post + 26; v < gy - 6; v += 26) net += `M${x0} ${v}H${x1}`;
    const bw = Math.min(24, band * .3), bars = days.map((d, i) => {
      const cx = x0 + band * (i + .5), lab = d.real != null ? d.real : null;
      return `<path d="${top(cx - bw - 1, y(d.plan), bw, gy - y(d.plan))}" fill="var(--pale)"/>${d.real ? `<path d="${top(cx + 1, y(d.real), bw, gy - y(d.real))}" fill="var(--acc)"/>` : ''}${lab ? `<text x="${cx + 1 + bw / 2}" y="${y(lab) - 8}" text-anchor="middle" style="fill:var(--ink);font-weight:650;stroke:var(--halo);stroke-width:5;paint-order:stroke">${nf(lab)}</text>` : ''}
      <text x="${cx}" y="${H + 27}" text-anchor="middle" style="${d.date === t ? 'fill:var(--ink);font-weight:700' : ''}">${esc(fmt(d.date, { weekday: 'short' }).replace('.', ''))} ${+d.date.slice(8)}</text><rect class="hit" tabindex="0" x="${x0 + band * i}" y="${post}" width="${band}" height="${gy - post}" data-t="${esc(d.real != null ? nf(d.real) + (' ' + T('UA')) : d.plan ? T('Sin registrar') : T('Descanso'))}" data-s="${esc(d.plan ? T('Previstas {0} UA. {1}', nf(d.plan), d.names) : dLong(d.date))}"/>`;
    }).join('');
    return `<svg height="${H + 36}" viewBox="0 0 ${W} ${H + 36}"><path d="${net}" stroke="var(--line)" fill="none"/>${bars}<path d="M${post / 2} ${gy + 1}V${post / 2}H${W - post / 2}V${gy + 1}" fill="none" stroke="var(--ink)" stroke-width="${post}" stroke-linejoin="round"/><rect y="${gy + 1}" width="${W}" height="5" fill="var(--acc)"/></svg>`;
  }
  function barChart({ rows, ref, refName }, W) {
    const H = 190, l = 46, max = nice(Math.max(ref || 0, ...rows.map(r => r.v))), y = v => H - v / max * (H - 24), band = (W - l) / rows.length, bw = Math.min(24, band * .62), every = Math.ceil(rows.length / Math.max(3, Math.floor((W - l) / 62)));
    return `<svg height="${H + 30}" viewBox="0 0 ${W} ${H + 30}">${[0, .5, 1].map(f => `<path d="M${l} ${y(max * f) + .5}H${W}" stroke="var(--line)"/><text x="${l - 8}" y="${y(max * f) + 5}" text-anchor="end">${nf(max * f)}</text>`).join('')}${rows.map((r, i) => { const x = l + band * i, last = i === rows.length - 1; return `<path d="${top(x + (band - bw) / 2, y(r.v), bw, H - y(r.v))}" fill="var(--${last ? 'acc' : 'pale'})"/>${(rows.length - 1 - i) % every ? '' : `<text x="${x + band / 2}" y="${H + 23}" text-anchor="${last ? 'end' : 'middle'}" ${last ? `dx="${band / 2}"` : ''}>${esc(r.l)}</text>`}<rect class="hit" tabindex="0" x="${x}" y="0" width="${band}" height="${H}" data-t="${T('{0} UA', nf(r.v))}" data-s="${esc(r.t)}"/>`; }).join('')}${ref ? `<path d="M${l} ${y(ref)}H${W}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${l + 6}" y="${y(ref) - 7}" style="stroke:var(--halo);stroke-width:5;paint-order:stroke">${esc(refName)} ${nf(ref)}</text>` : ''}${rows.at(-1).v ? `<text x="${l + band * (rows.length - .5)}" y="${y(rows.at(-1).v) - 7}" text-anchor="middle" style="fill:var(--ink);font-weight:650;stroke:var(--halo);stroke-width:5;paint-order:stroke">${nf(rows.at(-1).v)}</text>` : ''}</svg>`;      // el valor va encima de la línea de la media
  }
  function lineChart({ pts }, W) {
    const H = 120, l = 26, r = 34, x = i => l + 8 + (pts.length < 2 ? 0 : i * (W - l - r - 8) / (pts.length - 1)), y = v => 10 + (10 - v) / 9 * (H - 20);
    return `<svg height="${H + 28}" viewBox="0 0 ${W} ${H + 28}">${[1, 5.5, 10].map(v => `<path d="M${l} ${y(v)}H${W}" stroke="var(--line)"/>`).join('')}<text x="${l - 8}" y="${y(10) + 5}" text-anchor="end">10</text><text x="${l - 8}" y="${y(1) + 5}" text-anchor="end">1</text><path d="M${pts.map((p, i) => `${x(i)} ${y(p.v)}`).join('L')}V${H}H${x(0)}z" fill="var(--acc)" opacity=".12"/><path d="M${pts.map((p, i) => `${x(i)} ${y(p.v)}`).join('L')}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round"/>${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="5" fill="var(--acc)" stroke="var(--halo)" stroke-width="2"/>${i === pts.length - 1 ? `<text x="${x(i) + 10}" y="${y(p.v) + 5}" style="fill:var(--ink);font-weight:650">${nf(p.v, 1)}</text>` : ''}${i === 0 || i === pts.length - 1 ? `<text x="${x(i)}" y="${H + 24}" text-anchor="${i ? 'end' : 'start'}">${esc(dShort(p.date))}</text>` : ''}<rect class="hit" tabindex="0" x="${x(i) - 14}" y="0" width="28" height="${H}" data-t="${T('{0} de 10', nf(p.v, 1))}" data-s="${esc(dLong(p.date))}"/>`).join('')}</svg>`;
  }

  // ───────── Vistas
  const goalArt = `<svg viewBox="0 0 1100 300" aria-hidden="true"><path d="M170 300V40h760v260" fill="#0003"/><path d="${[...Array(29)].map((_, i) => `M${196 + i * 25} 40v260`).join('')}${[...Array(10)].map((_, i) => `M170 ${65 + i * 25}h760`).join('')}" stroke="#fff" opacity=".22"/><path d="M470 300c4-52 10-92 26-112-30-14-62-44-84-84l-20-22c-8-10 6-22 16-12l22 20c28 26 62 42 96 44h48c34-2 68-18 96-44l22-20c10-10 24 2 16 12l-20 22c-22 40-54 70-84 84 16 20 22 60 26 112z" fill="var(--jer)"/><path d="M550 134h24c34-2 68-18 96-44l22-20c10-10 24 2 16 12l-20 22c-22 40-54 70-84 84 16 20 22 60 26 112h-54c10-60 4-120-26-166z" fill="var(--jer2)"/><path d="M526 128h48v18c-10 12-38 12-48 0z" fill="#c98d68"/><circle cx="550" cy="96" r="33" fill="#dca57f"/><path d="M517 92c0-52 66-52 66 0-10-14-20-19-33-19s-24 5-33 19z" fill="#2a1d15"/><path d="M408 106c-22 2-40-20-34-42 4-14 26-18 38-6 14 14 14 36-4 48zM692 106c22 2 40-20 34-42-4-14-26-18-38-6-14 14-14 36 4 48z" fill="#fff"/><text x="550" y="252" text-anchor="middle" font-size="84" font-weight="800" fill="var(--onjer)" style="font-stretch:70%">1</text><path d="M170 300V40h760v260" fill="none" stroke="#fff" stroke-width="15" stroke-linejoin="round"/></svg>`;
  const iosNote = () => WEB?.ios ? `<p class="note">${T('En iPhone o iPad, añade antes la app a la pantalla de inicio (Compartir, Añadir a pantalla de inicio) y úsala desde ahí. Safari puede borrar lo guardado si pasas una semana sin abrir la página.')}</p>` : '';
  function vStart() {
    const t = teams().length, k = L('keepers').length;
    return `<div class="band start"><div><h1>${t ? T('Ya tienes equipo. Ahora, tus porteros') : T('Crea tu cuaderno de porteros')}</h1><p>${T('Fichas con foto, sesiones, carga de cada entrenamiento y evaluaciones. Solo tú ves lo que guardas.')}</p></div>${goalArt}</div>
    <div class="go"><div><span class="ti">${ic('shield')}</span><h2>${T('Tu equipo y su liga')}</h2><p>${T('Elige tu comunidad y busca tu club. La app toma su escudo, sus colores, su clasificación y sus partidos. Si tu liga no está, la añades tú.')}</p>${btn('new-team', t ? T('Añadir otro equipo') : T('Crear equipo'), t ? '' : 'pri')}</div><div><span class="ti">${ic('gk')}</span><h2>${T('Tus porteros')}</h2><p>${T('Nombre completo, foto, dorsal y datos físicos de cada uno.')}</p>${btn('new-keeper', T('Añadir portero'), t && !k ? 'pri' : '')}</div><div><span class="ti">${ic('clip')}</span><h2>${T('Tu primera sesión')}</h2><p>${T('Parte de una plantilla, adjunta tus archivos y anota la carga al terminar.')}</p>${btn('new-session', T('Nueva sesión'), k ? 'pri' : '')}</div></div>
    ${S.mode === 'demo' ? '' : `<p class="note">${T('¿Prefieres verlo funcionando antes?')} <button type="button" class="link" data-a="demo">${T('Explorar con datos de ejemplo')}</button></p>`}${WEB && S.mode !== 'demo' ? `<p class="note">${Nube.on ? T('Lo que guardes se copia solo. ¿Tienes también una copia de seguridad en un archivo?') : T('Lo que guardes se queda en este navegador. ¿Ya tienes una copia de seguridad?')} <button type="button" class="link" data-a="restore">${T('Restaurarla aquí')}</button></p>${Nube.on ? '' : iosNote()}` : ''}${nubeHome()}`;
  }
  // Semana a «off» semanas de la actual: la usan la portada (siempre la de hoy) y Microciclo
  function weekOf(off) {
    const mon = add(monday(today()), off * 7), sun = add(mon, 6), wk = sessions().filter(s => s.date >= mon && s.date <= sun), ks = keepers();
    const days = [...Array(7)].map((_, i) => { const date = add(mon, i), ss = wk.filter(s => s.date === date), byTeam = {}; ss.forEach(s => byTeam[s.teamId] = (byTeam[s.teamId] || 0) + (s.rpeT || 0) * (s.dur || 0)); const re = ks.map(k => ss.some(s => ua(s.players?.[k.id]) != null) ? loadIx[k.id]?.[date] : null).filter(v => v != null); return { date, plan: avg(Object.values(byTeam)) || 0, real: re.length ? avg(re) : null, names: ss.map(ttl).join(', ') }; });
    const done = wk.filter(s => sLoad(s) != null).length, marks = wk.filter(s => s.date <= today()).flatMap(s => asiste(s).map(([, p]) => p)).filter(p => p.st !== 's'), att = marks.length ? marks.filter(p => p.st === 'p').length / marks.length * 100 : null;
    const wkLoad = avg(ks.map(k => days.reduce((a, d) => a + (loadIx[k.id]?.[d.date] || 0), 0)).filter(Boolean));
    const band = (top = '') => `<div class="band wk">${top}<div class="stage"><div class="sec">${chart('c-week', { kind: 'goal', days }, T('Carga prevista y real de cada día de la semana'))}<div class="key"><span><i class="p"></i>${T('Prevista')}</span><span><i></i>${T('Real')}</span></div></div>
      <div class="figs"><div><span>${T('Carga por portero')}</span><b>${nf(wkLoad)}<small>${T('UA')}</small></b></div><div><span>${T('Sesiones con carga registrada')}</span><b>${done}<small>${T('de {0}', wk.length)}</small></b></div><div><span>${T('Asistencia')}</span><b>${att == null ? '—' : nf(att) + '<small>%</small>'}</b></div></div></div></div>`;
    return { mon, sun, wk, ks, days, band };
  }
  // Inicio de quien aún no ha comprado: qué hace la app, con sus pantallas de verdad, el precio y el ejemplo abierto.
  // Las pantallas son capturas del propio ejemplo en cada idioma. Si cambia el diseño se rehacen con pruebas/pantallas.js
  const shot = (n, alt, w, h, x = '') => `<img src="pantallas/${Idioma.id}-${n}.webp" width="${w}" height="${h}" alt="${alt}" ${x}>`;
  const PRUEBA = () => [
    ['microciclo', 'microciclo', T('Tu semana, prevista y real'), T('Pones las sesiones de cada día y la app compara la carga que habías previsto con la que ha hecho cada portero.'), T('Pantalla del microciclo con la carga prevista y real de cada día')],
    ['sesiones', 'ejemplo-1', T('Sesiones con sus ejercicios'), T('Trae sesiones hechas, con el dibujo y la explicación de cada tarea, para usarlas tal cual. En las tuyas apuntas o dibujas los ejercicios y adjuntas PDF, fotos y vídeos.'), T('Pantalla de una sesión con el dibujo y la explicación de cada tarea')],
    ['cargas', 'cargas', T('A quién aflojar y a quién apretar'), T('Al terminar apuntas del 1 al 10 lo dura que ha sido. La app avisa cuando un portero sube mucho sobre su media de cuatro semanas.'), T('Pantalla de cargas con la situación de cada portero')],
    ['evaluacion', 'portero-k1', T('Cómo progresa cada portero'), T('Una ficha por portero con su foto, sus datos y 22 criterios del 1 al 10. Al repetir la evaluación ves qué ha mejorado desde la anterior.'), T('Pantalla de la evaluación de un portero, comparada con la anterior')],
    ['informe', 'informe', T('El informe de cada partido'), T('Sus acciones, cada gol en su sitio de la portería, los momentos clave y el mensaje para el portero. Todo en una página.'), T('Pantalla del informe de partido con los goles marcados en la portería')],
    ['liga', 'liga', T('Tu liga, juegues donde juegues'), T('Elige tu comunidad y tu club: la clasificación, los resultados y los próximos partidos ya están dentro. Si tu liga no está, la añades tú: pegas la tabla de tu federación o la escribes.'), T('Pantalla con la clasificación de una liga añadida por el entrenador')]];
  const faq = () => [
    [T('¿Es una suscripción?'), T('No. Pagas {0} una sola vez, sin cuotas ni renovaciones.', price())],
    [T('¿Está mi liga en la app?'), T('Están las ligas federadas de Madrid, Aragón, Asturias, Cantabria, Castilla-La Mancha, Castilla y León, Extremadura, Galicia, Illes Balears, La Rioja, Murcia, Navarra, País Vasco, Ceuta y Melilla, y las nacionales de la RFEF, con sus grupos, equipos, resultados y próximas jornadas. De la Comunitat Valenciana están los equipos y el calendario de las ligas que publica su federación, sin resultados ni clasificación. Faltan Andalucía, Canarias y Cataluña. {0} Lo que no esté lo añades tú, y el resto de la app funciona igual. El ejemplo usa una liga inventada para que veas cómo queda.', !WEB ? T('Los datos son de la fecha que ves en cada liga.') : T('Los datos de Madrid se renuevan cada semana y los de Galicia, cada día: los resultados entran a partir de la madrugada siguiente al partido. Los demás son de la fecha que ves en cada liga y no tienen un día fijo de renovación.'))],
    [T('¿En qué dispositivos funciona?'), T('En el móvil, la tableta y el ordenador, desde el navegador. No hay que buscarla en ninguna tienda, y puedes ponerla en la pantalla de inicio como una app más. Con tu correo y tu código la abres en todos los tuyos.')],
    [T('¿Funciona sin cobertura?'), T('Sí. Después de abrirla una vez con tu código, funciona sin conexión en ese dispositivo. Los resultados y las clasificaciones se quedan como la última vez que hubo red.')],
    [T('¿Quién ve los datos de mis porteros?'), T('Tú. Se guardan en tu dispositivo, no en GK LAB. Si activas la copia automática, salen de él ya cifrados y puedes borrar esa copia cuando quieras.')],
    [T('¿Y si pierdo o cambio el móvil?'), T('Con la copia automática activada, abres la app en el nuevo con tu correo y tu código y vuelve tu cuaderno. Los archivos que adjuntas a las sesiones no van en la copia.')],
    [T('¿Cómo se paga?'), T('Con tarjeta, Apple Pay, Google Pay o Bizum, en la página segura de Stripe. El acceso se abre al momento y el código te llega también en el recibo.')]];
  const offer = () => { const of = Pago.oferta; return of ? `<p class="of">${T('Hasta el {0} cuesta {1} con el código {2}.', fin(of.hasta), `<b>${money(of.precio)}</b>`, `<b>${of.codigo}</b>`)}</p>` : ''; };
  const buy = () => `<a class="b pri" href="#completa">${T('Conseguir la app completa')}</a>`;
  function vPitch() {
    return `${appNote()}<section class="band hero2"><div><h1>${T('La app para entrenadores de porteros')}</h1><p>${T('Planifica la semana, controla la carga, evalúa a cada portero y haz el informe de cada partido. Para cualquier liga.')}</p>${cost()}${offer()}<div class="row">${buy()}${btn('demo', ic('eye') + T('Ver el ejemplo'))}</div>${Pago.aqui ? `<button type="button" class="link" data-a="ya">${T('Ya la he comprado')}</button>` : ''}</div><div class="tel">${shot('inicio', T('Inicio de la app en un móvil, con la carga de la semana'), 780, 1520, 'fetchpriority="high"')}</div></section>
      <section class="ens"><div class="tit"><h2>${T('Esto es lo que haces con ella')}</h2><p class="mute">${T('Son pantallas reales de la app con un equipo y una liga inventados.')}</p></div>
      <article class="ancha"><div><h3>${T('Dibuja tus ejercicios')}</h3><p>${T('Una pizarra con porteros en catorce posturas, material y flechas, con el campo visto de frente, de lado o desde arriba. Pulsa reproducir y el ejercicio se mueve.')}</p>${btn('demo', T('Verlo en el ejemplo') + ic('right'), 'ver', `data-v="sesiones" aria-label="${T('Verlo en el ejemplo')}: ${T('Dibuja tus ejercicios')}"`)}</div>${Pizarra.vista(Pizarra.modelos()[1].d, Pizarra.GK, T('Dibujo de {0}', Pizarra.modelos()[1].n))}</article>
      ${PRUEBA().map(([n, h, t, p, alt]) => `<article><div><h3>${t}</h3><p>${p}</p>${btn('demo', T('Verlo en el ejemplo') + ic('right'), 'ver', `data-v="${h}" aria-label="${T('Verlo en el ejemplo')}: ${t}"`)}</div><div class="cap">${shot(n, alt, 780, 900, 'loading="lazy"')}</div></article>`).join('')}</section>
      <section class="sec faq"><h2>${T('Preguntas')}</h2>${faq().map(([q, a]) => `<details><summary>${q}${ic('right')}</summary><p>${a}</p></details>`).join('')}</section>
      <section class="band buy offer"><div><h2>${T('La app completa')}</h2><p>${T('Porteros, sesiones, cargas, evaluaciones, informes de partido y tu liga, en un solo pago.')}</p>${offer()}</div><div class="pr">${cost()}<div class="row">${buy()}</div></div></section>`;
  }
  // Dentro de Instagram y otras redes la página se abre en un navegador aparte: lo que se guarda o se compra ahí no se ve luego en Safari o Chrome
  const RED = Pago.aqui && !Pago.acc ? (navigator.userAgent.match(/Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok/) || [])[0] : '', IPH = /iPhone|iPad/.test(navigator.userAgent);
  const redName = () => /Insta/.test(RED) ? 'Instagram' : /^FB/.test(RED) ? 'Facebook' : 'TikTok';
  const appNote = () => RED && !Pago.acc ? `<div class="note red"><p><b>${T('Estás dentro de {0}.', redName())}</b> ${T('Antes de comprar, ábrela en {0}: pulsa los tres puntos de arriba y elige «Abrir en el navegador». Lo que hagas aquí dentro no aparecerá después en {0}.', IPH ? 'Safari' : 'Chrome')}</p>${btn('enlace', T('Copiar el enlace'))}</div>` : '';
  const apps = () => `<div class="apps">${[['microciclo', 'cal', T('Microciclo'), T('La semana de un vistazo')], ['sesiones', 'clip', T('Sesión'), T('Tareas, cargas y archivos')]].map(([h, i, l, d], n) => `<a href="#${h}"><span class="ti">${ic(i)}</span><i aria-hidden="true">0${n + 1}</i><b>${l}</b><small>${d}</small>${lock()}</a>`).join('')}</div>`;
  const lock = () => closed() ? `<span class="lk">${ic('lock')}<span class="sr">${T('Con la versión completa')}</span></span>` : '';
  function vHome() {
    if (!L('keepers').length && !L('sessions').length) return vStart();
    const { wk, ks, band } = weekOf(0), end = today(), who = holder();
    const al = [];
    sessions().filter(pending).slice(0, 3).forEach(s => al.push([`#sesion-${s.id}`, ttl(s) || TYPES[s.type], T('Falta registrar la carga del {0}', dShort(s.date))]));
    ks.forEach(k => { const m = metrics(k.id, end); if (m.band === 'hi' || m.band === 'vh') al.push([`#portero-${k.id}`, k.name, m.band === 'vh' ? T('Carga muy alta: {0} veces su media', nf(m.ratio, 2)) : T('Carga alta: {0} veces su media', nf(m.ratio, 2))]); if (k.avail && k.avail !== 'ok') al.push([`#portero-${k.id}`, k.name, AVAIL[k.avail]]); const e = evalsOf(k.id)[0]; if (!e) al.push([`#portero-${k.id}`, k.name, T('Aún sin evaluar')]); else if (diff(today(), e.date) > 42) al.push([`#portero-${k.id}`, k.name, T('Última evaluación hace {0} semanas', Math.round(diff(today(), e.date) / 7))]); });
    const t = active(), st = t && standing(t), from = st ? Math.max(0, Math.min(st.i - 2, st.g.table.length - 5)) : 0, next = sessions().filter(s => s.type === 'm' && s.date >= today() && s.gf == null).pop(), gs = t ? teamGames(t) : [], fx = gs.find(coming), prev = gs.filter(m => m.done).at(-1), nx = fx && (!next || fx.date < next.date) && !sessionOf(t, fx) ? asSession(t, fx) : next;
    return `<div class="hola"><h1>${T('Hola')}${who ? `, ${esc(who)}` : ''}</h1><p>${T('Tu semana con tus porteros y porteras, en el móvil o en el ordenador.')}</p>${who || !S.whoOk ? '' : `<button type="button" class="link" data-a="yo">${T('Escribe tu nombre')}</button>`}</div>
      ${apps()}${nubeHome()}
      ${band(`<div class="row"><h2>${T('Carga de esta semana')}</h2><a class="link" href="#microciclo">${T('Ver microciclo')}</a></div>`)}
      <div class="cols"><section class="sec"><div class="row"><h2>${T('Sesiones de la semana')}</h2><a class="link" href="#sesiones">${T('Ver todas')}</a></div>${wk.length ? `<ul class="list">${wk.reverse().map(sRow).join('')}</ul>` : noWeek}</section>
      <section class="sec"><div class="row"><h2>${T('Requiere tu atención')}</h2></div>${al.length ? `<ul class="list">${al.slice(0, 6).map(([h, a, b]) => `<li><a class="li" style="grid-template-columns:minmax(0,1fr) auto" href="${esc(h)}"><span><b>${esc(a)}</b><small class="mute">${esc(b)}</small></span><span class="k mute">${ic('right')}</span></a></li>`).join('')}</ul>` : `<p class="note">${T('Todo al día: cargas registradas y evaluaciones recientes.')}</p>`}</section></div>
      ${st || nx ? `<div class="${st && nx ? 'cols' : 'sec plain'}">${st ? `<section class="sec"><div class="row"><h2>${T('Clasificación')}</h2><button type="button" class="link" data-a="ver-liga" data-v="tab" data-i="mi">${T('Ver completa')}</button></div>${table(st, from, from + 5, true)}</section>` : ''}${nx ? `<section class="sec next"><div class="row"><h2>${T('Próximo partido')}</h2>${nx === next ? `<a class="link" href="#sesion-${esc(next.id)}">${T('Abrir')}</a>` : `<button type="button" class="link" data-a="fx" data-v="${fx.ri}" data-i="${fx.i}">${T('Preparar')}</button>`}</div><div>${score(nx, 76)}<p class="mute">${esc([dLong(nx.date), nx.time ? '' : T('hora por confirmar'), T(nx.venue)].filter(Boolean).join(' · '))}</p></div>${prev ? `<div><h3>${T('Último resultado')}</h3><ul class="ms">${card(catGroup(t), prev, '', t)}</ul></div>` : ''}</section>` : ''}</div>` : ''}
      <section class="sec"><div class="row"><h2>${T('Porteros')}</h2><a class="link" href="#porteros">${T('Ver fichas')}</a></div><div class="squad">${ks.slice(0, 6).map(gkCard).join('')}</div></section>`;
  }
  function vMicro() {
    const { mon, sun, wk, band } = weekOf(S.week);
    const ses = s => { const v = sLoad(s), p = (s.rpeT || 0) * (s.dur || 0); return `<a href="#sesion-${esc(s.id)}" class="${s.type === 'm' ? 'm' : ''}"><b>${esc(s.type === 'm' && s.rival ? `${ttl(s) || T('Partido')}: ${s.rival}` : ttl(s) || TYPES[s.type])}</b><small>${esc([TYPES[s.type], active() ? '' : teamName(s.teamId), s.time].filter(Boolean).join(', '))}</small>${pending(s) ? `<span class="tag warn">${ic('warn')}${T('Falta la carga')}</span>` : v != null ? `<small><strong>${T('{0} UA', nf(v))}</strong> ${T('de media')}</small>` : p ? `<small>${T('{0} UA previstas', nf(p))}</small>` : ''}</a>`; };
    return head(T('Microciclo'), `<b>${T('Semana del {0}', esc(range(mon, sun)))}</b><br>${T('Carga media por portero y día, en unidades arbitrarias (RPE por minutos).')}`, btn('wk', ic('left'), 'ico', `data-v="-1" aria-label="${T('Semana anterior')}"`) + (S.week ? btn('wk', T('Hoy'), '', 'data-v="0"') : '') + btn('wk', ic('right'), 'ico', `data-v="1" aria-label="${T('Semana siguiente')}"`) + btn('new-session', ic('plus') + T('Nueva sesión'), 'pri')) + band()
      + `<section class="sec"><div class="row"><h2>${T('Día a día')}</h2><a class="link" href="#sesiones">${T('Todas las sesiones')}</a></div>${wk.length ? `<ol class="micro">${[...Array(7)].map((_, i) => { const d = add(mon, i), ss = wk.filter(s => s.date === d).sort((a, b) => (a.time || '').localeCompare(b.time || '')), md = [...new Set(ss.map(s => s.md).filter(Boolean))]; return `<li${d === today() ? ' class="hoy" aria-current="date"' : ''}><div class="dh"><span>${esc(fmt(d, { weekday: 'short' }))}</span><b>${+d.slice(8)}</b>${md.map(x => `<em>${esc(x)}</em>`).join('')}</div><div class="ds">${ss.map(ses).join('') || `<p>${T('Sin sesión')}</p>`}</div></li>`; }).join('')}</ol>` : noWeek}</section>`;
  }
  const gkCard = k => { const e = total(evalsOf(k.id)[0]); return `<a class="gk" href="#portero-${esc(k.id)}">${pic(k, '', active() ? '' : teamCrest(S.db.teams[k.teamId], 38))}<span><b>${esc(k.name)}</b><small class="mute">${[active() ? '' : esc(teamName(k.teamId)), e != null ? T('Nota media {0}', nf(e, 1)) : T('Sin evaluar')].filter(Boolean).join(' · ')}</small>${k.avail && k.avail !== 'ok' ? `<br><span class="tag warn">${ic('warn')}${AVAIL[k.avail] || ''}</span>` : ''}</span></a>`; };
  function vKeepers() {
    const q = fold(S.q.trim()), ks = keepers().filter(k => fold(k.name || '').includes(q));
    return head(T('Porteros'), plu(ks.length, 'ficha'), `<input id="fq" type="search" placeholder="${T('Buscar por nombre')}" aria-label="${T('Buscar portero')}" value="${esc(S.q)}" style="width:200px">` + btn('new-keeper', ic('plus') + T('Añadir portero'), 'pri')) + `<div class="squad">${ks.map(gkCard).join('')}<button type="button" class="add" data-a="new-keeper">${ic('cam')}${T('Añadir portero')}</button></div>`;
  }
  const shotsOf = k => { const z = [...Array(9)].map(() => ({ g: 0, p: 0 })); let m = 0, min = 0, cs = 0, g = 0, sv = 0; for (const s of Object.values(S.db.sessions)) { const p = s.players?.[k]; if (s.type !== 'm' || p?.st !== 'p' || !p.min && !p.shots?.length) continue; m++; min += +p.min || 0; if ((official(s) || s).gc === 0) cs++; (p.shots || []).forEach(x => { z[x.z]?.[x.r] != null && z[x.z][x.r]++; x.r === 'g' ? g++ : sv++; }); } return { z, m, min, cs, g, p: sv }; };
  function vKeeper(id) {
    const d = S.db.keepers[id]; if (!d) return missing(T('Este portero ya no está en tu cuaderno.'), '#porteros', T('Ver porteros'));
    const k = { id, ...d }, ev = evalsOf(id), e = ev[0], prev = ev[1], m = metrics(id, today()), sh = shotsOf(id), rp = L('sessions').filter(s => s.type === 'm' && s.date && hasRep(s.players?.[id])).sort(byDate), hist = L('sessions').filter(s => s.players?.[id] && s.date <= today()).sort(byDate), t = S.db.teams[k.teamId], rows = weeks(id, today(), 12).map(r => ({ v: r.v, l: dShort(r.end), t: T('Del {0} al {1}', dShort(add(r.end, -6)), dShort(r.end)) }));
    const att = hist.length ? hist.filter(s => s.players[id].st === 'p').length / hist.length * 100 : null;
    const facts = [[T('Edad'), age(k.birth) != null ? plu(age(k.birth), 'año') : ''], [T('Altura'), k.height ? k.height + ' cm' : ''], [T('Envergadura'), k.span ? k.span + ' cm' : ''], [T('Peso'), k.weight ? k.weight + ' kg' : ''], [T('Pie'), T(k.foot)], [T('Asistencia'), att != null ? T('{0} %', nf(att)) : ''], [T('Estado'), AVAIL[k.avail] || AVAIL.ok]].filter(x => x[1]);
    return `<div class="band id"><div class="hero">${pic(k)}<div><div class="t"><h1>${esc(k.name)}</h1><p class="mute tl">${t ? teamCrest(t, 30) : ''}<span>${esc([t?.name, t?.comp?.name, t?.group?.name].filter(Boolean).join(' · ') || T('Sin equipo'))}</span></p></div><dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div></div>
      <div class="row">${btn('new-eval', ic('plus') + T('Nueva evaluación'), 'pri', `data-id="${esc(id)}"`)}${btn('edit-keeper', T('Editar ficha'), '', `data-id="${esc(id)}"`)}${btn('report', T('Copiar informe'), '', `data-id="${esc(id)}"`)}</div></div>
      ${k.notes ? `<p class="note">${esc(k.notes)}</p>` : ''}
      <div class="cols"><section class="sec"><div class="row"><h2>${T('Carga semanal')}</h2>${bandTag(m.band)}</div>${chart('c-load', { kind: 'bars', rows, ref: m.chronic, refName: T('Media 4 semanas') }, T('Carga de las últimas 12 semanas'))}</section>
      <div class="figs"><div><span>${T('Últimos 7 días')}</span><b>${nf(m.acute)}<small>${T('UA')}</small></b></div><div><span>${T('Relación con su media de 4 semanas')}</span><b>${nf(m.ratio, 2)}</b></div><div><span>${T('Monotonía')}</span><b>${nf(m.mono, 1)}</b></div></div></div>
      <section class="sec"><div class="row"><h2>${T('Evaluación')}${e ? ` ${T('del {0}', esc(dShort(e.date)))}` : ''}</h2>${e ? `<span class="row"><b class="num" style="font-size:30px">${nf(total(e), 1)}</b><button type="button" class="link" data-a="edit-eval" data-id="${esc(e.id)}">${T('Editar')}</button></span>` : ''}</div>
      ${e ? `${prev ? `<div class="key"><span><i></i>${T('Actual')}</span><span><i style="width:2px;height:16px;border-radius:0;background:var(--ink)"></i>${T('Anterior, {0}', esc(dShort(prev.date)))}</span></div>` : ''}<div class="blocks">${BLOCKS.map(b => `<div><h3><span>${b.n}</span><span>${nf(blockAvg(e, b), 1)}</span></h3><div class="crit">${b.items.map(([c, n]) => { const v = e.scores?.[c], p = prev?.scores?.[c], df = v != null && p != null ? v - p : 0; return `<div><span>${n}</span><span class="track">${v != null ? `<i style="width:${v * 10}%"></i>` : ''}${p != null ? `<u style="left:calc(${p * 10}% - 1px)"></u>` : ''}</span><span class="tn"><b>${esc(v ?? '—')}</b>${df ? ` <small class="mute">${df > 0 ? '+' : '−'}${Math.abs(df)}</small>` : ''}</span></div>`; }).join('')}</div></div>`).join('')}
      <div><h3>${T('Conclusiones')}</h3>${[[T('Puntos fuertes'), e.strong], [T('A mejorar'), e.improve], [T('Objetivo'), e.goal]].filter(x => x[1]).map(([a, b]) => `<p style="margin-bottom:12px"><small class="mute">${a}</small><br>${esc(b)}</p>`).join('') || `<p class="mute">${T('Sin comentarios.')}</p>`}</div></div>` : `<p class="note">${T('Aún no has evaluado a este portero. Son 22 criterios en cinco bloques, del 1 al 10, y puedes dejar en blanco los que no hayas observado.')}</p>`}
      ${ev.length > 1 ? `<div class="cols"><div>${chart('c-ev', { kind: 'line', pts: ev.slice().reverse().filter(x => total(x) != null).map(x => ({ v: total(x), date: x.date })) }, T('Evolución de la nota media'))}</div><ul class="list">${ev.slice(0, 5).map(x => `<li><button type="button" class="li" data-a="edit-eval" data-id="${esc(x.id)}" style="grid-template-columns:minmax(0,1fr) auto;min-height:48px"><span>${esc(dShort(x.date))} <span class="mute">${esc(T(x.context))}</span></span><b class="k tn">${nf(total(x), 1)}</b></button></li>`).join('')}</ul></div>` : ''}</section>
      ${sh.m ? `<section class="sec"><div class="row"><h2>${T('En partido')}</h2></div><div class="cols"><div><div class="net">${sh.z.map((z, i) => `<div data-t="${plu(z.g, 'gol', 'goles')}, ${plu(z.p, 'parada')}" data-s="${ZONES[i]}" style="${z.g ? `background:color-mix(in srgb,var(--hot) ${Math.min(46, 12 + z.g * 8)}%,var(--s1))` : ''}"><b>${z.g || z.p ? `${z.p}/${z.g + z.p}` : ''}</b></div>`).join('')}</div><div class="turf"></div><p class="small mute" style="margin-top:10px">${T('Paradas sobre tiros recibidos en cada zona, vista desde el campo. Cuanto más color, más goles.')}</p></div>
      <div class="figs"><div><span>${T('Paradas')}</span><b>${sh.g + sh.p ? nf(sh.p / (sh.g + sh.p) * 100) + '<small>%</small>' : '—'}</b></div><div><span>${T('Goles encajados')}</span><b>${sh.g}<small>${T('en {0}', plu(sh.m, 'partido'))}</small></b></div><div><span>${T('Porterías a cero')}</span><b>${sh.cs}</b></div></div></div></section>` : ''}
      ${rp.length ? `<section class="sec"><div class="row"><h2>${T('Informes de partido')}</h2><a class="link" href="#informes">${T('Todos los partidos')}</a></div><ul class="list">${rp.slice(0, 8).map(s => `<li><a class="li" href="#informe-${esc(s.id)}.${esc(id)}"><span class="day"><b>${+s.date.slice(8)}</b><small>${esc(fmt(s.date, { month: 'short' }))}</small></span><span><b>${esc(s.rival || ttl(s) || T('Partido'))}</b><small class="mute">${esc(repLine(s.players[id]))}</small></span><span class="k mute">${ic('right')}</span></a></li>`).join('')}</ul></section>` : ''}
      <section class="sec"><div class="row"><h2>${T('Últimas sesiones')}</h2></div>${hist.length ? `<ul class="list">${hist.slice(0, 8).map(s => { const p = s.players[id]; return `<li><a class="li" href="#sesion-${esc(s.id)}"><span class="day"><b>${+s.date.slice(8)}</b><small>${esc(fmt(s.date, { month: 'short' }))}</small></span><span><b>${esc(ttl(s) || TYPES[s.type])}</b><small class="mute">${esc([STATUS[p.st], p.st === 'p' && p.rpe != null ? p.min ? T('RPE {0}, {1} min', p.rpe, p.min) : `${T('RPE')} ${p.rpe}` : '', p.dive ? plu(p.dive, 'caída') : '', p.note].filter(Boolean).join(' · '))}</small></span><span class="tn"><b>${ua(p) != null ? nf(ua(p)) + (' ' + T('UA')) : ''}</b></span></a></li>`; }).join('')}</ul>` : `<p class="note">${T('Todavía no ha participado en ninguna sesión.')}</p>`}</section>`;
  }
  const missing = (m, h, l) => `<div class="sec"><h1>${T('No está aquí')}</h1><p class="mute">${m}</p><div><a class="b" href="${h}">${l}</a></div></div>`;
  // Figuras de las sesiones de ejemplo. Solo se cargan nombres con la forma N-T
  const FIG = /^[1-9]\d?-[1-9]$/, figure = (f, n) => FIG.test(f || '') ? `<img class="figu" src="sesiones/${f}.webp" width="960" height="456" loading="lazy" alt="${T('Figura de {0}', esc(n || T('la tarea')))}">` : '';
  // Lo que enseña un ejercicio: su dibujo de la pizarra o, si viene de una sesión de ejemplo, su figura
  const dibujo = (e, t, mudo) => e.dib && Pizarra.vista(e.dib, clubDe(t), T('Dibujo de {0}', e.n || T('la tarea')), mudo) || figure(e.fig, e.n);
  const drills = q => L('drills').filter(d => d.dib && (!q || fold(`${d.n} ${d.d || ''} ${(d.tags || []).map(x => x + ' ' + T(x)).join(' ')}`).includes(q))).sort((a, b) => (b.upd || 0) - (a.upd || 0));
  const drillCard = (d, x) => `<${x ? `button type="button" ${x}` : `a href="#ejercicio-${esc(d.id)}"`}>${dibujo(d, active(), 1)}<span><b>${esc(d.n)}</b><small class="mute">${esc((d.tags || []).slice(0, 2).map(x => T(x)).join(', ')) || T('Dibujo tuyo')}</small></span></${x ? 'button' : 'a'}>`;
  const drillSec = q => { const l = drills(q); return l.length ? `<section class="exs"><div class="row"><h2>${T('Tus ejercicios')}</h2>${btn('drill-new', ic('pen') + T('Dibujar otro'))}</div><div>${l.map(d => drillCard(d)).join('')}</div></section>` : q ? '' : `<section class="sec pzi"><div><h2>${T('Dibuja tus ejercicios')}</h2><p class="mute">${T('Coloca porteros, material y flechas sobre el campo, ponlos en movimiento y úsalos en tus sesiones.')}</p>${btn('drill-new', ic('pen') + T('Abrir la pizarra'), 'pri')}</div>${Pizarra.vista(Pizarra.modelos()[0].d, clubDe(active()), T('Dibujo de {0}', Pizarra.modelos()[0].n))}</section>`; };
  function vDrill(id) {
    const d = S.db.drills[id]; if (!d) return missing(T('Este ejercicio ya no está en tu cuaderno.'), '#sesiones', T('Ver sesiones')); const x = `data-id="${esc(id)}"`;
    return head(esc(d.n), (d.tags || []).map(t => esc(T(t))).join(', '), btn('drill-use', T('Usar en una sesión'), 'pri', x) + btn('drill-edit', T('Editar'), '', x))
      + `<section class="sec drill">${dibujo(d, active())}<div>${d.d ? `<p style="white-space:pre-wrap">${esc(d.d)}</p>` : `<p class="mute">${T('Sin consignas.')} <button type="button" class="link" data-a="drill-edit" ${x}>${T('Añadirlas')}</button></p>`}<div class="row">${btn('drill-draw', ic('pen') + T('Cambiar el dibujo'), '', x)}${visita() ? '' : btn('drill-png', ic('save') + (comparte() ? T('Compartir imagen') : T('Descargar imagen')), '', x)}${btn('drill-dup', T('Duplicar'), '', x)}</div></div></section><p><a class="link" href="#sesiones">${T('Todas las sesiones')}</a></p>`;
  }
  const comparte = () => { try { return matchMedia('(pointer:coarse)').matches && !!navigator.canShare?.({ files: [new File([new Blob(['x'])], 'a.png', { type: 'image/png' })] }); } catch { return false; } };
  const examples = q => { const l = SESSIONS.map((s, i) => [s, i + 1]).filter(([s]) => !q || fold(`${s.n} ${s.tags.map(x => x + ' ' + T(x)).join(' ')} ${s.ex.map(e => e.d).join(' ')}`).includes(q)); return l.length ? `<section class="exs"><h2>${T('Sesiones de ejemplo')}</h2><div>${l.map(([s, i]) => `<a href="#ejemplo-${i}">${figure(s.ex[0].fig, s.n)}<span><b>${esc(s.n)}</b><small class="mute">${plu(s.ex.length, 'tarea')}</small></span></a>`).join('')}</div></section>` : ''; };
  function vExample(i) {
    const s = SESSIONS[i - 1]; if (!s) return missing(T('Este ejemplo ya no está disponible.'), '#sesiones', T('Ver sesiones'));
    return head(esc(s.n), T('Sesión de ejemplo, {0}', plu(s.ex.length, 'tarea')), btn('use-ex', T('Usar esta sesión'), 'pri', `data-i="${+i}"`) + `<a class="b" href="#sesiones">${T('Todas las sesiones')}</a>`)
      + `<div class="tasks">${s.ex.map(e => `<section class="sec">${figure(e.fig, e.n)}<div><h2>${esc(e.n)}</h2><p>${esc(e.d)}</p><p class="mute">${T('Material: {0}', esc(e.mat))}</p></div></section>`).join('')}</div>`;
  }
  function vSessions() {
    const q = fold(S.q.trim()), all = sessions().filter(s => (!S.type || s.type === S.type) && fold(`${s.title || ''} ${s.rival || ''} ${(s.tags || []).map(x => x + ' ' + T(x)).join(' ')} ${ttl(s)}`).includes(q)), g = {};
    all.slice(0, S.more || 40).forEach(s => (g[monday(s.date)] ??= []).push(s));
    return head(T('Sesiones'), T('{0} en tu cuaderno', all.length), `<input id="fq" type="search" placeholder="${T('Buscar título, rival o contenido')}" aria-label="${T('Buscar sesión')}" value="${esc(S.q)}" style="width:250px">` + btn('drill-new', ic('pen') + T('Pizarra')) + btn('new-session', ic('plus') + T('Nueva sesión'), 'pri'))
      + `<div><div class="seg" role="group" aria-label="${T('Tipo de sesión')}">${[['', T('Todas')], ['t', T('Campo#tipo')], ['m', T('Partidos')], ['g', T('Gimnasio')]].map(([v, l]) => `<button type="button" data-a="type" data-v="${v}" aria-pressed="${S.type === v}">${l}</button>`).join('')}</div></div>` + (!S.type || S.type === 't' ? drillSec(q) + examples(q) : '')
      + (all.length ? Object.entries(g).map(([m, ss]) => `<section class="sec"><div class="row"><h3>${T('Semana del {0}', esc(range(m, add(m, 6))))}</h3></div><ul class="list">${ss.map(sRow).join('')}</ul></section>`).join('') + (all.length > (S.more || 40) ? `<div>${btn('more', T('Ver más sesiones'))}</div>` : '') : `<p class="note">${S.q || S.type ? T('Ninguna sesión coincide con el filtro.') : T('Aún no hay sesiones. Crea la primera y anota la carga al terminar.')}</p>`);
  }
  const fileCard = (f, i, edit) => { const ok = /^[\w.\-]+$/.test(f.id || ''), u = !ok ? '#' : WEB ? WEB.url(f.id) : '/_blob/' + f.id, c = f.ct || ''; if (!u) return `<div class="file"><div><span>${ic('file')} ${esc(f.name)}</span>${edit ? btn('file-del', ic('x'), 'ico', `data-i="${i}" aria-label="${T('Quitar {0}', esc(f.name))}" style="border:0"`) : ''}</div><small class="mute">${T('Este archivo se quedó en otro dispositivo.')}</small></div>`; return `<div class="file">${c.startsWith('image/') ? `<a href="${u}"${WEB ? ' target="_blank" rel="noopener"' : ''}><img src="${u}" alt="${esc(f.name)}" loading="lazy"></a>` : c.startsWith('video/') ? `<video src="${u}" controls preload="metadata"></video>` : ''}<div><a href="${u}"${WEB ? ' target="_blank" rel="noopener"' : ''}>${ic('file')} ${esc(f.name)}</a>${edit ? btn('file-del', ic('x'), 'ico', `data-i="${i}" aria-label="${T('Quitar {0}', esc(f.name))}" style="border:0"`) : ''}</div></div>`; };
  function vSession(id) {
    const s = S.db.sessions[id]; if (!s) return missing(T('Esta sesión ya no está en tu cuaderno.'), '#sesiones', T('Ver sesiones'));
    const pl = (s.rpeT || 0) * (s.dur || 0), v = sLoad(s), ps = asiste(s);
    const m = s.type === 'm', top = head(esc(ttl(s) || TYPES[s.type]), esc([dLong(s.date), s.time, m ? '' : teamName(s.teamId), T(s.venue), s.md].filter(Boolean).join(' · ')), btn('edit-session', pending({ ...s }) ? T('Registrar carga') : T('Editar'), 'pri', `data-id="${esc(id)}"`) + btn('dup-session', T('Duplicar'), '', `data-id="${esc(id)}"`));
    const of = official(s); return top + (m ? `<div class="band">${score(of ? { ...s, gf: of.gf, gc: of.gc, venue: s.venue || of.venue } : s, 104)}${of ? `<p class="mute" style="text-align:center;max-width:none">${isOwn(S.db.teams[s.teamId]) ? T('Resultado guardado en tu liga') : T('Resultado publicado en {0}', esc(feder(S.db.teams[s.teamId].comp).host))}</p>` : ''}</div>` : '')
      + `<div class="cols${(s.ex || []).some(e => e.dib || e.fig) ? ' alta' : ''}"><section class="sec">${(s.tags || []).length ? `<div class="row" style="justify-content:flex-start">${s.tags.map(t => `<span class="tag">${esc(T(t))}</span>`).join('')}</div>` : ''}
      ${(s.ex || []).length ? `<div class="row"><h2>${T('Ejercicios')}</h2>${s.ex.some(e => +e.min) ? `<span class="mute">${s.ex.reduce((a, e) => a + (+e.min || 0), 0)} min</span>` : ''}</div><ul class="list">${s.ex.map(e => `<li><div class="li" style="display:grid;grid-template-columns:${s.ex.some(e => +e.min) ? '52px ' : ''}minmax(0,1fr) auto;gap:14px;padding:13px 0;align-items:baseline">${s.ex.some(e => +e.min) ? `<b class="num" style="font-size:22px">${+e.min ? esc(e.min) + '’' : '–'}</b>` : ''}<span><b style="font-weight:620">${esc(e.n)}</b>${e.d ? `<span class="mute">${esc(e.d)}</span>` : ''}</span><small class="mute" style="text-align:end">${esc([e.s && e.r ? `${e.s} × ${e.r}` : '', T(e.i && e.i + '#int')].filter(Boolean).join(' · '))}</small></div>${dibujo(e, S.db.teams[s.teamId] || active())}</li>`).join('')}</ul>` : m ? (s.notes || (s.files || []).length ? '' : `<div class="row"><h2>${T('Notas')}</h2></div><p class="note">${T('Sin notas ni archivos de este partido.')}</p>`) : `<p class="note">${T('Esta sesión no tiene ejercicios anotados.')}</p>`}
      ${s.notes ? `<h3>${T('Notas')}</h3><p style="white-space:pre-wrap">${esc(s.notes)}</p>` : ''}${(s.files || []).length ? `<h3>${T('Archivos')}</h3><div class="files">${s.files.map((f, i) => fileCard(f, i)).join('')}</div>` : ''}</section>
      <div class="figs"><div><span>${T('Carga media')}</span><b>${nf(v)}<small>${T('UA')}</small></b></div><div><span>${T('Carga prevista')}</span><b>${pl ? nf(pl) : '—'}<small>${T('UA')}</small></b></div><div><span>${T('Duración')}</span><b>${esc(s.dur || '—')}<small>min</small></b></div></div></div>
      ${m ? `<section class="sec"><div class="row"><h2>${T('Informe de partido')}</h2></div>${s.date > today() ? `<p class="note">${T('Podrás rellenarlo cuando se juegue el partido.')}</p>` : ps.some(([, p]) => p.st === 'p') ? `<ul class="list">${ps.filter(([, p]) => p.st === 'p').map(([k, p]) => { const ok = hasRep(p), x = `${pic({ id: k, ...S.db.keepers[k] }, 'av')}<span><b>${esc(S.db.keepers[k].name)}</b><small class="mute">${ok ? esc(repLine(p)) : T('Sin hacer')}</small></span><span class="k go">${ok ? T('Ver') : T('Hacer informe')}${ic('right')}</span>`; return `<li>${ok ? `<a class="li" href="#informe-${esc(id)}.${esc(k)}">${x}</a>` : `<button type="button" class="li" data-a="inf" data-id="${esc(id)}" data-k="${esc(k)}">${x}</button>`}</li>`; }).join('')}</ul>` : `<div class="row"><p class="mute">${T('Ningún portero figura como presente en este partido.')}</p>${btn('inf', T('Hacer informe'), '', `data-id="${esc(id)}"`)}</div>`}</section>` : ''}
      <section class="sec"><div class="row"><h2>${T('Porteros')}</h2></div><ul class="list">${ps.map(([k, p]) => { const g = (p.shots || []).filter(x => x.r === 'g').length, a = (p.shots || []).length - g; return `<li><a class="li" href="#portero-${esc(k)}">${pic({ id: k, ...S.db.keepers[k] }, 'av')}<span><b>${esc(S.db.keepers[k].name)}</b><small class="mute">${esc([STATUS[p.st], p.st === 'p' && p.rpe != null ? T('RPE {0} ({1})', p.rpe, (RPE[p.rpe] || '').toLowerCase()) : '', p.st === 'p' && p.min ? p.min + ' min' : '', p.dive ? plu(p.dive, 'caída') : '', p.jump ? plu(p.jump, 'salto') : '', p.kick ? plu(p.kick, 'golpeo') : '', (p.shots || []).length ? `${plu(a, 'parada')}, ${plu(g, 'gol', 'goles')}` : '', p.note].filter(Boolean).join(' · '))}</small></span><span class="tn"><b>${ua(p) != null ? nf(ua(p)) + (' ' + T('UA')) : ''}</b></span></a></li>`; }).join('') || `<li><p class="mute" style="padding:14px 6px">${T('Sin porteros asignados.')}</p></li>`}</ul></section>`;
  }
  // ───────── Informe de partido. Vive en la sesión del partido (players[portero].rep) y comparte con ella los minutos y los goles
  const goalsOf = p => (p?.shots || []).map((x, i) => ({ ...x, i })).filter(x => x.r === 'g'), DET = ['min', 'x', 'y', 'ev', 'why'];
  const hasRep = p => p?.st === 'p' && !!(p.rep || goalsOf(p).some(x => DET.some(c => x[c] != null)));
  const repOf = s => Object.keys(s?.players || {}).find(k => S.db.keepers[k] && hasRep(s.players[k]));
  // Quita lo que se ha dejado en blanco. Si no queda nada, no hay informe
  function tidy(p) {
    const txt = v => typeof v === 'string' ? v.trim() : v, empty = v => v == null || v === '';
    for (const x of p.shots || []) for (const c of DET) { x[c] = txt(x[c]); if (empty(x[c])) delete x[c]; }
    const r = p.rep; if (!r) return p;
    for (const c in r.a) { const a = r.a[c]; a.n = txt(a.n) || ''; if (!a.b && !a.m && !a.n) delete r.a[c]; }
    for (const c in r.r) if (!r.r[c]) delete r.r[c];
    for (const c of ['imp', 'keep', 'fix', 'msg']) { r[c] = txt(r[c]); if (empty(r[c])) delete r[c]; }
    r.mom = (r.mom || []).filter(m => ['min', 'q', 'd', 's'].some(c => !empty(m[c] = txt(m[c]) ?? '')));
    if (!Object.keys(r.a || {}).length && !Object.keys(r.r || {}).length && !r.mom.length && !['imp', 'keep', 'fix', 'msg'].some(c => r[c])) delete p.rep;
    return p;
  }
  const full = p => !!p && hasRep(tidy(copy(p)));
  // Minutos que quedan por repartir: lo que se guarda si el campo se deja vacío
  const minLeft = (d, k) => Math.max(0, (+d.dur || 0) - asiste(d).reduce((a, [x, p]) => a + (x !== k && p.st === 'p' ? +p.min || 0 : 0), 0));
  const acts = p => Object.values(p.rep?.a || {}).reduce((a, x) => [a[0] + (x.b || 0), a[1] + (x.m || 0)], [0, 0]), level = p => avg(Object.values(p.rep?.r || {}).filter(Boolean));
  const repLine = p => { const [b, m] = acts(p), l = level(p), g = goalsOf(p).length; return [p.min ? `${p.min} min` : '', b + m ? T('{0} de {1} bien', b, plu(b + m, 'acción', 'acciones')) : '', l != null ? T('{0} sobre 4', nf(l, 1)) : '', plu(g, 'gol encajado', 'goles encajados')].filter(Boolean).join(' · '); };
  // Dibujos: palotes de cinco en cinco, X y media pista con el punto de remate
  const palos = n => { const k = Math.min(n, 15), w = Math.floor(k / 5) * 32 + (k % 5 ? k % 5 * 6 + 3 : 0); return k ? `<svg class="palos" viewBox="0 0 ${w} 22" width="${w}" height="22" aria-hidden="true"><path d="${[...Array(k)].map((_, i) => { const x = Math.floor(i / 5) * 32, q = i % 5; return q < 4 ? `M${x + 5 + q * 6} 3v16` : `M${x + 1} 15L${x + 27} 7`; }).join('')}"/></svg>` : ''; };
  const EQUIS = '<svg class="equis" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>';
  const pitch = x => `<svg viewBox="0 0 300 190" aria-hidden="true"><path d="M0 18H300M33 18v95H267V18M97 18v32H203V18M107 113a53 53 0 0 0 86 0"/><path class="p" d="M150 82h.01"/><path class="g" d="M128 18V5H172V18"/>${x.x != null ? `<path class="x" d="M${x.x * 3 - 7} ${x.y * 1.9 - 7}l14 14m0-14l-14 14"/>` : ''}</svg>`;
  const spot = ({ x, y }) => { if (x == null) return ''; const a = x * 3, b = y * 1.9; return (b <= 50 && a >= 97 && a <= 203 ? T('Área pequeña') : b <= 113 && a >= 33 && a <= 267 ? T('Dentro del área') : T('Fuera del área')) + ', ' + T(a < 112 ? 'por la izquierda' : a > 188 ? 'por la derecha' : 'centrado'); };
  function sheet(s, kid, ed) {
    const p = s.players[kid], r = p.rep || {}, at = `players.${kid}.rep`, gl = goalsOf(p), t = S.db.teams[s.teamId], inp = (f, l, ph = '', x = '') => `<input id="f-${f.replace(/\./g, '-')}" data-f="${f}" aria-label="${esc(l)}" placeholder="${esc(ph)}" value="${esc(get(s, f) ?? '')}" ${x}>`, txt = (f, l, ph = '', n = 3) => `<textarea id="f-${f.replace(/\./g, '-')}" data-f="${f}" rows="${n}" maxlength="600" aria-label="${esc(l)}" placeholder="${esc(ph)}">${esc(get(s, f) ?? '')}</textarea>`;
    const cell = (c, n, v, l) => { const k = r.a?.[c]?.[v] || 0; return ed ? `<div class="pal"><button type="button" data-a="palo" data-v="${v}" data-i="${c}" aria-label="${T('{0}, {1}: {2}. Sumar uno', n, l.toLowerCase(), k)}"><small>${l}</small>${palos(k)}<b>${k || '+'}</b></button><button type="button" class="less" data-a="palo" data-v="-${v}" data-i="${c}" aria-label="${T('{0}, {1}: quitar uno', n, l.toLowerCase())}" ${k ? '' : 'disabled'}>−</button></div>` : `<div class="pal"><small>${l}</small>${palos(k)}<b>${k || '–'}</b></div>`; };
    const block = (h, f, ph, no) => ed || get(s, f) ? `<section class="sec"><h2>${h}</h2>${no ? `<p class="mute small">${no}</p>` : ''}${ed ? txt(f, h, ph) : `<p class="pre">${esc(get(s, f))}</p>`}</section>` : '';
    const mom = (r.mom || []), gc = s.gc != null ? +s.gc : null, [b, m] = acts(p), lv = level(p), row = a => { const l = a.filter(Boolean); return l.length ? `<div class="tri" style="--n:${l.length}">${l.join('')}</div>` : ''; };
    const goal = (x, n) => {
      const f = `players.${kid}.shots.${x.i}`;
      return `<div class="gl"><div class="row"><h3>${T('Gol {0}', n + 1)}${!ed && x.min != null ? `<span class="mute">${T('Minuto {0}', esc(x.min))}</span>` : ''}</h3>${ed ? btn('gol-del', ic('x'), 'ico', `data-i="${x.i}" aria-label="${T('Quitar gol {0}', n + 1)}"`) : ''}</div>${ed ? F(`${f}.min`, T('Minuto'), 'number', 'min="0" max="130"') : ''}
        <div><h4>${T('Por dónde entra')}<span>${esc(ZONES[x.z] || (ed ? '' : T('Sin marcar')))}</span></h4><div class="net">${ZONES.map((z, i) => ed ? `<button type="button" data-a="gol-z" data-i="${x.i}" data-v="${i}" aria-pressed="${x.z === i}" aria-label="${z}">${x.z === i ? EQUIS : ''}</button>` : `<div${x.z === i ? ' class="on"' : ''}>${x.z === i ? EQUIS : ''}</div>`).join('')}</div><div class="turf"></div></div>
        <div><h4>${T('Desde dónde')}<span>${spot(x) || (ed ? '' : T('Sin marcar'))}</span></h4>${ed ? `<button type="button" class="cancha" data-a="desde" data-i="${x.i}" aria-label="${T('Punto de remate del gol {0}. {1}. Toca el campo o usa las flechas del teclado', n + 1, spot(x) || T('Sin marcar'))}">${pitch(x)}</button>` : `<div class="cancha">${pitch(x)}</div>`}</div>
        ${ed ? `<div><h4>${T('¿Se podía evitar?')}</h4><div class="seg" role="group" aria-label="${T('¿Se podía evitar el gol {0}?', n + 1)}">${Object.entries(AVOID).map(([v, l]) => `<button type="button" data-a="gol-ev" data-i="${x.i}" data-v="${v}" aria-pressed="${x.ev === v}">${l}</button>`).join('')}</div></div><label>${T('Causa principal')}${txt(`${f}.why`, T('Causa principal'), '', 2)}</label>` : `<dl><div><dt>${T('¿Se podía evitar?')}</dt><dd>${AVOID[x.ev] || '–'}</dd></div><div><dt>${T('Causa principal')}</dt><dd>${esc(x.why || '–')}</dd></div></dl>`}</div>`;
    };
    return (ed ? '' : `<div class="band">${score(s, 76)}<div class="kpis"><div>${T('Minutos')}<b>${esc(p.min || '–')}</b></div><div>${T('Acciones con balón')}<b>${b + m ? b : '–'}<small>${b + m ? T('de {0} bien', b + m) : ''}</small></b></div><div>${T('Valoración media')}<b>${nf(lv, 1).replace('—', '–')}<small>${lv != null ? T('sobre 4') : ''}</small></b></div><div>${T('Goles recibidos')}<b>${gl.length}</b></div></div></div>`)
      + `<section class="sec rp"><div class="row"><h2>${T('Con balón')}</h2>${ed ? `<span class="mute small">${T('Marca un palote por acción')}</span>` : ''}</div><div class="acc"><div class="ah"><span>${T('Acción')}</span><span>${T('Bien')}</span><span>${T('Mejorable')}</span><span>${T('Nota')}</span></div>${ACTIONS.map(([c, n]) => `<div><b>${n}</b>${cell(c, n, 'b', T('Bien'))}${cell(c, n, 'm', T('Mejorable'))}${ed ? inp(`${at}.a.${c}.n`, T('Nota sobre {0}', n.toLowerCase()), T('Nota'), 'maxlength="200"') : `<span class="nt">${esc(r.a?.[c]?.n || '')}</span>`}</div>`).join('')}</div></section>
      <div class="tri rp" style="--n:3">${MARKS.map(g => `<section class="sec"><h2>${g.n}</h2><div class="mk">${g.items.map(([c, n]) => { const v = r.r?.[c]; return `<div><span>${n}</span><div class="nv" ${ed ? `role="group" aria-label="${n}"` : `role="img" aria-label="${v ? T('{0} de 4, {1}', v, LEVELS[v - 1].toLowerCase()) : T('Sin valorar')}"`}>${LEVELS.map((l, i) => ed ? `<button type="button" data-a="nivel" data-i="${c}" data-v="${i + 1}" aria-pressed="${v === i + 1}" aria-label="${i + 1}, ${l.toLowerCase()}">${i + 1}</button>` : `<i${v === i + 1 ? ' class="on"' : ''}>${i + 1}</i>`).join('')}</div></div>`; }).join('')}</div></section>`).join('')}</div>
      <div class="key lv">${LEVELS.map((l, i) => `<span><b>${i + 1}</b>${l}</span>`).join('')}</div>
      <div class="rp">${row([block(T('Condiciones del partido'), 'cond', T('Campo, clima, rival, contexto')), block(T('Primera impresión'), `${at}.imp`, T('En una frase, antes de ver el vídeo'))])}</div>
      <section class="sec rp"><div class="row"><h2>${T('Momentos clave')}</h2><span class="mute small">${T('Las acciones que han marcado el partido')}</span></div>${ed ? `<div class="mos">${mom.map((x, i) => `<div class="mo"><label>${T('Min.')}${inp(`${at}.mom.${i}.min`, T('Minuto del momento {0}', i + 1), '', 'type="number" data-n inputmode="numeric" min="0" max="130"')}</label><label>${T('Qué pasó')}${txt(`${at}.mom.${i}.q`, T('Qué pasó en el momento {0}', i + 1), '', 1)}</label><label>${T('Qué decidió')}${txt(`${at}.mom.${i}.d`, T('Qué decidió en el momento {0}', i + 1), '', 1)}</label><div class="seg" role="group" aria-label="${T('Valoración del momento {0}', i + 1)}">${Object.entries(SIGN).map(([v, l]) => `<button type="button" data-a="mom-s" data-i="${i}" data-v="${v}" aria-pressed="${x.s === v}" aria-label="${l}">${v === '-' ? '−' : v}</button>`).join('')}</div>${btn('mom-del', ic('x'), 'ico', `data-i="${i}" aria-label="${T('Quitar momento {0}', i + 1)}"`)}</div>`).join('')}</div><div>${btn('mom-add', ic('plus') + T('Añadir momento'))}</div>`
        : mom.length ? `<ol class="mv">${mom.slice().sort((a, b) => (a.min === '' ? 999 : a.min) - (b.min === '' ? 999 : b.min)).map(x => `<li><b class="num">${x.min !== '' && x.min != null ? esc(x.min) + '’' : '–'}</b><div><b>${esc(x.q || T('Sin describir'))}</b>${x.d ? `<span class="mute">${esc(x.d)}</span>` : ''}</div>${SIGN[x.s] ? `<span class="tag${x.s === '-' ? ' warn' : ''}">${SIGN[x.s]}</span>` : ''}</li>`).join('')}</ol>` : `<p class="mute">${T('Sin momentos anotados.')}</p>`}</section>
      <section class="sec rp"><div class="row"><h2>${T('Goles recibidos')}</h2>${ed && gc != null ? `<span class="mute small">${T('{0} de {1} en contra', gl.length, gc)}</span>` : ''}</div>${ed ? `<p class="mute small">${T('Marca la zona de la portería, vista desde el campo, y el punto de remate.')}</p>` : ''}${gl.length ? `<div class="gls">${gl.map(goal).join('')}</div>` : ed ? '' : `<p class="mute">${T('No ha encajado goles.')}</p>`}${ed ? `<div>${btn('gol-add', ic('plus') + T('Añadir gol'))}</div>` : ''}</section>
      <div class="rp">${row([block(T('Para repetir'), `${at}.keep`), block(T('Para mejorar'), `${at}.fix`), block(T('Mensaje para tu guardameta'), `${at}.msg`, T('Una fortaleza y un aspecto a mejorar'))])}</div>`;
  }
  const line = s => { const t = S.db.teams[s.teamId]; return esc([[t?.comp?.name, t?.group?.name].filter(Boolean).join(', '), ttl(s), dLong(s.date)].filter(Boolean).join(' · ')); };
  function vReport(q) {
    const [sid, kid] = q.split('.'), d = S.db.sessions[sid], k = S.db.keepers[kid]; if (!k || !hasRep(d?.players?.[kid])) return missing(T('Este informe ya no está en tu cuaderno.'), '#informes', T('Ver los partidos'));
    const of = official(d), s = of ? { ...d, gf: of.gf, gc: of.gc, venue: d.venue || of.venue } : d, more = Object.keys(d.players).filter(x => S.db.keepers[x] && d.players[x].st === 'p');
    return `<div class="head"><div class="who">${pic({ id: kid, ...k }, 'av')}<div><h1>${T('Informe de partido')}</h1><p><b>${esc(k.name)}</b>${line(s)}</p></div></div><div class="row">${btn('inf', T('Editar informe'), 'pri', `data-id="${esc(sid)}" data-k="${esc(kid)}"`)}<a class="b" href="#sesion-${esc(sid)}">${T('Abrir sesión')}</a></div></div>`
      + (more.length > 1 ? `<div class="chips" role="group" aria-label="${T('Porteros de este partido')}">${more.map(x => { const n = esc(S.db.keepers[x].name); return x === kid ? `<span class="chip" aria-current="true">${n}</span>` : hasRep(d.players[x]) ? `<a class="chip" href="#informe-${esc(sid)}.${esc(x)}">${n}</a>` : `<button type="button" class="chip" data-a="inf" data-id="${esc(sid)}" data-k="${esc(x)}">+ ${n}</button>`; }).join('')}</div>` : '') + sheet(s, kid);
  }
  function vReports() {
    const t = active(), ts = t ? [t] : teams(), l = ts.flatMap(games).filter(g => g.date <= today()).sort((a, b) => when(b.o, a.o)), wait = ts.map(calState).find(k => k === 'load' || k === 'err');
    const done = l.filter(g => repOf(g.ses)).length;
    return head(T('Informes de partido'), l.length ? T('{0} de {1} con informe', done, plu(l.length, 'partido')) : T('La valoración de tus porteros y porteras en cada partido')) + (l.length ? `<section class="sec"><ul class="list ir">${l.map(g => {
      const o = g.o, r = Object.entries(g.ses?.players || {}).filter(([k, p]) => S.db.keepers[k] && hasRep(p)), res = g.done ? (o.venue === 'Visitante' ? [o.gc, o.gf] : [o.gf, o.gc]).join(' : ') : T('Sin resultado'), out = !g.done ? '' : +o.gf > +o.gc ? 'G' : +o.gf < +o.gc ? 'P' : 'E';
      return `<li><span class="day"><b>${+g.date.slice(8)}</b><small>${esc(fmt(g.date, { month: 'short' }))}</small></span><div><span class="eq">${crest(rivalIx(o), 30)}<span><b>${esc(o.rival || T('Rival sin indicar'))}</b><small class="mute">${esc([t ? '' : g.t.name, ttl(o), T(o.venue)].filter(Boolean).join(' · '))}</small></span></span></div><span class="rs"><span class="rr">${out ? `<span class="run" role="img" aria-label="${{ G: T('Ganado'), E: T('Empatado'), P: T('Perdido') }[out]}"><i class="${out}">${T(out)}</i></span>` : ''}<b class="num ${g.done ? '' : 'no'}">${esc(res)}</b></span>${r.length ? '' : infLink(g.t, g.m, g.ses)}</span>${r.length ? `<div class="rks">${r.map(([k, p]) => `<a class="rk" href="#informe-${esc(g.ses.id)}.${esc(k)}">${pic({ id: k, ...S.db.keepers[k] }, 'av')}<span><b>${esc(S.db.keepers[k].name)}</b><small class="mute">${esc(repLine(p))}</small></span>${ic('right')}</a>`).join('')}</div>` : ''}</li>`;
    }).join('')}</ul></section>` : wait ? calNote(wait) : `<p class="note">${ts.length ? T('Todavía no se ha jugado ningún partido. Los de la liga aparecen aquí solos; los amistosos, cuando los apuntes como sesión de tipo Partido.') : `${T('Crea tu equipo y aquí aparecerán sus partidos.')} <button type="button" class="link" data-a="new-team">${T('Crear equipo')}</button>`}</p>`);
  }

  function vLoads() {
    const end = S.asof || today(), ks = keepers().map(k => ({ k, m: metrics(k.id, end), w: weeks(k.id, end, 8) })).sort((a, b) => (b.m.ratio || 0) - (a.m.ratio || 0));
    return head(T('Cargas'), T('RPE de la sesión por minutos. Los últimos 7 días frente a la media semanal de los últimos 28.'), `<label style="display:flex;align-items:center;gap:9px">${T('Hasta')} <input type="date" id="fasof" value="${end}" style="width:165px"></label>` + (S.dl ? btn('csv', T('Descargar CSV')) : ''))
      + (ks.length ? `<div class="loads"><div class="lh"><span>${T('Portero')}</span><span>${T('8 semanas')}</span><span class="c">${T('7 días (UA)')}</span><span class="c">${T('Media 4 sem.')}</span><span class="c">${T('Relación')}</span><span class="c">${T('Monotonía')}</span><span>${T('Situación')}</span></div>${ks.map(({ k, m, w }) => { const mx = Math.max(1, ...w.map(x => x.v)); return `<a href="#portero-${esc(k.id)}"><span class="who">${pic(k, 'av')}<span><b>${esc(k.name)}</b>${active() ? '' : `<small class="mute">${esc(teamName(k.teamId))}</small>`}</span></span><span class="mini">${w.map(x => `<i style="height:${x.v / mx * 100}%" data-t="${T('{0} UA', nf(x.v))}" data-s="${T('Semana hasta el {0}', esc(dShort(x.end)))}"></i>`).join('')}</span>${[[T('7 días'), nf(m.acute)], [T('Media 4 sem.'), nf(m.chronic)], [T('Relación'), nf(m.ratio, 2)], [T('Monotonía'), nf(m.mono, 1)]].map(([l, v]) => `<span class="c"><span>${l}</span><b>${v}</b></span>`).join('')}<span class="st">${bandTag(m.band)}</span></a>`; }).join('')}</div>
      <section class="sec"><h2>${T('Cómo leer la relación')}</h2><div class="bands"><div><b>${T('Menos de {0}', nf(.8, 2))}</b>${BAND.lo}</div><div class="ok"><b>${T('{0} a {1}', nf(.8, 2), nf(1.3, 2))}</b>${BAND.ok}</div><div class="hi"><b>${T('{0} a {1}', nf(1.3, 2), nf(1.5, 2))}</b>${BAND.hi}</div><div class="vh"><b>${T('Más de {0}', nf(1.5, 2))}</b>${BAND.vh}</div></div><p class="mute">${T('Umbrales orientativos de Gabbett (2016), con evidencia discutida y estudiados en adultos: úsalos como aviso, no como diagnóstico. La relación aparece a partir de 21 días de registros. Una monotonía por encima de 2 indica días demasiado parecidos entre sí (Foster, 1998). Pregunta el RPE unos 30 minutos después de terminar.')}</p></section>` : `<p class="note">${T('Añade porteros y registra una sesión para ver aquí sus cargas.')}</p>`);
  }
  function vEvals() {
    const ks = keepers(), heat = v => v == null ? '' : `background:color-mix(in srgb,var(--ramp) ${Math.round(Math.max(0, v - 1) / 9 * 100)}%,var(--s2));color:#fff`;
    return head(T('Evaluación'), T('Nota media de cada bloque en la última evaluación, del 1 al 10.'), btn('new-eval', ic('plus') + T('Nueva evaluación'), 'pri', ks.length ? '' : 'disabled'))
      + (ks.length ? `<div class="sec"><table class="heat"><thead><tr><th>${T('Portero')}</th>${BLOCKS.map(b => `<th>${b.s}</th>`).join('')}<th>${T('Media#nota')}</th><th class="opt">${T('Fecha')}</th><th class="opt"></th></tr></thead><tbody>${ks.map(k => { const e = evalsOf(k.id)[0]; return `<tr><th><a href="#portero-${esc(k.id)}">${pic(k, 'av')}${esc(k.name)}</a></th>${BLOCKS.map(b => { const v = blockAvg(e, b); return `<td style="${heat(v)}">${nf(v, 1)}</td>`; }).join('')}<td style="background:none;font-size:18px">${nf(total(e), 1)}</td><td class="opt" style="background:none;font-weight:400;font-size:15px">${e ? esc(dShort(e.date)) : T('Pendiente')}</td><td class="opt" style="background:none">${btn('new-eval', T('Evaluar'), '', `data-id="${esc(k.id)}"`)}</td></tr>`; }).join('')}</tbody></table></div>
      <section class="sec"><div class="row"><h2>${T('Historial')}</h2></div><ul class="list">${L('evals').filter(e => ks.some(k => k.id === e.keeperId)).sort(byDate).slice(0, 20).map(e => `<li><button type="button" class="li" data-a="edit-eval" data-id="${esc(e.id)}"><span class="day"><b>${+e.date.slice(8)}</b><small>${esc(fmt(e.date, { month: 'short' }))}</small></span><span><b>${esc(S.db.keepers[e.keeperId]?.name)}</b><small class="mute">${esc([T(e.context), e.goal ? (T('Objetivo:') + ' ') + e.goal : ''].filter(Boolean).join(' · '))}</small></span><b class="k tn">${nf(total(e), 1)}</b></button></li>`).join('') || `<li><p class="mute" style="padding:14px 6px">${T('Todavía no hay evaluaciones.')}</p></li>`}</ul></section>` : `<p class="note">${T('Añade primero a tus porteros para poder evaluarlos.')}</p>`);
  }
  const catGroup = t => { if (isOwn(t)) return ownGroup(t); return compOf(t.comp?.id)?.groups.find(g => g.id === t.group?.id); };
  const TY = { 'Fútbol 11': 1, 'Fútbol 7': 2, 'Fútbol sala': 3, 'Fútbol 5': 4 }, fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[.'"]/g, '').replace(/\s+/g, ' ');
  const inGroup = g => (g?.table || g?.teams || []).map(r => r[0]);
  const link = t => { if (isOwn(t)) return Liga.url(t.own?.url); const g = catGroup(t), f = feder(t.comp); return f.web + (f.k === 'mad' && g && CATS.mad.live ? '?' + new URLSearchParams({ temporada: CATS.mad.sid, tipojuego: TY[t.comp.type] || 1, competicion: t.comp.id, grupo: g.id }) : ''); };
  // Búsqueda por club o equipo en todos los grupos
  const teamIxs = {};
  function findTeams(q, k) {
    const teamIx = teamIxs[k] ||= catK(k).comps.flatMap(c => c.groups.flatMap(g => (g.table || g.teams).map(([n, x]) => ({ c, g, n, x, k: fold(n) + ' ' + fold(c.name + ' ' + c.cat + ' ' + c.type) }))));
    const w = fold(q).split(' ').filter(Boolean), l = []; teamIx.forEach((x, i) => { if (w.every(p => x.k.includes(p))) l.push({ ...x, i }); }); return l;
  }
  function standing(t) {
    const g = catGroup(t); if (!g?.table) return null; const f = isOwn(t) ? null : feder(t.comp), i = g.table.findIndex(r => r[0] === t.rffm), me = g.table[i];
    if (!me || !me[2]) return { g, i, f };
    const pace = r => r[2] ? r[7] / r[2] : Infinity; return { g, i, f, me, gc: pace(me), rank: g.table.filter(r => pace(r) < pace(me) - 1e-9).length + 1 };
  }
  const standPanel = st => `<section class="sec"><div class="row"><h2>${T('Clasificación')}</h2><span class="mute">${st.g.own ? st.g.own.own?.table?.length ? T('Escrita por ti') : T('Calculada con los resultados que has añadido') : st.g.day ? T('Jornada {0}, datos de {1} del {2}', esc(st.g.day), esc(st.f?.host || ''), esc(dataDay(st.f))) : T('Datos de {0} del {1}', esc(st.f?.host || ''), esc(dataDay(st.f)))}</span></div>${table(st)}${st.g.zones ? `<div class="key">${[...new Set(st.g.zones)].filter(Boolean).map(z => `<span><i style="width:4px;height:18px;background:var(--${{ d: 'hot', zn: 'mute' }[zone(z)] || 'lnk'})"></i>${esc(T(z))}</span>`).join('')}</div>` : ''}</section>`;
  function vTeams() {
    const ts = teams(), t = active(), dot = a => a.filter(Boolean).map((x, i, l) => `<span class="nw">${esc(x)}${i < l.length - 1 ? '&nbsp;·' : ''}</span>`).join(' ');
    if (!t) return head(T('Mi equipo'), '', btn('new-team', ic('plus') + T('Añadir equipo'), 'pri'))
      + (ts.length ? `<div class="tcs">${ts.map(x => { const q = standing(x); return `<button type="button" data-a="team" data-v="${esc(x.id)}">${teamCrest(x, 48)}<span><b>${esc(x.name)}</b><small>${esc([x.comp?.name, x.group?.name].filter(Boolean).join(', ') || T('Sin liga'))}</small></span><span class="num">${q?.me ? Idioma.ord(q.i + 1) : ''}</span></button>`; }).join('')}</div>` : `<p class="note">${T('Crea tu primer equipo y asígnale su categoría, división y grupo.')}</p>`);
    const st = standing(t), me = st?.me, gk = calState(t), own = isOwn(t), url = t.comp?.name ? link(t) : '', gs = games(t), d = today(), next = gs.find(g => g.date >= d && !g.done), last = gs.filter(g => g.done || g.date < d && (g.ses || diff(d, g.date) < 11)).at(-1);
    const box = (h, g, no) => `<section class="sec next"><div class="row"><h2>${h}</h2>${g ? `<span class="mute">${esc(ttl(g.o))}</span>` : ''}</div>${g ? `<div>${score(g.o, 76)}<p class="mute">${esc([dLong(g.date), g.o.time ? g.done ? g.o.time : '' : T('hora por confirmar'), g.field || T(g.o.venue), g.date < d && !g.done ? own ? T('sin resultado') : T('sin resultado publicado') : ''].filter(Boolean).join(' · '))}</p></div><div class="row">${g.date <= d ? infLink(t, g.m, g.ses, 'b pri', T('informe de partido')) : ''}${fxLink(t, g.m, g.ses, g.date <= d ? 'b' : 'b pri')}</div>` : `<p class="note">${no}</p>`}</section>`;
    return `<div class="band id"><div class="club">${teamCrest(t, 128)}<div><h1>${esc(t.name)}</h1><p class="mute" style="margin-top:7px">${esc(t.rffm || t.club || '')}</p><p>${dot([t.comp?.name, t.group?.name, T(t.comp?.type), t.season]) || T('Sin competición asignada')}</p></div><div class="row">${btn('edit-team', T('Editar equipo'), 'pri', `data-id="${esc(t.id)}"`)}${own ? btn('league', T('Partidos y clasificación'), '', `data-id="${esc(t.id)}"`) : ''}${url ? `<a class="b" href="${esc(url)}" target="_blank" rel="noopener">${own ? T('Abrir enlace') : T('Abrir en {0}', esc(feder(t.comp).host))}</a>` : ''}${btn('new-team', ic('plus') + T('Añadir equipo'))}</div></div>
        ${me ? `<div class="kpis"><div>${T('Posición')}<b>${Idioma.ord(st.i + 1)}<small>${T('de {0}', st.g.table.length)}</small></b></div><div>${T('Puntos')}<b>${esc(me[8])}<small>${T('en {0}', plu(me[2], 'partido'))}</small></b></div><div>${T('Goles encajados por partido')}<b>${nf(st.gc, 2)}<small>${st.rank === 1 ? T('1.º menos goleado') : T('{0} menos goleado', Idioma.ord(st.rank))}</small></b></div><div>${T('Últimos partidos')}<b>${run(String(me[9] || '').replace(/[^GEP]/g, ''))}</b></div></div>` : ''}</div>`
      + (own && !t.own?.games?.length && !t.own?.table?.length ? ownEmpty(t) : '') + (!gs.length && (gk === 'load' || gk === 'err') ? calNote(gk) : own && !gs.length ? '' : `<div class="cols two">${box(T('Último partido'), last, T('Todavía no hay ningún partido jugado.'))}${box(T('Próximo partido'), next, T('No hay ningún partido por jugar.'))}</div>`);
  }
  const ownEmpty = t => `<section class="sec"><h2>${T('Añade los partidos de tu liga')}</h2><p class="mute">${T('Escríbelos uno a uno, pega la tabla de tu federación o lee un enlace. Con ellos la app te enseña el próximo partido, los resultados y la clasificación, y puedes hacer el informe de cada partido.')}</p><div>${btn('league', ic('plus') + T('Añadir partidos y resultados'), 'pri', `data-id="${esc(t.id)}"`)}</div></section>`;
  function vSettings() {
    return head(T('Ajustes'), T('Tu nombre, el idioma y tus datos')) + `<section class="sec"><h2>${T('Tu nombre')}</h2><div class="yo"><label><span class="sr">${T('Tu nombre')}</span><input id="yo" type="text" maxlength="40" autocomplete="given-name" value="${esc(myName())}" placeholder="${esc(S.who || T('Cómo quieres que te salude la app'))}"></label><p class="mute small">${T('Es el nombre del saludo de la portada. {0}', S.who ? T('Si lo dejas vacío, se usa el de tu cuenta de Claude.') : Nube.on ? T('Va con tu cuaderno a tus otros dispositivos.') : WEB ? T('Se guarda solo en este navegador, así que cada entrenador escribe el suyo.') : '')}</p></div></section>
      <section class="sec"><h2>${T('Idioma')}</h2><div><div class="seg" role="group" id="idioma" tabindex="-1" aria-label="${T('Idioma')}">${Object.entries(Idioma.list).map(([v, [l]]) => `<button type="button" data-a="lang" data-v="${v}" lang="${v}" aria-pressed="${v === Idioma.id}">${l}</button>`).join('')}</div></div><p class="mute small">${T('Cambia toda la app. Lo que has escrito tú y los nombres oficiales de equipos y competiciones se quedan como están.')}</p></section>
      ${Pago.on ? `<section class="sec"><h2>${T('Tu versión')}</h2><p class="mute">${Pago.acc ? T('Tienes la versión completa.') : T('Todavía no tienes la versión completa. Cuesta {0}, en un solo pago.', price())}</p><div class="row"><a class="b${Pago.acc ? '' : ' pri'}" href="#completa">${Pago.acc ? T('Ver mi compra') : T('Ver la versión completa')}</a></div></section>` : ''}
      ${visita() ? '' : `${nubeSec()}${deviceSec()}<section class="sec"><h2>${T('Tus datos')}</h2><p class="mute">${WEB ? `${Nube.on ? T('Tu cuaderno se guarda en este navegador y en tu copia automática. Además puedes descargarlo en un archivo, por si quieres tenerlo tú aparte. El archivo no incluye los adjuntos de las sesiones.') : T('Tu cuaderno se guarda solo en este navegador. Nadie más lo ve y no se envía a ningún sitio, pero se pierde si borras los datos del navegador. Descarga una copia a menudo: también sirve para pasarlo a otro dispositivo. La copia no incluye los archivos adjuntos a las sesiones.')}</p>${Nube.on ? '' : iosNote()}` : `${T('Cada entrenador ve solo su cuaderno: porteros, fotos, sesiones y evaluaciones son privados de tu cuenta. Los archivos que adjuntas a una sesión sí los pueden abrir quienes tengan permiso para editar esta página.')}</p>`}<div class="row">${S.dl ? btn('backup', T('Descargar copia de seguridad')) : btn('backup', T('Copiar copia de seguridad'))}${btn('restore', T('Restaurar una copia'))}${S.mode === 'cloud' ? btn('demo', T('Ver el ejemplo')) : ''}</div></section>`}`;
  }

  // ───────── Copia automática y uso en otros dispositivos (nube.js). Lo que cambia solo se repinta aquí, para no tocar el resto de la página
  const cuando = t => { const d = new Date(t), h = d.toLocaleTimeString(Idioma.loc, { hour: '2-digit', minute: '2-digit' }); return iso(d) === today() ? T('hoy a las {0}', h) : `${dShort(iso(d))}, ${h}`; };
  const nubeErr = () => ({ red: T('Sin conexión. Tus cambios se copiarán en cuanto vuelva.'), lleno: T('La copia está llena y lo último no ha entrado. Escribe al correo de las condiciones y lo vemos.'), grande: T('Hay un dato demasiado grande para la copia. El resto está copiado.'), stripe: T('No se ha podido comprobar tu compra ahora mismo. Se volverá a intentar solo.'), apagada: T('La copia se borró desde otro de tus dispositivos. Lo que hay en este sigue aquí.'), devuelto: T('Esta compra se devolvió y la copia se ha parado. Tu cuaderno sigue en este dispositivo.'), no: T('No encuentro tu compra y la copia se ha parado. Tu cuaderno sigue en este dispositivo.') })[Nube.error] || (Nube.error ? T('La copia no ha podido terminar. Se volverá a intentar sola.') : '');
  function nubeBody() {
    const e = nubeErr(), err = e ? `<p class="note${Nube.error === 'red' ? '' : ' bad'}" role="status">${e}</p>` : '';
    if (!Nube.codigo) return `<p class="mute">${T('Guarda tu cuaderno cifrado en la nube y lo recupera si pierdes el móvil. Para activarla hace falta tu código personal.')}</p><div class="row"><a class="b pri" href="#completa">${T('Escribir mi código')}</a></div>`;
    if (Nube.on) return `<p class="est"><span class="si">${ic(Nube.fase || Nube.error || Nube.pendiente ? 'swap' : 'check')}</span><span role="status">${Nube.fase === 'borra' ? T('Borrando la copia…') : Nube.fase === 'copia' ? T('Copiando…') : Nube.cuando ? T('{0} Última copia: {1}.', Nube.pendiente || Nube.error ? T('Hay cambios por copiar.') : T('Todo copiado.'), cuando(Nube.cuando)) : T('Aún sin copiar.')}</span></p>${err}
      <p class="mute">${T('Cada cambio se copia solo, cifrado en este dispositivo antes de salir. En tus otros dispositivos entra con el mismo correo y código y tendrás el mismo cuaderno. Los archivos adjuntos a las sesiones no van en la copia.')}</p>
      ${S.nubeQ ? `<div class="note"><p>${T('Se borra la copia de la nube y tus otros dispositivos dejan de recibir cambios. El cuaderno de este dispositivo se queda como está.')}</p><div class="row">${btn('nube-borra', T('Sí, borrar la copia'), 'pri')}${btn('nube-q', T('Cancelar'))}</div></div>` : `<div class="row">${btn('nube-ya', T('Copiar ahora'), '', Nube.fase ? 'disabled' : '')}${btn('nube-q', T('Borrar la copia'), '', Nube.fase ? 'disabled' : '')}</div>`}`;
    return `${err}<p class="mute">${Nube.hay ? T('Ya tienes la copia en marcha en otro dispositivo, y en este hay otro cuaderno. Si los juntas, los dos dispositivos tendrán lo de ambos. No los juntes si el código es de otro entrenador.') : T('Ahora tu cuaderno está solo en este dispositivo: si lo pierdes o el navegador borra sus datos, se pierde. La copia lo guarda cifrado en la nube, en la Unión Europea, y lo lleva a tus otros dispositivos. La puedes borrar cuando quieras.')}</p><p class="mute small">${T('Incluye los nombres y las fotos de tus porteros. Si son menores, activa la copia solo si su familia lo sabe y está de acuerdo.')} <a class="link" href="#condiciones">${T('Condiciones y privacidad')}</a></p>
      <div class="row">${btn('nube-si', Nube.fase ? T('Activando…') : Nube.hay ? T('Juntar los dos cuadernos') : T('Activar la copia automática'), 'pri', Nube.fase ? 'disabled' : '')}${S.nubeHome ? btn('nube-no', T('Ahora no')) : ''}</div>`;
  }
  const nubeSec = home => { S.nubeHome = home; return Nube.puede && S.mode !== 'demo' ? `<section class="sec nube"><h2>${ic('cloud')}${T('Copia automática')}</h2><div id="nube">${nubeBody()}</div></section>` : ''; };
  // En el inicio solo sale mientras no se ha decidido, o si lleva días sin poder copiar
  const nubeHome = () => Nube.puede && S.mode === 'cloud' && (!Nube.on ? Nube.visto !== 'no' && (Nube.codigo || Nube.hay) : Nube.error && Nube.error !== 'red' && Date.now() - Nube.cuando > 3 * 864e5) ? nubeSec(true) : (S.nubeHome = false, '');
  function pintaNube() {
    const k = [Nube.on, Nube.hay, Nube.puede, Nube.visto].join(); if (k !== S.nubeK) { S.nubeK = k; if (!S.D && S.mode !== 'load') render(); return; }
    const e = $('nube'); if (e) { const h = nubeBody(), a = e.contains(document.activeElement) ? document.activeElement.dataset.a : ''; if (e._h !== h) { e._h = h; e.innerHTML = h; if (a) e.querySelector(`[data-a="${a}"]`)?.focus({ preventScroll: true }); } }
  }
  // Ponerla en la pantalla de inicio y usarla sin conexión
  const deviceSec = () => !Pago.aqui || !Pago.acc ? '' : `<section class="sec"><h2>${ic('phone')}${T('En este dispositivo')}</h2><p class="est"><span class="si">${ic(Offline.lista ? 'check' : Offline.puede ? 'swap' : 'x')}</span><span role="status">${Offline.fallo ? T('No se ha podido preparar para usarla sin conexión. Se volverá a intentar al abrirla.') : !Offline.puede ? T('Este navegador no deja usarla sin conexión.') : Offline.lista ? T('Lista para usarla sin conexión.') : T('Preparando el uso sin conexión…')}</span></p>${Offline.suelta ? '' : `<p class="mute">${IPH ? T('Ponla en tu pantalla de inicio: en Safari, pulsa Compartir y «Añadir a pantalla de inicio». La primera vez te pedirá el correo y el código, porque el iPhone no comparte los datos de Safari con ella. Con la copia automática activada, tu cuaderno aparece solo.') : Offline.prompt ? T('Ponla en tu pantalla de inicio para abrirla como una app más.') : T('Para ponerla en tu pantalla de inicio, abre el menú del navegador y elige «Instalar» o «Añadir a pantalla de inicio».')}</p>${Offline.prompt ? `<div class="row">${btn('instala', T('Instalar'))}</div>` : ''}`}</section>`;
  const accessLink = () => `${location.origin}/#acceso=${encodeURIComponent(Pago.acc.correo)}~${Pago.acc.codigo}`;
  // Enlace para abrirla en otro dispositivo. El código va detrás de #, que el navegador no manda a ningún servidor. Nunca activa nada sin que se pulse el botón
  function takeLink() {
    const m = Pago.aqui && location.hash.match(/^#acceso=([^~]{0,254})~([\w-]{12,24})$/); if (!m) return false; let c = ''; try { c = decodeURIComponent(m[1]); } catch { }
    if (!Pago.acc) { Pago.f.correo = c; Pago.f.codigo = m[2]; S.link = true; S.go = 'pg-ok'; } history.replaceState(null, '', location.pathname + '#completa'); return true;
  }

  // ───────── Versión completa: comparación, compra y condiciones
  const money = c => (c / 100).toLocaleString(Idioma.loc, { style: 'currency', currency: 'EUR' }), dado = () => !!Pago.rebaja?.regalo, price = full => money((!full && !dado() && Pago.rebaja?.precio) || (Pago.info.precio ?? 799));
  // Último día de una oferta que acaba en el instante t
  const fin = t => new Date(t - 1).toLocaleDateString(Idioma.loc, { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' });
  const cost = () => dado() ? `<p class="eur">${money(0)}<small><span class="sr">${T('Precio normal')}</span><s>${price(true)}</s> ${T('con tu código')}</small></p>` : `<p class="eur">${price()}<small>${Pago.rebaja ? `<span class="sr">${T('Precio normal')}</span><s>${price(true)}</s> ` : ''}${T('un solo pago')}</small></p>`;
  const partName = k => ({ porteros: T('Porteros'), microciclo: T('Microciclo'), sesiones: T('Sesiones'), cargas: T('Cargas'), evaluacion: T('Evaluación'), liga: T('Resultados'), informes: T('Informes de partido'), equipos: T('Mi equipo') })[k];
  const payErr = k => ({ nombre: T('Escribe tu nombre y tus apellidos.'), correo: T('Revisa el correo electrónico.'), acepto: T('Marca la casilla para continuar.'), descuento: T('Ese código de descuento no existe o ya ha caducado.'), usado: T('Ese código ya se ha usado. Vale una sola vez.'), codigo: T('El código tiene 12 letras y números. Está en el recibo que te llegó por correo.'), no: T('No hay ninguna compra con ese correo y ese código.'), pendiente: T('El pago aún se está confirmando. Espera un minuto y vuelve a abrir esta página.'), devuelto: T('Esta compra se devolvió y ya no da acceso.'), red: T('No hay conexión. Inténtalo de nuevo en unos minutos.') })[k] || (k ? T('No se ha podido completar. Inténtalo de nuevo en unos minutos.') : '');
  function vFull(sec) {
    const { acc, f, busy, error, info } = Pago, why = partName(sec || S.why), mine = !acc && ['teams', 'keepers', 'sessions'].some(k => Object.keys((S.real?.db || S.db)[k] || {}).length);
    const err = on => { const x = on.includes(error) || !on.length && error ? payErr(error) : ''; return x ? `<p class="note bad" role="alert">${x}</p>` : ''; };
    const field = (k, l, x) => `<label>${l}<input id="pg-${k}" data-pg="${k}" value="${esc(f[k])}" ${x} ${busy ? 'disabled' : ''}></label>`;
    const enter = txt => `<form id="pg-activar" novalidate>${txt && `<p class="mute">${txt}</p>`}<label>${T('Correo electrónico')}<input id="pg-correo2" data-pg="correo" type="email" autocomplete="email" maxlength="254" value="${esc(f.correo)}" ${busy ? 'disabled' : ''}></label>${field('codigo', T('Código de acceso'), 'type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="GK-XXXX-XXXX-XXXX"')}${S.pgOn === 'activar' ? err([]) : ''}<button class="b${S.link ? ' pri' : ''}" id="pg-ok" type="submit" ${busy ? 'disabled' : ''}>${busy === 'activa' ? T('Comprobando…') : T('Activar')}</button></form>`;
    const table = `<section class="sec"><h2>${T('Qué incluye')}</h2><ul class="inc">${[T('Resultados, próximas jornadas y clasificaciones'), T('Equipos, porteros y sesiones sin límite'), T('Microciclo y carga de cada sesión'), T('Evaluación de porteros y su evolución'), T('Informes de partido'), T('Pizarra para dibujar ejercicios y verlos en movimiento'), T('PDF, fotos y vídeos en las sesiones'), T('Sesiones de ejemplo listas para usar'), T('Informe para copiar y cargas en CSV'), T('Copia de seguridad de tu cuaderno')].map(x => `<li><span class="si">${ic('check')}</span>${x}</li>`).join('')}</ul>${mine ? `<p class="mute small">${T('Tu cuaderno sigue guardado. Puedes descargarlo en {0} y lo tendrás entero al conseguir la versión completa.', `<a class="link" href="#ajustes">${T('Ajustes')}</a>`)}</p>` : ''}</section>`;
    if (acc) return head(T('Versión completa'), T('Gracias por apoyar GK LAB.')) + `<div class="cols"><div class="paso">${acc.codigo || !Pago.aqui ? nubeSec() || table : ''}${deviceSec()}</div><section class="band buy"><h2>${T('Tienes la versión completa')}</h2>${acc.codigo ? `<div class="code"><small>${T('Tu código de acceso')}</small><b>${esc(acc.codigo)}</b></div><p>${acc.mio ? T('Es tu código personal. Con él la abres en tus otros dispositivos; no lo compartas.') : T(acc.regalo ? 'Con este código y tu correo, {0}, la activas en tus otros dispositivos. Guárdalo: no te llegará por correo.' : 'Con este código y tu correo, {0}, la activas en tus otros dispositivos. También va en el recibo que recibirás por correo.', `<b>${esc(acc.correo)}</b>`)}</p><div class="row">${btn('copia-codigo', T('Copiar código'), 'pri')}${Pago.aqui ? btn('pasa', T('Abrir en otro dispositivo')) : ''}</div>${Pago.aqui ? `<p class="small">${T('Te da un enlace con tu código para mandártelo a ti. No se lo pases a nadie más.')}</p>` : ''}` : `<p>${T('La tienes abierta siempre, sin comprarla.')}</p>${Pago.aqui ? enter(T('Escribe tu correo y tu código personal para activar la copia automática.')) : ''}`}</section></div>`;
    const top = head(T('Versión completa'), dado() ? T('Tu código te la da gratis, sin cuotas ni renovaciones.') : T('Un solo pago de {0}, sin cuotas ni renovaciones.', price())) + appNote() + (S.why === 'saca' ? `<p class="note lkn">${ic('lock')}<span>${T('En el ejemplo no se guarda, no se descarga y no se adjunta nada. Con la versión completa, sí.')}</span></p>` : why ? `<div class="note lkn">${ic('lock')}<span>${T('Para abrir {0} necesitas la versión completa.', `<b>${why}</b>`)} ${S.mode === 'demo' ? '' : `<button type="button" class="link" data-a="demo" data-v="${esc(sec || S.why)}">${T('Verlo en el ejemplo')}</button>`}</span></div>` : '') + (Pago.aviso === 'no' ? `<p class="note">${T('Has salido sin pagar y no se ha cobrado nada.')}</p>` : '');
    if (S.link) return head(T('Abre aquí la versión completa'), T('Este enlace trae tu correo y tu código. Comprueba que son los tuyos y pulsa Activar.')) + `<div class="paycol solo"><section class="sec">${enter('')}</section></div>`;
    if (!Pago.aqui) return top + `<div class="cols">${table}<section class="band buy">${cost()}<p>${T('La versión completa está en {0}. Descarga aquí tu copia de seguridad y restáurala allí para llevarte tu cuaderno.', esc(new URL(Pago.SITIO).host))}</p><div class="row"><a class="b pri" href="${esc(Pago.SITIO)}/#completa" target="_blank" rel="noopener">${T('Ir a la versión completa')}</a>${btn('backup', S.dl ? T('Descargar copia de seguridad') : T('Copiar copia de seguridad'))}</div></section></div>`;
    return top + (busy === 'recoge' ? `<p class="note" role="status">${T('Comprobando tu pago…')}</p>` : '') + err(busy ? ['-'] : ['pendiente', 'devuelto']) + `<div class="cols">${table}<div class="paycol"><section class="band buy">${cost()}${info.activo === false ? `<p class="note bad">${T('Ahora mismo no se puede comprar. Inténtalo más tarde.')}</p>` : `${info.pruebas ? `<p class="small">${T('Modo de prueba: no se cobra nada.')}</p>` : ''}<form id="pg-compra" novalidate>${dado() ? '' : field('nombre', T('Nombre completo'), 'type="text" autocomplete="name" maxlength="100" required')}${field('correo', T('Correo electrónico'), 'type="email" autocomplete="email" inputmode="email" maxlength="254" required')}
        ${!info.promo && !Pago.rebaja ? '' : Pago.rebaja ? `<p class="dto" role="status"><span>${ic('check')}${dado() ? T('Código {0} aplicado: 100 % de descuento', `<b>${esc(Pago.rebaja.codigo)}</b>`) : T('Código {0} aplicado, hasta el {1}', `<b>${esc(Pago.rebaja.codigo)}</b>`, fin(info.promo))}</span>${btn('dto-quita', T('Quitar'), '', busy ? 'disabled' : '')}</p>` : `<div class="dtof">${field('descuento', T('Código de descuento (opcional)'), 'type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24"')}${btn('dto', busy === 'descuento' ? T('Comprobando…') : T('Aplicar'), '', busy ? 'disabled' : '')}</div>`}${S.pgOn !== 'activar' ? err(['descuento', 'usado']) : ''}
        <label class="chk"><input type="checkbox" id="pg-acepto" data-pg="acepto" ${f.acepto ? 'checked' : ''} ${busy ? 'disabled' : ''}><span>${dado() ? T('Acepto las condiciones. El código vale una sola vez y queda unido a este correo.') : T('Quiero usarla ya. Acepto las condiciones y sé que, al activarse, pierdo el derecho a desistir en 14 días.')}</span></label>${S.pgOn !== 'activar' ? err(['nombre', 'correo', 'acepto', 'stripe', 'red', 'cerrado', 'origen', 'datos', 'ruta', 'no']) : ''}
        <button class="b pri" type="submit" ${busy ? 'disabled' : ''}>${dado() ? busy === 'paga' ? T('Activando…') : T('Activar gratis') : busy === 'paga' ? T('Abriendo el pago…') : T('Pagar {0}', price())}</button></form>${dado() ? `<p class="small"><a class="link" href="#condiciones">${T('Condiciones y privacidad')}</a></p>` : `<ul class="ways"><li>${T('Tarjeta')}</li><li>Apple Pay</li><li>Google Pay</li><li>Bizum</li></ul><p class="small">${T('El pago se hace en la página segura de Stripe, que te enseña los métodos que admite tu dispositivo. GK LAB no ve los datos de tu tarjeta.')} <a class="link" href="#condiciones">${T('Condiciones y privacidad')}</a></p>`}`}</section>
        <section class="sec"><h2>${T('¿Ya la has comprado?')}</h2>${enter(T('Escribe el correo de la compra y el código del recibo.'))}</section></div></div>`;
  }
  function vTerms() {
    const v = Pago.info.vendedor || {}, x = s => esc(s || T('Sin indicar')), sec = (h, ...p) => `<section class="sec"><h2>${h}</h2>${p.map(t => `<p class="mute">${t}</p>`).join('')}</section>`;
    return head(T('Condiciones y privacidad'), T('De la versión completa de GK LAB'), `<a class="b" href="#completa">${T('Volver')}</a>`) + `<div class="terms">`
      + sec(T('Quién vende'), `${x(v.vendedor)}. ${T('NIF: {0}', x(v.nif))}. ${x(v.direccion)}. ${T('Correo: {0}', x(v.correo))}.`)
      + sec(T('Qué compras'), T('El acceso sin límites a GK LAB, por {0} en un solo pago. No hay cuotas ni renovaciones. El precio que ves es el precio final.', price()), T('Se activa en cuanto se confirma el pago, y puedes usarlo en tus dispositivos con tu correo y tu código. El acceso es personal.'))
      + sec(T('Pago'), T('Lo gestiona Stripe con tarjeta, Apple Pay, Google Pay o Bizum. GK LAB no recibe ni guarda los datos de tu tarjeta o de tu banco.'))
      + sec(T('Desistimiento y devoluciones'), T('Al comprar pides que el acceso empiece en ese momento y aceptas que, una vez activado, ya no puedes desistir en los 14 días habituales. Si el acceso no funciona como se describe, escribe al correo de arriba: tienes derecho a que se arregle o se te devuelva el dinero.'))
      + sec(T('Tus datos de compra'), T('Tu nombre, tu correo y la fecha de compra se usan para cobrar, enviarte el recibo, darte acceso y cumplir con Hacienda. Los tratan Stripe, que cobra, y Cloudflare, donde está alojada la app. Se guardan el tiempo que exige la ley y no se usan para publicidad.'), T('Si entras con un código gratuito no hay cobro. GK LAB solo guarda en Cloudflare la fecha y una huella de tu correo, para saber que el código ya se ha usado.'), T('Puedes pedir verlos, corregirlos o borrarlos en el correo de arriba. Si crees que no se tratan bien, puedes reclamar ante la Agencia Española de Protección de Datos.'))
      + sec(T('Tu cuaderno'), T('Los porteros, las fotos, las sesiones y las evaluaciones se guardan en tu navegador. Mientras no actives la copia automática no salen de tu dispositivo. Si anotas datos de menores, necesitas el permiso de su familia.'))
      + sec(T('La copia automática'), T('Es opcional y la activas tú. Guarda tu cuaderno en la Unión Europea, en servidores que Cloudflare pone a GK LAB. Los archivos adjuntos a las sesiones no se copian.'), T('Se cifra en tu dispositivo con una clave que sale de tu código de acceso. Los servidores reciben datos ilegibles, y GK LAB no los abre ni los usa para nada más. Tu código está también en el recibo de tu compra: guárdalo bien, porque quien tenga tu correo y tu código puede abrir tu cuaderno.'), T('Sobre los datos de tus porteros decides tú: eres quien responde ante ellos y sus familias, y GK LAB los guarda por encargo tuyo. Si activas la copia, encárgate de que lo sepan.'), T('Puedes borrarla en Ajustes en cualquier momento. Se borra sola tras 24 meses sin abrir la app, o a los 30 días si se devuelve la compra.')) + '</div>';
  }

  const dataDay = f => { const c = f ? catK(f.k) : S.cat; return c ? fmt(c.updated, { day: 'numeric', month: 'long' }) : ''; };
  function pickLeague(comp, group, me) { const c = S.cat.comps.find(c => c.id === comp) || S.cat.comps[0]; S.lg = { reg: S.reg, comp: c.id, group: c.groups.some(g => g.id === group) ? group : c.groups[0].id, me: me || '', tab: S.lg?.tab || 'res', r: null, more: 3 }; }
  function vLeague() {
    const t = active(); if (!S.lg && isOwn(t)) S.lg = { own: true, tab: 'res', r: null, more: 3 };
    // Se abre por la comunidad del equipo activo; si no hay, por la última que se miró
    S.lg ||= { reg: t?.comp?.id ? Regiones.de(t.comp.id) : S.reg, comp: t?.comp?.id, group: t?.group?.id, me: t?.rffm, nuevo: true };
    if (!S.lg.own) {
      mira(S.lg.reg); if (!S.cat) return head(T('Resultados'), '') + `<section class="sec"><div class="fields">${eligeReg('lg-reg', S.reg)}</div></section>${catNote(S.reg)}`;
      if (S.lg.nuevo) { const { comp, group, me, tab } = S.lg; pickLeague(comp, group, me); if (tab) S.lg.tab = tab; }
    }
    if (S.tab) { S.lg.tab = S.tab; S.lg.r = null; S.tab = ''; }
    const q = S.lg, own = q.own ? t : null, C = S.cat?.comps || [], c = own ? own.comp : compOf(q.comp), g = own ? ownGroup(own) : c.groups.find(x => x.id === q.group), k = own ? 'none' : fixtures(c, g.id), ms = own ? ownList(own) : matches(k), rounds = own ? ownRounds(own) : typeof k === 'string' ? [] : k.r.map(x => x[0] + ''), mine = own ? own.rffm : q.me || (t?.group?.id === g.id ? t.rffm : ''), hits = !own && (S.lq || '').trim().length > 2 ? findTeams(S.lq.trim(), S.reg) : null;
    const sel = (id, l, list, v) => `<label>${l}<select id="${id}">${opt(list, v)}</select></label>`, types = [...new Set(C.map(x => x.type))], cats = [...new Set(C.filter(x => x.type === c.type).map(x => x.cat))];
    const top = own ? `<section class="sec"><div class="row own"><div><h2>${esc(c.name || T('Tu liga'))}</h2><p class="mute">${esc([g.name, own.season].filter(Boolean).join(' · '))}</p></div><div class="row">${btn('league', T('Editar partidos y tabla'), 'pri', `data-id="${esc(own.id)}"`)}${own.own?.auto ? btn('own-sync', S.busy ? T('Leyendo…') : T('Actualizar desde el enlace'), '', S.busy ? 'disabled' : '') : ''}<button type="button" class="link" data-a="lg-rffm">${T('Ver las ligas federadas')}</button></div></div></section>` : `<section class="sec"><div class="fields lgf">${eligeReg('lg-reg', S.reg)}${sel('lg-ty', T('Modalidad'), types.map(x => [x, T(x)]), c.type)}${sel('lg-cat', T('Categoría'), cats.map(x => [x, x]), c.cat)}${sel('lg-comp', T('División'), C.filter(x => x.type === c.type && x.cat === c.cat).map(x => [x.id, x.name]), c.id)}${sel('lg-group', T('Grupo'), c.groups.map(x => [x.id, x.name]), g.id)}</div>
      <div class="row"><input id="lq" type="search" placeholder="${T('O busca un club')}" aria-label="${T('Buscar un club en todas las ligas')}" value="${esc(S.lq || '')}" style="flex:1 1 220px;width:auto">${isOwn(t) ? btn('lg-mine', teamCrest(t, 24) + T('Volver a mi liga')) : t?.group?.id && t.group.id !== g.id && t.comp?.id ? btn('lg-mine', teamCrest(t, 24) + T('Volver a mi grupo')) : ''}</div>
      ${hits ? `<div class="hits"><h3 style="padding-inline:0">${hits.length ? plu(hits.length, 'equipo') + (hits.length > 40 ? T('. Escribe algo más para acotar') : '') : T('Ningún equipo coincide.')}</h3><div class="opts">${hits.slice(0, 40).map(x => `<button type="button" data-a="lhit" data-i="${x.i}">${crest(x.x, 36)}<span>${esc(x.n)}<br><small>${esc([x.c.name, x.g.name, T(x.c.type)].join(' · '))}</small></span></button>`).join('')}</div></div>` : ''}</section>`;
    const tabs = `<div class="row" style="justify-content:space-between"><div class="seg" role="group" aria-label="${T('Qué ver')}">${[['res', T('Resultados')], ['prox', T('Próximas jornadas')], ['tab', T('Clasificación')]].map(([v, l]) => `<button type="button" data-a="lg-tab" data-v="${v}" aria-pressed="${q.tab === v}">${l}</button>`).join('')}</div>${own ? link(own) ? `<a class="link" href="${esc(link(own))}" target="_blank" rel="noopener">${T('Abrir enlace')}</a>` : '' : `<a class="link" href="${esc(link({ comp: c, group: g }))}" target="_blank" rel="noopener">${T('Abrir en {0}', esc(feder(c).host))}</a>`}</div>`;
    const list = a => `<ul class="ms">${a.slice().sort(when).map(m => card(g, m, mine, own || t?.group?.id === g.id ? t : null)).join('')}</ul>`, span = a => { const d = a.map(m => m.date).filter(Boolean).sort(); return d.length ? d[0] === d.at(-1) ? dLong(d[0]) : T('del {0}', range(d[0], d.at(-1))) : ''; };
    const rest = ri => { const x = typeof k === 'string' ? null : k.r[ri]?.[3]; return x?.length ? `<p class="mute small">${x.length === 1 ? T('Descansa') : T('Descansan')}: ${x.map(i => esc(k.t[i])).join(', ')}</p>` : ''; };
    let body;
    if (own && !ms.length && !g.table) body = ownEmpty(own);
    else if (q.tab === 'tab') { const st = standing(own || { comp: c, group: g, rffm: mine }); body = st ? standPanel(st) : own ? `<p class="note">${T('Aún no hay clasificación. Escríbela o pégala, o añade los resultados de todos los equipos del grupo y se calcula sola.')} <button type="button" class="link" data-a="league" data-id="${esc(own.id)}">${T('Añadirla')}</button></p>` : `<p class="note">${S.cat && Regiones.por[S.reg].solo ? T('De esta federación la app tiene los equipos y el calendario. La clasificación y los resultados están en su web.') : T('La federación no publica la clasificación de este grupo.')}</p>`; }
    else if (own && !ms.length) body = `<p class="note">${T('Aún no has añadido partidos.')} <button type="button" class="link" data-a="league" data-id="${esc(own.id)}">${T('Añadir partidos')}</button></p>`;
    else if (!ms.length) body = calNote(k);
    else if (q.tab === 'res') {
      const ya = ms.filter(m => m.done), hoyR = ya.filter(m => ms.filter(x => x.ri === m.ri && !x.done && coming(x)).length <= ya.filter(x => x.ri === m.ri).length), last = Math.max(0, ...(hoyR.length ? hoyR : ya).map(m => m.ri)), ri = q.r ?? last, a = ms.filter(m => m.ri === ri), n = rounds.length;
      body = `<section class="sec"><div class="rn">${btn('lg-r', ic('left'), 'ico', `data-v="${ri - 1}" aria-label="${T('Jornada anterior')}" ${ri ? '' : 'disabled'}`)}<select id="lg-round" aria-label="${T('Jornada')}">${opt(rounds.map((x, i) => [i, roundName(x)]), ri)}</select>${btn('lg-r', ic('right'), 'ico', `data-v="${ri + 1}" aria-label="${T('Jornada siguiente')}" ${ri < n - 1 ? '' : 'disabled'}`)}<span class="mute">${esc(span(a))}</span></div>${list(a)}${rest(ri)}</section>`;
    } else {
      const by = {}, late = ms.filter(m => coming(m) && m.moved); ms.filter(m => coming(m) && !m.moved).forEach(m => (by[m.ri] ??= []).push(m)); const rs = Object.entries(by);
      body = (late.length ? `<section class="sec"><div class="row"><h2>${T('Partidos aplazados')}</h2><span class="mute">${esc(span(late))}</span></div>${list(late)}</section>` : '') + (rs.length ? rs.slice(0, q.more).map(([ri, a]) => `<section class="sec"><div class="row"><h2>${esc(roundName(rounds[ri]))}</h2><span class="mute">${esc(/^w/.test(rounds[ri]) ? '' : span(a))}</span></div>${list(a)}${rest(ri)}</section>`).join('') + (rs.length > q.more ? `<div>${btn('lg-more', T('Ver más jornadas (quedan {0})', rs.length - q.more))}</div>` : '') : late.length ? '' : `<p class="note">${T('No quedan partidos por jugar en este grupo.')}</p>`);
    }
    return head(T('Resultados'), own ? T('La liga de tu equipo, con los datos que has añadido tú.') : T(Regiones.por[S.reg].solo ? '{0}: equipos y calendario, temporada {1}. Datos del {2}.' : '{0}: todas las categorías, temporada {1}. Datos del {2}.', esc(nombreReg(S.reg)), esc(S.cat.season), esc(dataDay()))) + (own && !ms.length && !g.table ? top + body : top + tabs + body);
  }

  // ───────── Editores. S.D = { k: tipo, id, d: borrador, dirty }
  const F = (p, l, type = 'text', x = '', hint = '') => { const v = get(S.D.d, p); return `<label>${l}<input id="f-${p.replace(/\./g, '-')}" data-f="${p}" type="${type}" value="${esc(v ?? '')}" ${type === 'number' ? 'data-n inputmode="numeric"' : ''} ${x}>${hint ? `<small>${hint}</small>` : ''}</label>`; };
  const Sel = (p, l, list, em, x = '') => `<label>${l}<select id="f-${p.replace(/\./g, '-')}" data-f="${p}" ${x}>${opt(list, get(S.D.d, p), em)}</select></label>`;
  const Area = (p, l, ph = '') => `<label class="span">${l}<textarea id="f-${p.replace(/\./g, '-')}" data-f="${p}" placeholder="${esc(ph)}">${esc(get(S.D.d, p) ?? '')}</textarea></label>`;
  const SW = ['#c8102e', '#7a1f3d', '#f06a1d', '#ffd400', '#1f8a4c', '#39a9e0', '#1d4fa3', '#14213d', '#5b2a86', '#ffffff', '#17181b'];
  function kit(d) {
    const own = crestColors(crestOf(d)) || logoOf(d) && d.logoc || [], cur = colorsOf(d) || Tema.DEF, all = [...new Set([...own, ...SW])].slice(0, 11);
    return `<section class="sec"><div class="row"><h2>${T('Colores del equipo')}</h2>${d.colors && own.length ? `<button type="button" class="link" data-a="tint-auto">${T('Volver a los del escudo')}</button>` : ''}</div><p class="mute">${own.length ? T('Salen del escudo y pintan toda la app. Cámbialos si tu equipación es otra.') : T('Pintan toda la app mientras trabajas con este equipo.')}</p><div class="kit"><div class="sec esc">${logoOf(d) ? teamCrest(d, 112) : crest(crestOf(d), 112, cur)}${crestOf(d) < 0 ? `<div class="row">${btn('logo', ic('cam') + (logoOf(d) ? T('Cambiar escudo') : T('Subir escudo')))}${logoOf(d) ? btn('logo-del', T('Quitar')) : ''}</div>` : ''}</div><div class="sec">${[T('Principal'), T('Secundario')].map((l, i) => `<div class="sws"><span>${l}</span>${(all.includes(cur[i]) ? all : [cur[i], ...all.slice(0, 10)]).map(c => `<button type="button" data-a="tint" data-i="${i}" data-v="${c}" aria-pressed="${c === cur[i]}" aria-label="${l}: ${c}" style="background:${c}"></button>`).join('')}<input type="color" id="kc-${i}" data-kc="${i}" value="${cur[i]}" aria-label="${T('{0}: elegir otro color', l)}"></div>`).join('')}</div></div></section>`;
  }
  const setColor = (i, v) => { const d = S.D.d, c = [...(colorsOf(d) || Tema.DEF)]; c[i] = v.toLowerCase(); d.colors = c; S.D.dirty = true; };
  const foot = (del, what) => `<div class="bar">${btn('save', T('Guardar'), 'pri')}${btn('cancel', T('Cancelar'))}<span class="sp"></span>${del ? btn('delete', what, 'del') : ''}</div>`;
  // Ejercicios dibujados que se pueden llevar a una sesión: los guardados y los que solo están en otras sesiones, sin repetir
  const mios = () => { const v = new Set(), l = []; for (const e of [...drills(), ...sessions().flatMap(s => s.ex || [])]) { const k = e.dib && JSON.stringify(e.dib); if (k && !v.has(k)) { v.add(k); l.push(e); } } return l.slice(0, 60); };
  const E = {
    drill() {
      const { id, d } = S.D; return head(id ? T('Editar ejercicio') : T('Nuevo ejercicio'), '') + `<section class="sec drill">${dibujo(d, active())}<div><div class="fields"><div class="span">${F('n', T('Nombre del ejercicio'), 'text', 'maxlength="100"')}</div>${Area('d', T('Consignas'), T('Consignas, variantes, material…'))}</div><div>${btn('drill-draw', ic('pen') + T('Cambiar el dibujo'))}</div></div></section>
        <section class="sec"><h2>${T('Contenidos')}</h2><div class="chips">${TAGS.map(t => `<button type="button" class="chip" data-a="tag" data-v="${t}" aria-pressed="${d.tags.includes(t)}">${T(t)}</button>`).join('')}</div></section>` + foot(id, T('Borrar ejercicio'));
    },
    keeper() {
      const { id, d } = S.D;
      return head(id ? T('Editar ficha') : T('Nuevo portero'), '') + `<div class="sec"><div class="photo"><canvas id="crop" width="400" height="500" aria-label="${T('Vista previa de la foto')}"></canvas><div class="sec"><div class="row">${btn('pick-photo', ic('cam') + (S.D.photo ? T('Cambiar foto') : T('Subir foto')))}${S.D.photo ? btn('photo-del', T('Quitar')) : ''}</div>${crop.img ? `<label>${T('Ampliar')}<input type="range" id="zoom" min="1" max="3" step=".01" value="${crop.z}"><small>${T('Arrastra la foto para encuadrarla.')}</small></label>` : `<p class="small mute">${T('Mejor un retrato vertical y con buena luz. Si el portero es menor, asegúrate de tener la autorización de su familia.')}</p>`}</div></div>
        <div class="fields"><div class="span">${F('name', T('Nombre completo'), 'text', 'required autocomplete="off" maxlength="90"')}</div>${Sel('teamId', T('Equipo'), teams().map(t => [t.id, t.name]), T('Sin equipo'))}${F('num', T('Dorsal'), 'number', 'min="0" max="99"')}${F('birth', T('Fecha de nacimiento'), 'date', `max="${today()}"`)}${Sel('foot', T('Pie dominante'), FOOT.map(x => [x, T(x)]), T('Sin indicar'))}${F('height', T('Altura (cm)'), 'number', 'min="80" max="230"')}${F('span', T('Envergadura (cm)'), 'number', 'min="80" max="250"')}${F('weight', T('Peso (kg)'), 'number', 'min="15" max="150" step="0.1"')}${Sel('avail', T('Estado'), Object.entries(AVAIL))}${Area('notes', T('Notas'), T('Historial, lesiones, hábitos, acuerdos…'))}</div></div>` + foot(id, T('Borrar portero'));
    },
    team() {
      const { id, d } = S.D, reg = S.D.reg ||= Regiones.ultima, K = catK(reg), C = K?.comps || [], ty = [...new Set(C.map(c => c.type))], cats = [...new Set(C.filter(c => c.type === d.ftype).map(c => c.cat))], q = (S.D.cq || '').trim(), mine = isOwn(d), hits = q.length > 2 && C.length ? findTeams(q, reg) : null, list = C.filter(c => c.type === d.ftype && c.cat === d.fcat), sel = C.find(c => c.id === d.comp?.id), g = sel?.groups.find(g => g.id === d.group?.id);
      return head(id ? T('Editar equipo') : T('Nuevo equipo'), mine ? T('Escribe la competición en la que juega. Sus partidos y resultados los añades tú.') : T('Selecciona la categoría, la división y el grupo en los que compite.'))
        + (`<div><div class="seg" role="group" aria-label="${T('Dónde compite')}">${[['fown', T('Liga federada'), !mine], ['fother', T('Otra liga'), mine]].map(([a, l, on]) => `<button type="button" data-a="${a}" aria-pressed="${on}">${l}</button>`).join('')}</div></div>`)
        + (mine ? `<section class="sec"><h2>${T('Tu liga')}</h2><p class="mute">${T('Para cualquier federación, torneo o liga que no esté en la app. Después de guardar podrás añadir sus partidos, sus resultados y la clasificación.')}</p><div class="fields">${F('comp.name', T('Competición'), 'text', `maxlength="90" placeholder="${T('Primera Cadete')}"`)}${F('group.name', T('Grupo'), 'text', `maxlength="60" placeholder="${T('Grupo 5')}"`)}${F('season', T('Temporada'), 'text', 'maxlength="12"')}<div class="span">${F('own.url', T('Enlace de los partidos y resultados'), 'text', 'inputmode="url" autocapitalize="off" spellcheck="false" maxlength="600" placeholder="https://"', T('La página de tu federación o una hoja de cálculo compartida. La tendrás a un toque desde Mi equipo y Resultados.'))}</div></div></section>` : `<div class="rffm"><div class="fields">${eligeReg('f-reg', reg, Regiones.SIN.map(n => `<option value="-${esc(n)}">${esc(T('{0} (la añades tú)', n))}</option>`).join(''))}</div><header>${crest(crestOf(d), 52)}<h2 id="o-ch">${esc(d.comp?.name || T('Competición de la {0}', Regiones.por[reg].fed))}${d.group?.name ? ', ' + esc(d.group.name.toLowerCase()) : ''}</h2><small>${K ? T('Temporada {0}', esc(K.season)) : ''}</small></header>
        ${C.length ? `<div style="padding:12px;display:flex;flex-wrap:wrap;gap:10px">${ty.length > 1 ? `<div class="seg">${ty.map(t => `<button type="button" data-a="ftype" data-v="${esc(t)}" aria-pressed="${t === d.ftype}">${esc(T(t))}</button>`).join('')}</div>` : ''}<input id="cq" type="search" placeholder="${T('Busca tu club')}" aria-label="${T('Buscar club o equipo')}" value="${esc(S.D.cq || '')}" style="flex:1 1 240px;width:auto"></div>
        ${hits ? `<div class="hits"><h3>${hits.length ? `${plu(hits.length, 'equipo')}${hits.length > 60 ? T('. Escribe algo más para acotar') : ''}` : T('Ningún equipo coincide. Prueba con otra palabra o borra la búsqueda y elige por categoría.')}</h3><div class="opts">${hits.slice(0, 60).map(x => `<button type="button" data-a="fhit" data-i="${x.i}" aria-pressed="${d.rffm === x.n && d.group?.id === x.g.id}">${crest(x.x, 40)}<span>${esc(x.n)}<br><small>${esc([x.c.name, x.g.name, T(x.c.type)].join(' · '))}</small></span></button>`).join('')}</div></div>` : `
        <div class="steps"><div><h3>${T('Categoría')}</h3><div class="opts">${cats.map(c => `<button type="button" data-a="fcat" data-v="${esc(c)}" aria-pressed="${c === d.fcat}">${esc(c)}</button>`).join('')}</div></div><div><h3>${T('División')}</h3><div class="opts" id="o-comp">${list.map(c => `<button type="button" data-a="fcomp" data-v="${esc(c.id)}" aria-pressed="${c.id === d.comp?.id}">${esc(c.name)}<small>${c.groups.length ? plu(c.groups.length, 'grupo') : ''}</small></button>`).join('') || `<p>${T('Elige una categoría.')}</p>`}<button type="button" data-a="fother" aria-pressed="false">${T('No está mi liga')}<small>${T('añadirla')}</small></button></div></div><div><h3>${T('Grupo')}</h3><div class="opts" id="o-group">${sel ? sel.groups.map(g => `<button type="button" data-a="fgroup" data-v="${esc(g.id)}" aria-pressed="${g.id === d.group?.id}">${esc(g.name)}</button>`).join('') || `<p>${T('Esta división aún no tiene grupos publicados. Escribe el tuyo abajo.')}</p>` : `<p>${T('Elige una división.')}</p>`}</div></div></div>`}` : `<div style="padding:12px">${catNote(reg, ` <button type="button" class="link" data-a="fother">${T('Escribir la mía a mano')}</button>`)}</div>`}</div>`)
        + `<div class="sec"><div class="fields">${inGroup(g).length ? `<div class="span">${Sel('rffm', T('Tu equipo en este grupo'), inGroup(g).slice().sort((a, b) => a.localeCompare(b)).map(t => [t, t]), T('Elige de la lista'))}</div>` : ''}${F('name', T('Nombre del equipo'), 'text', `required maxlength="60" placeholder="${T('Cadete A')}"`)}${F('club', T('Club'), 'text', 'maxlength="80"')}${mine ? '' : F('season', T('Temporada'), 'text', 'maxlength="12"')}${sel && !sel.groups.length ? F('group.name', T('Grupo'), 'text', `placeholder="${T('Grupo 5')}"`) : ''}</div></div>${kit(d)}` + foot(id, T('Borrar equipo'));
    },
    // Datos de una liga propia: enlace, tabla pegada, partidos y clasificación
    league() {
      const D = S.D, { d } = D, o = d.own, ns = ownNames(d).sort((a, b) => a.localeCompare(b)), gs = o.games.map((g, i) => ({ g, i })).sort((p, q) => (p.g.d || '9').localeCompare(q.g.d || '9') || (p.g.h || '').localeCompare(q.g.h || '') || p.i - q.i), mine = ({ g }) => !d.rffm || !g.a || !g.b || g.a === d.rffm || g.b === d.rffm, rest = gs.some(x => !mine(x)), show = gs.filter(x => D.all || !rest || mine(x) || D.ed === x.i), max = D.more || 30, auto = !o.table.length && ownTable(d), u = Liga.url(o.url);
      const game = ({ g, i }) => {
        const ok = g.x != null && g.y != null, when = [roundName(roundKey(g)).replace(/^Semana.*/, ''), g.d ? dShort(g.d) : '', g.h].filter(Boolean).join(' · ');
        if (D.ed !== i) return `<li><button type="button" class="li" data-a="own-ed" data-i="${i}"><span><b>${esc(g.a || T('Local'))} – ${esc(g.b || T('Visitante'))}</b><small class="mute">${esc(when)}</small></span><b class="k num">${ok ? `${esc(g.x)} : ${esc(g.y)}` : `<span class="mute">${T('Editar')}</span>`}</b></button></li>`;
        const p = `own.games.${i}.`, tm = (k, l) => F(p + k, l, 'text', 'list="ownt" maxlength="80" autocomplete="off"');
        return `<li><div class="exr"><div class="g2">${tm('a', T('Equipo local'))}${btn('own-swap', ic('swap'), 'ico', `data-i="${i}" aria-label="${T('Cambiar local y visitante')}"`)}${tm('b', T('Equipo visitante'))}</div><div class="fields">${F(p + 'd', T('Fecha'), 'date')}${F(p + 'h', T('Hora'), 'time')}${F(p + 'j', T('Jornada'), 'text', 'maxlength="40" placeholder="5"')}${F(p + 'x', T('Goles del local'), 'number', 'min="0" max="99"')}${F(p + 'y', T('Goles del visitante'), 'number', 'min="0" max="99"')}${F(p + 'f', T('Campo'), 'text', 'maxlength="90"')}</div><div class="row">${btn('own-ok', T('Listo'))}${btn('own-del', T('Quitar partido'), 'del', `data-i="${i}"`)}</div></div></li>`;
      };
      const TB = [['pj', T('PJ'), T('Partidos jugados')], ['g', 'G', T('Ganados')], ['e', 'E', T('Empatados')], ['p', 'P', T('Perdidos')], ['gf', T('GF'), T('Goles a favor')], ['gc', T('GC'), T('Goles en contra')], ['pts', T('Pts'), T('Puntos')]];
      return head(T('Partidos y clasificación'), esc([d.name, d.comp?.name, d.group?.name].filter(Boolean).join(' · '))) + `<datalist id="ownt">${ns.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
        <section class="sec"><h2>${T('Traer los datos')}</h2><p class="mute">${T('Pon el enlace de los partidos y resultados de tu equipo. Si la página deja leer sus datos, la app los trae sola. Si no, copia la tabla y pégala debajo.')}</p>
        <div class="lnk">${F('own.url', T('Enlace'), 'text', 'inputmode="url" autocapitalize="off" spellcheck="false" maxlength="600" placeholder="https://"')}${btn('own-read', D.busy ? T('Leyendo…') : T('Leer el enlace'), 'pri', D.busy ? 'disabled' : '')}${u ? `<a class="b" href="${esc(u)}" target="_blank" rel="noopener">${T('Abrir enlace')}</a>` : ''}</div>
        <label>${T('Tabla copiada')}<textarea id="pega" rows="5" spellcheck="false" placeholder="${T('Pega aquí los partidos, los resultados o la clasificación')}">${esc(D.paste || '')}</textarea><small>${T('Vale lo que copies de la web de tu federación, de Excel o de un mensaje: jornada, fecha, equipos y resultado.')}</small></label><div>${btn('own-paste', T('Añadir lo pegado'))}</div>
        ${D.msg ? `<div class="note" role="status" id="own-msg"><b>${esc(D.msg.t)}</b>${D.msg.l?.length ? `<ul>${D.msg.l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>` : ''}</section>
        <section class="sec"><div class="fields"><div class="span">${ns.length > 1 ? Sel('rffm', T('¿Cuál es tu equipo en esta liga?'), ns.map(n => [n, n]), T('Elige de la lista')) : F('rffm', T('Nombre de tu equipo en esta liga'), 'text', 'maxlength="80"')}</div></div></section>
        <section class="sec"><div class="row"><h2>${T('Partidos')}</h2><span class="mute">${o.games.length ? `${plu(o.games.length, 'partido')}, ${plu(o.games.filter(g => g.x != null && g.y != null).length, 'resultado')}` : ''}</span></div>${rest ? `<div><div class="seg" role="group" aria-label="${T('Qué partidos ver')}"><button type="button" data-a="own-all" data-v="" aria-pressed="${!D.all}">${T('De mi equipo')}</button><button type="button" data-a="own-all" data-v="1" aria-pressed="${!!D.all}">${T('Todos')}</button></div></div>` : ''}
        ${show.length ? `<ul class="list">${show.filter((x, n) => n < max || D.ed === x.i).map(game).join('')}</ul>` : `<p class="mute">${T('Aún no hay partidos.')}</p>`}<div class="row">${btn('own-add', ic('plus') + T('Añadir partido'))}${show.length > max ? btn('own-more', T('Ver {0} más', show.length - max)) : ''}</div></section>
        <section class="sec"><div class="row"><h2>${T('Clasificación')}</h2>${o.table.length ? btn('own-tclear', T('Quitar tabla')) : ''}</div>${o.table.length ? `<p class="mute">${T('Los partidos jugados y los puntos se calculan solos si los dejas vacíos.')}</p><div class="otb"><div class="oh"><span>${T('Equipo')}</span>${TB.map(c => `<abbr title="${c[2]}">${c[1]}</abbr>`).join('')}<span></span></div>${o.table.map((r, i) => `<div><input data-f="own.table.${i}.n" id="f-own-table-${i}-n" list="ownt" maxlength="80" aria-label="${T('Equipo {0}', i + 1)}" value="${esc(r.n || '')}">${TB.map(([k, s, l]) => `<label><span>${s}</span><input data-f="own.table.${i}.${k}" id="f-own-table-${i}-${k}" type="number" data-n inputmode="numeric" min="0" max="999" aria-label="${T('{0}, equipo {1}', l, i + 1)}" placeholder="${auto3(r, k)}" value="${esc(r[k] ?? '')}"></label>`).join('')}${btn('own-tdel', ic('x'), 'ico', `data-i="${i}" aria-label="${T('Quitar equipo {0}', i + 1)}"`)}</div>`).join('')}</div>` : auto ? `<p class="mute">${T('Se calcula sola con los resultados que has añadido. Si tu federación desempata de otra forma, escríbela a mano.')}</p>${table({ g: { table: auto, own: d }, i: auto.findIndex(r => r[0] === d.rffm) })}` : `<p class="mute">${T('Opcional. Escríbela o pégala arriba. Si añades los resultados de todos los equipos del grupo, se calcula sola.')}</p>`}<div>${btn('own-tadd', ic('plus') + (o.table.length ? T('Añadir equipo') : T('Escribir la clasificación')))}</div></section>
        <div class="bar">${btn('save', T('Guardar'), 'pri')}${btn('cancel', T('Cancelar'))}</div>`;
    },
    session() {
      const { id, d } = S.D, m = d.type === 'm', ks = keepers(''), inn = Object.keys(d.players).filter(k => S.db.keepers[k]), out = ks.filter(k => !d.players[k.id]), suyos = m ? [] : mios();
      return head(id ? T('Editar sesión') : T('Nueva sesión'), '') + `<div class="row"><div class="seg" role="group" aria-label="${T('Tipo')}">${Object.entries(TYPES).map(([v, l]) => `<button type="button" data-a="stype" data-v="${v}" aria-pressed="${d.type === v}">${l}</button>`).join('')}</div></div>
        ${m ? `<datalist id="rivs">${inGroup(catGroup(S.db.teams[d.teamId] || {})).filter(n => n !== S.db.teams[d.teamId]?.rffm).map(n => `<option value="${esc(n)}">`).join('')}</datalist>` : ''}${!id && !m && !S.D.tpl ? `<section class="sec"><h3>${T('Partir de una plantilla')}</h3><div class="chips">${TEMPLATES.map((t, i) => `<button type="button" class="chip" data-a="tpl" data-i="${i}">${esc(t.n)}</button>`).join('')}</div><h3>${T('O de una sesión con figuras')}</h3><div class="chips">${SESSIONS.map((s, i) => `<button type="button" class="chip" data-a="tpl-ex" data-i="${i + 1}">${esc(s.n)}</button>`).join('')}</div></section>` : ''}
        <div class="sec"><div class="fields"><div class="span">${F('title', T('Título'), 'text', `maxlength="100" placeholder="${m ? T('Jornada 14') : T('Blocaje y juego aéreo')}"`)}</div>${F('date', T('Fecha'), 'date', 'required')}${F('time', T('Hora'), 'time')}${Sel('teamId', T('Equipo'), teams().map(t => [t.id, t.name]), T('Sin equipo'))}${Sel('md', T('Día respecto al partido'), MDS.map(x => [x, x]), T('Sin indicar'))}${m ? F('rival', T('Rival'), 'text', 'maxlength="80" list="rivs"') + Sel('venue', T('Campo#local'), VENUES.map(x => [x, T(x)]), T('Sin indicar')) + F('gf', T('Goles a favor'), 'number', 'min="0"') + F('gc', T('Goles en contra'), 'number', 'min="0"') : ''}${F('dur', T('Duración (min)'), 'number', 'min="0" max="300"')}${Sel('rpeT', T('Esfuerzo previsto (RPE)'), RPE.map((l, i) => [i, `${i} · ${l}`]), T('Sin indicar'), 'data-n')}</div>
        <p class="note">${T('Carga prevista por portero:')} <b id="o-plan" style="color:var(--ink)"></b></p></div>
        ${m ? '' : `<section class="sec"><h2>${T('Contenidos')}</h2><div class="chips">${TAGS.map(t => `<button type="button" class="chip" data-a="tag" data-v="${t}" aria-pressed="${d.tags.includes(t)}">${T(t)}</button>`).join('')}</div></section>
        <section class="sec"><div class="row"><h2>${T('Ejercicios')}</h2><span class="mute" id="o-min"></span></div><datalist id="exl">${EXERCISES.map(e => `<option value="${esc(e)}">`).join('')}</datalist><div>${d.ex.map((e, i) => `<div class="exr">${dibujo(e, S.db.teams[d.teamId] || active(), 1)}<div class="g">${F(`ex.${i}.n`, T('Ejercicio'), 'text', 'list="exl" maxlength="100"')}${F(`ex.${i}.min`, T('Minutos'), 'number', 'min="0"')}${F(`ex.${i}.s`, T('Series'), 'number', 'min="0"')}${F(`ex.${i}.r`, T('Rep.'), 'number', 'min="0"')}${Sel(`ex.${i}.i`, T('Intensidad'), EFFORT.map(x => [x, T(x + '#int')]), '—')}</div><div class="row" style="flex-wrap:nowrap">${e.fig ? `<textarea id="f-ex-${i}-d" data-f="ex.${i}.d" aria-label="${T('Consignas del ejercicio {0}', i + 1)}">${esc(e.d)}</textarea>` : `<input id="f-ex-${i}-d" data-f="ex.${i}.d" aria-label="${T('Consignas del ejercicio {0}', i + 1)}" placeholder="${T('Consignas, variantes, material…')}" value="${esc(e.d)}">`}${btn('ex-up', ic('up'), 'ico', `data-i="${i}" aria-label="${T('Subir ejercicio')}" ${i ? '' : 'disabled'}`)}${btn('ex-del', ic('x'), 'ico', `data-i="${i}" aria-label="${T('Quitar ejercicio')}"`)}</div><div class="row pzb">${btn('ex-draw', ic('pen') + (e.dib ? T('Cambiar el dibujo') : T('Dibujar')), '', `data-i="${i}" aria-label="${e.dib ? T('Cambiar el dibujo del ejercicio {0}', i + 1) : T('Dibujar el ejercicio {0}', i + 1)}"`)}${e.dib ? `<button type="button" class="link" data-a="ex-undraw" data-i="${i}">${T('Quitar el dibujo')}</button>` : ''}</div></div>`).join('')}</div><div class="row pzb">${btn('ex-add', ic('plus') + T('Añadir ejercicio'))}${btn('ex-new', ic('pen') + T('Dibujar uno nuevo'))}${suyos.length ? `<button type="button" class="b" data-a="ex-lib" aria-expanded="${!!S.D.lib}">${T('Elegir de los tuyos')}</button>` : ''}</div>${S.D.lib && suyos.length ? `<div class="exs"><div>${suyos.map((x, i) => drillCard(x, `data-a="ex-pick" data-i="${i}"`)).join('')}</div></div>` : ''}</section>`}
        <section class="sec"><div class="row"><h2>${T('Porteros y carga')}</h2><span class="mute" id="o-avg"></span></div>${ks.length ? '' : `<p class="note">${T('Aún no tienes porteros en tu cuaderno. Guarda la sesión y añádelos después.')}</p>`}<div>${inn.map(k => pRow(k, d, m)).join('')}</div>${out.length ? `<div class="chips">${out.map(k => `<button type="button" class="chip" data-a="p-add" data-id="${esc(k.id)}">+ ${esc(k.name)}</button>`).join('')}</div>` : ''}</section>
        ${S.assets ? `<section class="sec"><div class="row"><h2>${T('Archivos')}</h2>${btn('pick-file', S.busy ? T('Subiendo…') : ic('plus') + T('Adjuntar'), '', S.busy ? 'disabled' : '')}</div>${d.files.length ? `<div class="files">${d.files.map((f, i) => fileCard(f, i, true)).join('')}</div>` : `<p class="mute">${T('Fichas en PDF, pizarras, fotos o vídeos de hasta 32 MB. {0}', WEB ? T('Se quedan en este dispositivo.') : T('Los pueden abrir quienes tengan permiso para editar esta página.'))}</p>`}</section>` : ''}
        <div class="sec"><div class="fields">${Area('notes', T('Notas de la sesión'), T('Qué funcionó, qué repetir…'))}</div></div>` + foot(id, T('Borrar sesión'));
    },
    report() {
      const D = S.D, { id, d } = D, on = k => d.players[k]?.st === 'p', inn = keepers('').filter(k => on(k.id)), out = keepers(d.teamId || '').filter(k => !on(k.id));
      D.res ??= d.gf != null && d.gc != null; if (!inn.some(k => k.id === D.kid)) D.kid = (inn.find(k => hasRep(d.players[k.id])) || inn.find(k => d.players[k.id].min) || inn[0])?.id || '';
      const kid = D.kid, p = d.players[kid], left = p ? minLeft(d, kid) : 0; if (p) { p.rep ??= {}; if (!p.rep.mom?.length) p.rep.mom = [{}]; }
      const who = `<h2>${inn.length > 1 || out.length ? T('¿De quién es el informe?') : T('Portero')}</h2><div class="chips quien">${inn.map(k => `<button type="button" class="chip" data-a="inf-k" data-id="${esc(k.id)}" aria-pressed="${k.id === kid}">${pic(k, 'av')}${esc(k.name)}${k.id !== kid && full(d.players[k.id]) ? `<small>${T('con informe')}</small>` : ''}</button>`).join('')}${out.map(k => `<button type="button" class="chip" data-a="inf-k" data-id="${esc(k.id)}">+ ${esc(k.name)}</button>`).join('')}</div>`;
      return head(T('Informe de partido'), T('Lo que ha hecho tu guardameta, con balón y sin balón. Rellénalo el mismo día.')) + `<div class="band">${score(d, 64)}<p class="mute" style="text-align:center;max-width:none">${line(d)}</p></div>
        <section class="sec">${inn.length || out.length ? who : `<p class="note">${T('Este equipo aún no tiene porteros.')} <button type="button" class="link" data-a="new-keeper">${T('Añadir portero')}</button></p>`}${kid ? `<div class="fields">${F(`players.${kid}.min`, T('Minutos'), 'number', `min="0" max="200"${left ? ` placeholder="${left}"` : ''}`, left ? T('Si lo dejas vacío, se guardan {0}.', left) : '')}${D.res ? '' : F('gf', T('Goles a favor'), 'number', 'min="0"') + F('gc', T('Goles en contra'), 'number', 'min="0"')}</div>` : ''}</section>
        ${kid ? sheet(d, kid, true) + foot(id && hasRep(S.db.sessions[id]?.players?.[kid]), T('Borrar informe')) : `<div class="bar">${btn('cancel', T('Cancelar'))}</div>`}`;
    },
    eval() {
      const { id, d } = S.D, prev = evalsOf(d.keeperId).find(e => e.id !== id && e.date <= d.date);
      return head(id ? T('Editar evaluación') : T('Nueva evaluación'), T('Del 1 al 10. Deja en blanco lo que no hayas observado.')) + `<div class="sec"><div class="fields">${Sel('keeperId', T('Portero'), keepers('').map(k => [k.id, k.name]), null)}${F('date', T('Fecha'), 'date', 'required')}${Sel('context', T('Momento'), MOMENTS.map(x => [x, T(x)]), T('Sin indicar'))}</div></div>
        ${BLOCKS.map(b => `<section class="sec" style="gap:6px"><div class="row"><h2>${b.n}</h2><b class="num" style="font-size:24px" id="o-${b.id}"></b></div>${b.items.map(([c, n]) => { const v = d.scores[c], p = prev?.scores?.[c]; return `<fieldset class="rate"><legend>${n}${p != null ? `<small>${T('Antes, {0}', esc(p))}</small>` : ''}</legend><div class="ten" id="r-${c}">${[...Array(10)].map((_, i) => `<label class="${v > i ? 'on' : ''} ${v === i + 1 ? 'top' : ''}"><input type="radio" name="s-${c}" id="s-${c}-${i + 1}" data-c="${c}" value="${i + 1}" ${v === i + 1 ? 'checked' : ''} aria-label="${i + 1}">${i + 1}</label>`).join('')}</div></fieldset>`; }).join('')}</section>`).join('')}
        <div class="sec"><div class="fields">${Area('strong', T('Puntos fuertes'))}${Area('improve', T('A mejorar'))}${Area('goal', T('Objetivo para las próximas semanas'))}</div></div>` + foot(id, T('Borrar evaluación'));
    }
  };
  function pRow(k, d, m) {
    const p = d.players[k], kp = S.db.keepers[k], on = p.st === 'p', n = r => (p.shots || []).filter(s => s.r === r).length, mode = S.D.shot || 'p';
    return `<div class="pl"><div class="g"><span class="who">${pic({ id: k, ...kp }, 'av')}<b>${esc(kp.name)}</b></span>${Sel(`players.${k}.st`, T('Asistencia'), Object.entries(STATUS), null, 'data-r')}${on ? Sel(`players.${k}.rpe`, T('RPE'), RPE.map((l, i) => [i, `${i} · ${l}`]), T('Sin registrar'), 'data-n') + F(`players.${k}.min`, T('Minutos'), 'number', 'min="0" max="300"') : ''}<span class="ua"><b id="u-${esc(k)}"></b><br><small class="mute">${T('UA')}</small></span></div>
      ${on ? `<details ${S.D.open?.[k] ? 'open' : ''} data-k="${esc(k)}"><summary>${m ? T('Paradas, goles y acciones') : T('Acciones y observaciones')}</summary><div class="sec" style="padding-top:10px">${m ? `<div class="row"><div class="seg" role="group" aria-label="${T('Qué anotar')}"><button type="button" data-a="shot-mode" data-v="p" aria-pressed="${mode === 'p'}">${T('Parada')}</button><button type="button" data-a="shot-mode" data-v="g" aria-pressed="${mode === 'g'}">${T('Gol')}</button></div><span class="mute">${plu(n('p'), 'parada')}, ${plu(n('g'), 'gol', 'goles')}</span>${(p.shots || []).length ? `<button type="button" class="link" data-a="shot-undo" data-id="${esc(k)}">${T('Deshacer último')}</button>` : ''}</div><div><div class="net">${ZONES.map((z, i) => { const c = r => (p.shots || []).filter(s => s.z === i && s.r === r).length, g = c('g'), a = c('p'); return `<button type="button" id="z-${esc(k)}-${i}" data-a="shot" data-id="${esc(k)}" data-z="${i}" aria-label="${z}: ${plu(a, 'parada')}, ${plu(g, 'gol', 'goles')}" style="${g ? 'background:var(--hotbg)' : ''}">${a || g ? `<b>${a}/${a + g}</b>` : ''}</button>`; }).join('')}</div><div class="turf"></div></div><p class="small mute">${T('Toca la zona a la que fue el tiro, vista desde el campo. Se muestran paradas sobre tiros.')}</p>` : ''}<div class="fields">${F(`players.${k}.dive`, T('Caídas'), 'number', 'min="0"')}${F(`players.${k}.jump`, T('Saltos'), 'number', 'min="0"')}${F(`players.${k}.kick`, T('Golpeos'), 'number', 'min="0"')}<div class="span">${F(`players.${k}.note`, T('Observación'), 'text', 'maxlength="240"')}</div></div></div></details>` : ''}</div>`;
  }
  // Partidos jugados y puntos de una fila de la clasificación escrita a mano
  const auto3 = (r, k) => k === 'pj' ? (+r.g || 0) + (+r.e || 0) + (+r.p || 0) : k === 'pts' ? 3 * (+r.g || 0) + (+r.e || 0) : 0;
  // Valores calculados dentro de un editor, sin redibujar los campos
  function calc() {
    const D = S.D; if (!D) return; const d = D.d, set = (i, v) => { const e = $(i); if (e) e.textContent = v; };
    if (D.k === 'session') {
      const pl = (d.rpeT || 0) * (d.dur || 0); set('o-plan', pl ? T('{0} UA (RPE {1} por {2} minutos)', nf(pl), d.rpeT, d.dur) : T('indica duración y esfuerzo'));
      const mins = d.ex.reduce((a, e) => a + (+e.min || 0), 0); set('o-min', mins ? T('{0} de {1} min', mins, d.dur || 0) : '');
      const v = asiste(d).map(([k, p]) => { const u = ua(p); set('u-' + k, u == null ? '—' : nf(u)); return u; }).filter(x => x != null); set('o-avg', v.length ? T('Media {0} UA', nf(avg(v))) : '');
    }
    if (D.k === 'league') d.own.table.forEach((r, i) => { for (const k of ['pj', 'pts']) { const e = $(`f-own-table-${i}-${k}`); if (e) e.placeholder = auto3(r, k); } });
    if (D.k === 'eval') BLOCKS.forEach(b => { const v = blockAvg(d, b); set('o-' + b.id, v == null ? '' : nf(v, 1)); });
  }

  // Foto: encuadre 4:5 en un lienzo y guardado como JPEG ligero
  const crop = { img: null, z: 1, x: .5, y: .35 };
  function drawCrop(out) {
    const c = $('crop'); if (!c) return; const g = c.getContext('2d'), W = 400, H = 500;
    if (!crop.img) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, W, H); im.src = S.D.photo || 'data:image/svg+xml,' + encodeURIComponent(jersey(S.D.id || 'n', S.D.d.num).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"').replace(/var\((--\w+)\)/g, (_, v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim())); return; }
    const { img, z } = crop, s = Math.max(W / img.width, H / img.height) * z, w = img.width * s, h = img.height * s;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; g.drawImage(img, (W - w) * crop.x, (H - h) * crop.y, w, h);
    if (out) S.D.photo = c.toDataURL('image/jpeg', .82), S.D.dirty = S.D.newPhoto = true;
  }
  function loadPhoto(file) {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const m = Math.min(1, 1800 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * m; c.height = im.height * m; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); Object.assign(crop, { img: c, z: 1, x: .5, y: .35 }); if (S.D?.k !== 'keeper') return; S.D.photo = 'x'; render(); drawCrop(true); };
    im.onerror = () => { URL.revokeObjectURL(u); toast(T('No se puede leer esta foto. Prueba con un JPG o PNG.')); }; im.src = u;
  }
  // Escudo: quita el fondo liso que toque el borde, recorta, pone contorno blanco si es casi negro y saca sus colores
  function loadLogo(file) {
    const u = URL.createObjectURL(file), im = new Image(), cv = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    im.onerror = () => { URL.revokeObjectURL(u); toast(T('No se puede leer esta imagen. Prueba con un PNG o JPG.')); };
    im.onload = () => {
      URL.revokeObjectURL(u); if (S.D?.k !== 'team') return; const N = 480, iw = im.naturalWidth || 480, ih = im.naturalHeight || 480, k = N / Math.max(iw, ih), W = Math.max(1, Math.round(iw * k)), H = Math.max(1, Math.round(ih * k)), c = cv(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, W, H);
      const I = g.getImageData(0, 0, W, H), p = I.data, at = (x, y) => (y * W + x) * 4, cor = [at(0, 0), at(W - 1, 0), at(0, H - 1), at(W - 1, H - 1)], far = (a, b) => Math.max(...[0, 1, 2].map(q => Math.abs(p[a + q] - p[b + q])));
      if (cor.every(a => p[a + 3] > 240 && far(a, cor[0]) < 18)) { const b = [p[cor[0]], p[cor[0] + 1], p[cor[0] + 2]], seen = new Uint8Array(W * H), st = []; for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1); while (st.length) { const i = st.pop(); if (seen[i]) continue; seen[i] = 1; const a = i * 4, d = Math.max(Math.abs(p[a] - b[0]), Math.abs(p[a + 1] - b[1]), Math.abs(p[a + 2] - b[2])); if (d > 46) continue; p[a + 3] = d < 20 ? 0 : Math.round((d - 20) / 26 * 255); const x = i % W; if (x) st.push(i - 1); if (x < W - 1) st.push(i + 1); if (i >= W) st.push(i - W); if (i < W * (H - 1)) st.push(i + W); } }
      let x0 = W, y0 = H, x1 = 0, y1 = 0, n = 0, dark = 0; const bins = {};
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = at(x, y); if (p[a + 3] < 90) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); n++; const l = .3 * p[a] + .59 * p[a + 1] + .11 * p[a + 2]; if (l < 60) dark++; const b = bins[[0, 1, 2].map(q => p[a + q] >> 5).join()] ??= [0, 0, 0, 0]; b[0]++; for (let q = 0; q < 3; q++) b[q + 1] += p[a + q]; }
      if (!n) return toast(T('No se puede leer esta imagen. Prueba con un PNG o JPG.'));
      g.putImageData(I, 0, 0); const w = x1 - x0 + 1, h = y1 - y0 + 1, o = cv(192), q = o.getContext('2d'), e = dark / n > .55 ? 5 : 0, z = (192 - 2 * e - 2) / Math.max(w, h), box = [(192 - w * z) / 2, (192 - h * z) / 2, w * z, h * z]; q.imageSmoothingQuality = 'high';
      if (e) { const s = cv(192), t = s.getContext('2d'); t.imageSmoothingQuality = 'high'; t.drawImage(c, x0, y0, w, h, ...box); t.globalCompositeOperation = 'source-in'; t.fillStyle = '#fff'; t.fillRect(0, 0, 192, 192); for (let i = 0; i < 24; i++) q.drawImage(s, Math.cos(i * Math.PI / 12) * 4, Math.sin(i * Math.PI / 12) * 4); }
      q.drawImage(c, x0, y0, w, h, ...box);
      const hx = b => '#' + b.slice(1).map(v => Math.round(v / b[0]).toString(16).padStart(2, '0')).join(''), rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), sat = c => Math.max(...rgb(c)) - Math.min(...rgb(c)), top = Object.values(bins).filter(b => b[0] > n * .03).sort((a, b) => b[0] - a[0]).map(hx), main = top.find(c => sat(c) > 60) || top[0], two = top.find(c => Math.max(...rgb(c).map((v, i) => Math.abs(v - rgb(main)[i]))) > 90);
      const d = S.D.d; d.logo = o.toDataURL('image/webp', .9); if (!d.logo.startsWith('data:image/webp')) d.logo = o.toDataURL('image/png'); d.logoc = [main, two].filter(Tema.valid); delete d.colors; touch();
    };
    im.src = u;
  }

  function open(k, id, d, reg) { S.back = location.hash || '#inicio'; S.D = { k, id: id || null, d, reg, dirty: false }; S.parked = null; Object.assign(crop, { img: null, z: 1 }); if (k === 'keeper') S.D.photo = id ? photoOf(id) : null; render(true); }
  function close(to) { S.D = null; crop.img = null; if (to && location.hash !== to) location.hash = to; else render(true); }
  const copy = o => JSON.parse(JSON.stringify(o));
  const roster = t => Object.fromEntries(keepers(t || '').filter(k => k.avail !== 'les' && k.avail !== 'baja').map(k => [k.id, { st: 'p' }]));
  const newSession = (o = {}) => { const teamId = S.team || (teams().length === 1 ? teams()[0].id : ''); return { type: 't', title: '', date: today(), time: '', dur: 60, teamId, md: '', rpeT: 5, tags: [], ex: [], files: [], notes: '', players: roster(teamId), ...o }; };
  // Minutos, series e intensidad de cada tarea quedan vacíos: las fichas originales no los indican
  // Borradores de sesión: a partir de un partido oficial o de una sesión ya guardada
  const teamBy = e => e.tm ? { id: e.tm, ...S.db.teams[e.tm] } : active();
  const fromGame = e => { const t = teamBy(e), m = t && allGames(t).find(m => m.ri === +e.v && m.i === +e.i); return m && newSession({ ...asSession(t, m), md: 'MD', dur: compOf(t.comp.id)?.min || 90, rpeT: 7, players: roster(t.id) }); };
  const draft = id => { const d = copy(S.db.sessions[id]); d.tags ||= []; d.ex ||= []; d.files ||= []; d.players ||= {}; const of = official(d); if (of) { d.gf = of.gf; d.gc = of.gc; d.venue ||= of.venue; } return d; };
  const fromExample = i => { const s = SESSIONS[i - 1]; return { title: s.n, dur: s.dur, rpeT: null, tags: s.tags.slice(), ex: s.ex.map(x => ({ n: x.n, min: null, s: null, r: null, i: '', d: T('{0} Material: {1}.', x.d, x.mat), fig: x.fig })) }; };
  // Al cambiar la duración de golpe (plantilla o tipo de sesión), los minutos que eran los de la sesión entera la siguen. En un partido se quedan por poner
  const setDur = (d, v) => { for (const p of Object.values(d.players)) if (p.min != null && p.min === d.dur) p.min = d.type === 'm' ? null : v; d.dur = v; };
  const fillMin = d => { for (const p of Object.values(d.players)) if (p.st === 'p' && p.min == null && d.type !== 'm') p.min = d.dur || null; };

  async function commit() {
    const { k, d, photo, newPhoto, dropPhoto } = S.D, id = S.D.id || uid();
    for (const i of $('view').querySelectorAll('input,select')) if (!i.checkValidity()) { const c = i.closest('details:not([open])'); if (c) c.open = true; i.reportValidity(); return i.focus(); }
    let to;
    if (k === 'keeper') { if (!d.name?.trim()) return bad('name', T('Escribe el nombre del portero.')); d.name = d.name.trim(); if (!await save('keepers', id, d)) return; S.D.id = id; if (newPhoto && !await save('photos', id, { d: photo })) return; if (dropPhoto && !newPhoto) remove('photos', id); to = '#portero-' + id; }
    if (k === 'team') { if (!d.name?.trim()) return bad('name', T('Pon un nombre al equipo.')); const { ftype, fcat, auto, ...t } = d; if (isOwn(t)) { t.comp = { id: 'otra', name: t.comp.name?.trim() || T('Mi liga'), type: '', cat: '' }; if (t.own?.url && !Liga.url(t.own.url)) return bad('own-url', T('Este enlace no parece completo. Cópialo entero desde el navegador.')); t.own = { games: [], table: [], ...t.own, url: Liga.url(t.own?.url) }; t.rffm ||= t.club?.trim() || t.name.trim(); } t.tint = colorsOf(d); if (!await save('teams', id, t)) return; S.team = id; S.lg = null; pref(); to = '#equipos'; }
    if (k === 'league') {
      const o = d.own, blank = v => v == null || v === ''; if (o.url && !Liga.url(o.url)) return bad('own-url', T('Este enlace no parece completo. Cópialo entero desde el navegador.'));
      for (const g of o.games) for (const c in g) if (typeof g[c] === 'string') g[c] = g[c].trim();
      o.games = o.games.filter(g => g.a && g.b || ['d', 'h', 'x', 'y', 'f', 'j'].some(c => !blank(g[c])) || g.b); const no = o.games.findIndex(g => !g.a || !g.b || g.a === g.b);
      if (no >= 0) { S.D.ed = no; S.D.all = true; render(); return bad(`own-games-${no}-${o.games[no].a ? 'b' : 'a'}`, T('A este partido le falta un equipo.')); }
      o.table = o.table.filter(r => r.n?.trim()).map(r => ({ ...r, n: r.n.trim() })); o.url = Liga.url(o.url); d.rffm = d.rffm?.trim(); const ns = ownNames(d);
      if (ns.length > 1 && !ns.includes(d.rffm)) { render(); return bad('rffm', T('Elige cuál es tu equipo en esta liga.')); }
      d.rffm ||= d.club || d.name; if (!await save('teams', id, d)) return; S.lg = null; to = S.back === '#equipos' ? '#equipos' : '#liga';
    }
    if (k === 'session') { d.ex.forEach(e => { if (e.dib && !e.n?.trim()) e.n = T('Ejercicio'); }); d.ex = d.ex.filter(e => e.n?.trim()); d.title = d.title?.trim() || (d.type === 'm' ? T('Partido') : d.tags.slice(0, 2).map(x => T(x)).join(` ${T('y')} `) || TYPES[d.type]); for (const p of Object.values(d.players)) if (p.st !== 'p') { delete p.rpe; delete p.min; } if (!await save('sessions', id, d)) return; to = '#sesion-' + id; }
    if (k === 'report') {
      Object.values(d.players).forEach(tidy); const kid = [S.D.kid, ...Object.keys(d.players)].find(x => S.db.keepers[x] && hasRep(d.players[x])); if (!kid) { render(); return toast(T('Rellena algo del informe antes de guardar.')); }
      for (const [x, p] of Object.entries(d.players)) if (hasRep(p) && p.min == null) p.min = minLeft(d, x) || null;
      d.title ||= T('Partido'); if (!await save('sessions', id, d)) return; to = `#informe-${id}.${kid}`;
    }
    if (k === 'drill') { d.n = d.n?.trim() || T('Ejercicio'); d.upd = Date.now(); if (!await save('drills', id, d)) return; to = '#ejercicio-' + id; }
    if (k === 'eval') { if (!Object.keys(d.scores).length) return toast(T('Puntúa al menos un criterio antes de guardar.')); if (!await save('evals', id, d)) return; to = '#portero-' + d.keeperId; }
    close(to); toast(S.mode === 'demo' ? T('Guardado en el ejemplo. No se conserva.') : T('Guardado'));
  }
  // Lectura de una liga propia: descarga el enlace si la página lo permite y añade al equipo lo que se haya entendido
  const y0 = () => +season().slice(0, 4);
  async function grab(u) {
    try { const x = await fetch(Liga.source(u), { credentials: 'omit', signal: AbortSignal.timeout?.(15000) }); if (!x.ok) return null; const t = (await x.text()).slice(0, 4e6); return Liga.read(/<(html|table|body|!doctype)/i.test(t.slice(0, 3000)) ? Liga.page(t) : t, y0()); } catch { return null; }
  }
  function take(d, r, D) {
    const o = d.own, m = Liga.merge(o.games, r.games); D.msg = { t: '', l: r.left.slice(0, 5) }; o.games = m.games; if (r.table.length > 1) o.table = r.table;
    const got = [m.add ? plu(m.add, 'partido nuevo', 'partidos nuevos') : '', m.upd ? plu(m.upd, 'partido actualizado', 'partidos actualizados') : '', r.table.length > 1 ? T('clasificación de {0}', plu(r.table.length, 'equipo')) : ''].filter(Boolean), any = r.games.length || r.table.length > 1;
    D.msg.t = got.length ? T('Leído: {0}. Revisa los datos antes de guardar.', got.join(', ')) : any ? T('No hay nada nuevo: ya tenías todos estos datos.') : T('No se ha encontrado ningún partido. Copia la tabla entera, con los dos equipos y la fecha o el resultado en cada línea.');
    if (any && r.left.length) D.msg.t += ` ${r.left.length === 1 ? T('Esta línea no se ha entendido') : T('Estas líneas no se han entendido ({0})', r.left.length)}:`; else if (any) D.msg.l = [];
    const ns = ownNames(d); if (ns.length > 1 && !ns.includes(d.rffm)) { const w = [d.rffm, d.club].filter(Boolean).map(Liga.key), c = ns.filter(n => w.some(x => Liga.key(n) === x || Liga.key(n).includes(x) || x.includes(Liga.key(n)))); d.rffm = c.length === 1 ? c[0] : ''; }
    return any;
  }
  const bad = (f, m) => { toast(m); $('f-' + f)?.focus(); };

  // ───────── Acciones
  function enlaza(o) { const M = catK('mad'); for (const t of Object.values(o.teams)) if (!isOwn(t)) { const c = M?.comps.find(c => c.name === t.comp.name && c.type === t.comp.type), g = c?.groups.find(g => g.name === t.group.name); if (g) { t.comp.id = c.id; t.group.id = g.id; t.season = M.season; } } return o; }
  function demo() { carga('mad'); const o = enlaza(demoData(today(), add)); o.prefs = {}; o.drills = Object.fromEntries(Pizarra.modelos().map((m, i) => ['d' + (i + 1), { n: m.n, d: m.x, tags: m.t, dib: m.d, upd: 9 - i }])); for (const x of Object.values(o.sessions)) for (const e of x.ex) if (e.n === T('Centros laterales') || e.n === 'Centros laterales') e.dib = o.drills.d1.dib; return o; }
  // Del nombre federativo «C.D. EJEMPLO 'B'» propone club y nombre corto, sin pisar lo ya escrito
  const named = d => { const m = d.rffm.match(/^(.*?)\s*['"]([^'"]+)['"]\s*$/), club = m ? m[1] : d.rffm; if (!d.club || d.auto?.club === d.club) d.club = club; const n = [d.comp.cat, m?.[2]].filter(Boolean).join(' '); if (!d.name || d.auto?.name === d.name) d.name = n; d.auto = { club, name: n }; };
  const pick = (accept, fn) => { const p = $('pick'); p.accept = accept; p.value = ''; p.onchange = () => p.files[0] && fn(p.files[0]); p.click(); };
  const touch = () => { S.D.dirty = true; render(); };
  const rep = () => S.D.d.players[S.D.kid].rep ??= {}, shotAt = e => S.D.d.players[S.D.kid].shots[e.i];
  const move = (g, x, y) => { g.x = Math.round(Math.max(3, Math.min(97, x))); g.y = Math.round(Math.max(13, Math.min(95, y))); touch(); };
  const A = {
    team: e => { S.team = e.v; S.lg = null; pref(); render(); },
    fx: e => { const d = fromGame(e); if (!d) return; open('session', null, d); S.D.tpl = S.D.dirty = true; render(true); },
    // Informe de partido: abre el de una sesión (id) o el de un partido oficial que aún no la tiene
    inf: e => { const d = e.id ? S.db.sessions[e.id] && draft(e.id) : fromGame(e); if (!d) return; open('report', e.id, d); if (e.k) A['inf-k']({ id: e.k }); },
    'inf-k': e => { const p = S.D.d.players; if (p[e.id]?.st !== 'p') p[e.id] = { ...p[e.id], st: 'p' }; S.D.kid = e.id; render(); },
    palo: e => { const a = (rep().a ??= {})[e.i] ??= {}, k = e.v.at(-1); a[k] = Math.max(0, (a[k] || 0) + (e.v.length > 1 ? -1 : 1)); touch(); },
    nivel: e => { const r = rep().r ??= {}; r[e.i] = r[e.i] === +e.v ? null : +e.v; touch(); },
    'mom-add': () => { const m = rep().mom; m.push({}); touch(); $(`f-players-${S.D.kid}-rep-mom-${m.length - 1}-min`)?.focus(); },
    'mom-del': e => { rep().mom.splice(e.i, 1); touch(); },
    'mom-s': e => { const m = rep().mom[e.i]; m.s = m.s === e.v ? '' : e.v; touch(); },
    'gol-add': () => { const p = S.D.d.players[S.D.kid]; (p.shots ??= []).push({ z: null, r: 'g' }); touch(); $(`f-players-${S.D.kid}-shots-${p.shots.length - 1}-min`)?.focus(); },
    'gol-del': e => { S.D.d.players[S.D.kid].shots.splice(e.i, 1); touch(); },
    'gol-z': e => { const x = shotAt(e); x.z = x.z === +e.v ? null : +e.v; touch(); },
    'gol-ev': e => { const x = shotAt(e); x.ev = x.ev === e.v ? '' : e.v; touch(); },
    // Con ratón o dedo marca donde se toca; con teclado (sin coordenadas) empieza en el punto de penalti
    desde: (e, ev) => { const x = shotAt(e), b = ev.target.closest('.cancha').getBoundingClientRect(); if (ev.detail) move(x, (ev.clientX - b.left) / b.width * 100, (ev.clientY - b.top) / b.height * 100); else if (x.x == null) move(x, 50, 43); },
    'lg-rffm': () => { S.lg = { reg: S.reg, tab: S.lg.tab, nuevo: true }; render(); }, 'lg-tab': e => { S.lg.tab = e.v; S.lg.r = null; render(); }, 'lg-r': e => { S.lg.r = +e.v; render(); }, 'lg-more': () => { S.lg.more += 5; render(); }, 'lg-mine': () => { const t = active(); if (isOwn(t)) { S.lg = { own: true, tab: S.lg.tab, r: null, more: 3 }; return render(); } S.lg = { reg: Regiones.de(t.comp.id), comp: t.comp.id, group: t.group.id, me: t.rffm, tab: S.lg.tab, nuevo: true }; render(); },
    lhit: e => { const x = teamIxs[S.reg][e.i]; S.lq = ''; pickLeague(x.c.id, x.g.id, x.n); render(); },
    'cal-retry': () => { for (const o of [cal, CATS]) for (const k in o) if (o[k] === 'err') delete o[k]; if (!S.cat) carga(S.reg); if (S.D?.reg) carga(S.D.reg); render(); },
    tint: e => { setColor(+e.i, e.v); render(); }, 'tint-auto': () => { delete S.D.d.colors; touch(); },
    'new-team': () => { const t = active(), k = t?.comp?.id && !isOwn(t) ? Regiones.de(t.comp.id) : Regiones.ultima; carga(k); open('team', null, { name: '', club: '', season: season(), comp: null, group: null, ftype: catK(k)?.comps[0]?.type, fcat: '' }, k); },
    'edit-team': e => { const t = copy(S.db.teams[e.id]), c = compOf(t.comp?.id), k = t.comp?.id && !isOwn(t) ? Regiones.de(t.comp.id) : Regiones.ultima; carga(k); open('team', e.id, { ...t, ftype: c?.type || t.comp?.type || catK(k)?.comps[0]?.type, fcat: c?.cat || t.comp?.cat || '' }, k); },
    ftype: e => { S.D.d.ftype = e.v; S.D.d.fcat = ''; render(); },
    fcat: e => { S.D.d.fcat = e.v; S.D.cq = ''; render(); },
    fcomp: e => { const c = compOf(e.v), d = S.D.d; d.comp = { id: c.id, name: c.name, type: c.type, cat: c.cat }; d.fcat = c.cat; d.rffm = ''; delete d.colors; d.group = c.groups.length === 1 ? { id: c.groups[0].id, name: c.groups[0].name } : null; d.season ||= season(); touch(); },
    fhit: e => { const x = teamIxs[S.D.reg][e.i], d = S.D.d; d.ftype = x.c.type; d.fcat = x.c.cat; d.comp = { id: x.c.id, name: x.c.name, type: x.c.type, cat: x.c.cat }; d.group = { id: x.g.id, name: x.g.name }; d.rffm = x.n; delete d.colors; named(d); S.D.cq = ''; touch(); },
    fother: () => { const d = S.D.d; if (isOwn(d)) return; d.comp = { id: 'otra', name: '', type: '', cat: '' }; d.group = { name: '' }; d.rffm = ''; (d.own ||= {}).url ||= ''; touch(); $('f-comp-name')?.focus(); },
    fown: () => { const d = S.D.d; if (!isOwn(d)) return; d.comp = d.group = null; d.rffm = ''; touch(); },
    logo: () => pick('image/*', loadLogo), 'logo-del': () => { delete S.D.d.logo; delete S.D.d.logoc; touch(); },
    league: e => { const t = copy(S.db.teams[e.id] || {}); if (!isOwn(t)) return; t.own = { url: '', games: [], table: [], ...t.own }; open('league', e.id, t); },
    'own-ed': e => { S.D.ed = +e.i; render(); $(`f-own-games-${e.i}-a`)?.closest('li').scrollIntoView({ block: 'nearest' }); }, 'own-ok': () => { S.D.ed = null; render(); }, 'own-all': e => { S.D.all = !!e.v; render(); }, 'own-more': () => { S.D.more = (S.D.more || 30) + 60; render(); },
    'own-add': () => { const d = S.D.d, l = d.own.games, j = Math.max(0, ...l.filter(g => /^\d+$/.test(g.j) && (g.a === d.rffm || g.b === d.rffm)).map(g => +g.j)); l.push({ j: j ? j + 1 + '' : '', d: '', h: '', a: d.rffm || '', b: '', x: null, y: null, f: '' }); S.D.ed = l.length - 1; touch(); $(`f-own-games-${S.D.ed}-${d.rffm ? 'b' : 'a'}`)?.focus(); },
    'own-del': e => { S.D.d.own.games.splice(e.i, 1); S.D.ed = null; touch(); }, 'own-swap': e => { const g = S.D.d.own.games[e.i];[g.a, g.b, g.x, g.y] = [g.b, g.a, g.y, g.x]; touch(); },
    'own-tadd': () => { const d = S.D.d, l = d.own.table, a = !l.length && ownTable(d); a ? l.push(...a.map(r => ({ n: r[0], pj: r[2], g: r[3], e: r[4], p: r[5], gf: r[6], gc: r[7], pts: r[8] }))) : l.push(...(l.length ? [{ n: '' }] : ownNames(d).length ? ownNames(d).map(n => ({ n })) : [{ n: d.rffm || '' }, { n: '' }])); touch(); if (!a) $(`f-own-table-${l.length - 1}-n`)?.focus(); },
    'own-tdel': e => { S.D.d.own.table.splice(e.i, 1); touch(); }, 'own-tclear': () => { S.D.d.own.table = []; touch(); },
    'own-paste': () => { const D = S.D; if (!D.paste?.trim()) { $('pega').focus(); return toast(T('Pega primero la tabla en el recuadro.')); } if (take(D.d, Liga.read(D.paste, y0()), D)) D.paste = ''; touch(); },
    'own-read': async () => {
      const D = S.D, u = Liga.url(D.d.own.url); if (!u) return bad('own-url', T('Escribe el enlace completo.')); D.busy = 1; render(); const r = await grab(u); D.busy = 0; if (S.D !== D) return;
      if (r) { if (take(D.d, r, D)) { D.d.own.auto = true; D.dirty = true; } } else D.msg = { t: T('Esta página no deja que otras apps lean sus datos, algo habitual en las webs de las federaciones. El enlace se guarda igual. Para traer los partidos, ábrelo, copia la tabla y pégala en el recuadro.') };
      render(); $('own-msg')?.scrollIntoView({ block: 'nearest' });
    },
    'own-sync': async () => { const t = active(), d = copy(S.db.teams[t.id]), m = {}; S.busy = 1; render(); const r = await grab(Liga.url(d.own.url)); S.busy = 0; const ok = r && take(d, r, m); if (ok) await save('teams', t.id, d); render(); toast(r ? m.msg.t : T('No se ha podido leer el enlace. Inténtalo más tarde.')); },
    fgroup: e => { const g = compOf(S.D.d.comp.id).groups.find(g => g.id === e.v); S.D.d.group = { id: g.id, name: g.name }; S.D.d.rffm = ''; delete S.D.d.colors; touch(); },
    'new-keeper': () => open('keeper', null, { name: '', teamId: S.team || (teams().length === 1 ? teams()[0].id : ''), avail: 'ok' }),
    'edit-keeper': e => open('keeper', e.id, copy(S.db.keepers[e.id])),
    'pick-photo': () => pick('image/*', loadPhoto),
    'photo-del': () => { crop.img = null; S.D.photo = null; S.D.newPhoto = false; S.D.dropPhoto = true; touch(); },
    'new-session': () => open('session', null, newSession()),
    'use-ex': e => { open('session', null, newSession(fromExample(e.i))); S.D.tpl = true; S.D.dirty = true; render(true); toast(T('Sesión copiada. Pon la fecha, ajusta lo que quieras y guarda.')); },
    'edit-session': e => { const d = draft(e.id); if (d.date <= today()) fillMin(d); open('session', e.id, d); },
    'dup-session': e => { const s = copy(S.db.sessions[e.id]); open('session', null, newSession({ ...s, date: today(), players: roster(s.teamId), gf: null, gc: null, cond: '' })); S.D.tpl = true; S.D.dirty = true; render(); toast(T('Copia lista. Ajusta la fecha y guarda.')); },
    // Al volver de Partido se recupera el día y la duración que había, si no se han tocado
    stype: e => { const D = S.D, d = D.d, m = e.v === 'm'; if (m === (d.type === 'm')) { d.type = e.v; return touch(); } d.type = e.v; if (m) { D.antes = { md: d.md, dur: d.dur }; d.md = 'MD'; setDur(d, d.dur === 60 ? 90 : d.dur); } else if (D.antes) { if (d.md === 'MD') d.md = D.antes.md; if (d.dur === 90) setDur(d, D.antes.dur); D.antes = null; } touch(); },
    'tpl-ex': e => { const { dur, ...t } = fromExample(e.i); setDur(S.D.d, dur); Object.assign(S.D.d, t); S.D.tpl = true; touch(); },
    tpl: e => { const { n, dur, ...t } = copy(TEMPLATES[e.i]); setDur(S.D.d, dur); Object.assign(S.D.d, t, { title: n }); S.D.tpl = true; touch(); },
    tag: e => { const t = S.D.d.tags, i = t.indexOf(e.v); i < 0 ? t.push(e.v) : t.splice(i, 1); touch(); },
    'ex-add': () => { S.D.d.ex.push({ n: '', min: 10, s: null, r: null, i: 'Media', d: '' }); touch(); $(`f-ex-${S.D.d.ex.length - 1}-n`)?.focus(); },
    'ex-del': e => { S.D.d.ex.splice(e.i, 1); touch(); },
    'ex-up': e => { const x = S.D.d.ex, i = +e.i;[x[i - 1], x[i]] = [x[i], x[i - 1]]; touch(); },
    // Pizarra: un ejercicio de la sesión que se está editando (ex-) o uno guardado aparte (drill-)
    'ex-draw': e => { const D = S.D, x = D.d.ex[e.i]; pizarra(x, D.d.teamId, (dib, n) => { if (S.D !== D) return; x.dib = dib; if (n) x.n = n; touch(); }); },
    'ex-undraw': e => { const x = S.D.d.ex[e.i], v = x.dib, D = S.D; delete x.dib; touch(); toast(T('Dibujo quitado'), T('Deshacer'), () => { x.dib = v; if (S.D === D) touch(); }); },
    'ex-new': () => { const D = S.D; pizarra({}, D.d.teamId, (dib, n, m) => { if (S.D !== D) return; D.d.ex.push({ n: n || T('Ejercicio {0}', D.d.ex.length + 1), min: 10, s: null, r: null, i: 'Media', d: m?.x || '', dib }); touch(); }); },
    'ex-lib': () => { S.D.lib = !S.D.lib; render(); },
    'ex-pick': e => { const x = mios()[e.i]; if (!x) return; S.D.d.ex.push({ n: x.n, min: 10, s: null, r: null, i: 'Media', d: x.d || '', dib: copy(x.dib) }); S.D.lib = false; touch(); toast(T('Ejercicio añadido a la sesión.')); },
    'piz-ver': (e, ev) => Pizarra.ver(ev.target.closest('[data-a]'), +e.i),
    'drill-new': () => pizarra({}, '', async (dib, n, m) => { const id = uid(); if (await save('drills', id, { n: n || T('Ejercicio'), d: m?.x || '', tags: m?.t || [], dib, upd: Date.now() })) { S.D = null; hecho('#ejercicio-' + id); } }),
    'drill-draw': e => { if (S.D?.k === 'drill') { const D = S.D; return pizarra(D.d, '', (dib, n) => { if (S.D !== D) return; D.d.dib = dib; if (n) D.d.n = n; touch(); }); } const d = S.db.drills[e.id]; if (d) pizarra(d, '', async (dib, n) => { if (await save('drills', e.id, { ...S.db.drills[e.id] || d, dib, n: n || d.n, upd: Date.now() })) hecho('#ejercicio-' + e.id); }); },
    'drill-edit': e => { const d = copy(S.db.drills[e.id]); d.tags ||= []; open('drill', e.id, d); },
    'drill-use': e => { const d = S.db.drills[e.id]; if (!d) return; open('session', null, newSession({ title: d.n, tags: (d.tags || []).slice(), ex: [{ n: d.n, min: 15, s: null, r: null, i: 'Media', d: d.d || '', dib: copy(d.dib) }] })); S.D.tpl = S.D.dirty = true; render(true); toast(T('Sesión preparada con este ejercicio. Añade lo que falte y guarda.')); },
    'drill-dup': async e => { const d = copy(S.db.drills[e.id]), id = uid(); d.n = T('{0} (copia)', d.n).slice(0, 100); d.upd = Date.now(); if (await save('drills', id, d)) hecho('#ejercicio-' + id); },
    'drill-png': async e => {
      const d = S.db.drills[e.id]; if (!d) return; try {
        const b = await Pizarra.png(Pizarra.limpia(d.dib), clubDe(active())), n = (d.n.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '-').toLowerCase() || 'ejercicio') + '.png';
        if (comparte()) try { return await navigator.share({ files: [new File([b], n, { type: 'image/png' })], title: d.n }); } catch (x) { if (x?.name === 'AbortError') return; }
        if (S.dl) await dl(n, b); else toast(T('Esta vista no permite descargar.'));
      } catch { toast(T('No se ha podido crear la imagen.')); }
    },
    'p-add': e => { S.D.d.players[e.id] = { st: 'p', min: S.D.d.type === 'm' ? null : S.D.d.dur }; touch(); },
    'shot-mode': e => { S.D.shot = e.v; render(); },
    shot: e => { (S.D.d.players[e.id].shots ??= []).push({ z: +e.z, r: S.D.shot || 'p' }); touch(); },
    'shot-undo': e => { S.D.d.players[e.id].shots.pop(); touch(); },
    'pick-file': () => pick('image/jpeg,image/png,image/webp,image/gif,application/pdf,video/mp4,video/webm', async f => {
      if (f.size > 32 * 1048576) return toast(T('El archivo supera los 32 MB.'));
      const D = S.D; S.busy = 1; render();
      try { const a = await S.assets.upload(f); D.d.files.push({ id: a.id, name: f.name, ct: a.contentType || f.type }); D.dirty = true; } catch (e) { toast(e.code === 'unsupported_type' && e.message ? T(e.message) : T('No se ha podido subir el archivo. Inténtalo de nuevo.')); }
      S.busy = 0; if (S.D === D) render();
    }),
    'file-del': e => { S.D.d.files.splice(e.i, 1); touch(); },
    'new-eval': e => { const k = e.id || keepers()[0]?.id; if (k) open('eval', null, { keeperId: k, date: today(), context: evalsOf(k).length ? 'Seguimiento' : 'Inicial', scores: {}, strong: '', improve: '', goal: '' }); },
    'edit-eval': e => { const d = copy(S.db.evals[e.id]); d.scores ||= {}; open('eval', e.id, d); },
    save: () => { if (S.saving) return; S.saving = true; commit().finally(() => S.saving = false); },
    cancel: () => { const D = S.D, img = { ...crop }; close(); if (D.dirty) toast(T('Cambios descartados'), T('Recuperar'), () => { S.D = D; Object.assign(crop, img); render(true); }); },
    delete: () => {
      if (S.D.k === 'report') {
        const { id, kid } = S.D, old = S.db.sessions[id], d = copy(old), p = d.players[kid]; delete p.rep; for (const x of p.shots || []) for (const c of DET) delete x[c];
        S.D = null; location.hash = '#informes'; render(true);
        return save('sessions', id, d).then(ok => { render(); if (ok) toast(T('Informe borrado'), T('Deshacer'), async () => { await save('sessions', id, old); render(); }); });
      }
      const { k, id } = S.D, l = { keeper: 'keepers', team: 'teams', session: 'sessions', eval: 'evals', drill: 'drills' }[k], to = { keeper: '#porteros', team: '#equipos', session: '#sesiones', drill: '#sesiones', eval: S.back }[k];
      S.D = null; if (location.hash !== to) location.hash = to;
      if (k === 'keeper') return removeKeeper(id);
      remove(l, id, { team: T('Equipo borrado'), session: T('Sesión borrada'), eval: T('Evaluación borrada'), drill: T('Ejercicio borrado') }[k]);
    },
    'ver-liga': e => { S.tab = e.v; if (e.i === 'mi') S.lg = null; location.hash === '#liga' ? render(true) : location.hash = '#liga'; },
    yo: () => { S.go = 'yo'; location.hash === '#ajustes' ? render(true) : location.hash = '#ajustes'; }, idioma: () => { S.go = 'idioma'; location.hash === '#ajustes' ? render(true) : location.hash = '#ajustes'; },
    lang: e => { if (e.v !== Idioma.id) speak(e.v, true); },
    ya: () => { S.go = 'pg-correo2'; location.hash = '#completa'; },
    dto: () => { S.pgOn = ''; Pago.descuenta(() => { render(); if (!Pago.busy && Pago.error) $('pg-descuento')?.focus(); }); },
    'dto-quita': () => { Pago.quita(); render(); $('pg-descuento')?.focus(); },
    'copia-codigo': () => navigator.clipboard.writeText(Pago.acc.codigo).then(() => toast(T('Código copiado.')), () => toast(T('El navegador no permite copiar aquí.'))),
    wk: e => { S.week = +e.v ? S.week + +e.v : 0; render(); },
    type: e => { S.type = e.v; render(); }, more: () => { S.more = (S.more || 40) + 40; render(); },
    // Con «v» entra directamente en ese apartado
    demo: e => { let h = '#' + (e?.v || 'inicio'); if (S.mode !== 'demo') { S.real = { db: S.db, mode: S.mode, team: S.team }; S.db = demo(); S.mode = 'demo'; S.team = 'e1'; S.week = 0; S.tab = h === '#liga' ? 'tab' : ''; S.lg = null; reindex(); }
      if (h === '#informe') { const s = sessions().find(s => goalsOf(s.players?.[repOf(s)] || {}).length); h = s ? `#informe-${s.id}.${repOf(s)}` : '#informes'; } location.hash === h ? render(true) : location.hash = h; },
    'demo-end': () => { S.D = null; S.db = S.real?.db || empty(); S.mode = S.real?.mode || 'none'; S.real = null; S.team = S.db.prefs?.ui?.team || ''; S.week = 0; S.lg = null; reindex(); S.why = ''; location.hash === '#inicio' || !location.hash ? render(true) : location.hash = '#inicio'; },
    'nube-si': async () => { S.nubeK = ''; if (await Nube.activa()) toast(T('Copia automática activada.')); }, 'nube-no': () => Nube.ahora_no(), 'nube-ya': () => Nube.ya(), 'nube-q': () => { S.nubeQ = !S.nubeQ; pintaNube(); },
    'nube-borra': async () => { S.nubeQ = false; toast(await Nube.borra() ? T('Copia borrada. Tu cuaderno sigue en este dispositivo.') : T('No se ha podido borrar. Revisa la conexión y vuelve a intentarlo.')); },
    instala: () => Offline.instala(),
    pasa: () => { const url = accessLink(), c = () => navigator.clipboard.writeText(url).then(() => toast(T('Enlace copiado. Mándatelo y ábrelo en el otro dispositivo.')), () => toast(T('El navegador no permite copiar aquí.'))); navigator.share ? navigator.share({ title: 'GK LAB', url }).catch(e => e.name === 'AbortError' ? 0 : c()) : c(); },
    enlace: () => navigator.clipboard.writeText(Pago.SITIO).then(() => toast(T('Enlace copiado. Pégalo en {0}.', IPH ? 'Safari' : 'Chrome')), () => toast(T('El navegador no permite copiar aquí.'))),
    report: e => {
      const k = { id: e.id, ...S.db.keepers[e.id] }, m = metrics(k.id, today()), [ev] = evalsOf(k.id), sh = shotsOf(k.id), t = S.db.teams[k.teamId];
      const txt = [T('Informe de {0}', k.name), dLong(today()), '', [t?.name, t?.comp?.name, t?.group?.name].filter(Boolean).join(' · '), '', T('Carga de los últimos 7 días: {0} UA', nf(m.acute)), T('Media semanal de 4 semanas: {0} UA', nf(m.chronic)), m.ratio != null ? T('Relación: {0} ({1})', nf(m.ratio, 2), BAND[m.band].toLowerCase()) : '', '', ...(ev ? [T('Evaluación del {0}: {1} de 10', dShort(ev.date), nf(total(ev), 1)), ...BLOCKS.map(b => `  ${b.n}: ${nf(blockAvg(ev, b), 1)}`), ev.strong && T('Puntos fuertes: {0}', ev.strong), ev.improve && T('A mejorar: {0}', ev.improve), ev.goal && T('Objetivo: {0}', ev.goal)] : [T('Sin evaluaciones.')]), sh.m ? '\n' + T('En partido: {0}, {1}, {2}', plu(sh.m, 'partido'), plu(sh.p, 'parada'), plu(sh.g, 'gol encajado', 'goles encajados')) : ''].filter(x => x != null && x !== false).join('\n').replace(/\n{3,}/g, '\n\n');
      navigator.clipboard.writeText(txt).then(() => toast(T('Informe copiado. Pégalo donde quieras.')), () => toast(T('El navegador no permite copiar aquí.')));
    },
    csv: () => { const q = v => { let s = String(v ?? ''); if (typeof v === 'number' && Idioma.id !== 'en') s = s.replace('.', ','); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[;,"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }, rows = [[T('Fecha'), T('Sesión'), T('Tipo'), T('Equipo'), T('Portero'), T('Asistencia'), T('RPE'), T('Minutos'), T('Carga UA'), T('Caídas'), T('Saltos'), T('Golpeos')]]; sessions().forEach(s => Object.entries(s.players || {}).forEach(([k, p]) => S.db.keepers[k] && rows.push([s.date, ttl(s), TYPES[s.type], teamName(s.teamId), S.db.keepers[k].name, STATUS[p.st], p.rpe, p.min, ua(p), p.dive, p.jump, p.kick]))); dl(T('cargas-porteros') + '.csv', '\ufeff' + rows.map(r => r.map(q).join(Idioma.id === 'en' ? ',' : ';')).join('\r\n')); },
    backup: () => { const t = JSON.stringify({ app: 'bajo-palos', v: 1, date: today(), db: S.real?.db || S.db }); S.dl ? dl(`gk-lab-${today()}.json`, t) : navigator.clipboard.writeText(t).then(() => toast(T('Copia en el portapapeles. Pégala en un archivo .json.')), () => toast(T('El navegador no permite copiar aquí.'))); },
    restore: () => pick('application/json,.json', async f => {
      let b; try { b = JSON.parse(await f.text()); if (b.app !== 'bajo-palos') throw 0; } catch { return toast(T('Este archivo no es una copia de GK LAB.')); }
      if (S.mode === 'demo') A['demo-end']();      // lo restaurado va al cuaderno, nunca al ejemplo
      const abre = await Pago.copia(b.db); let n = 0; for (const l of LISTS.slice(0, -1)) for (const [id, d] of Object.entries(b.db?.[l] || {})) if (/^[\w-]{1,60}$/.test(id) && !S.db[l][id] && d && typeof d === 'object' && (!['sessions', 'evals'].includes(l) || /^\d{4}-\d\d-\d\d$/.test(d.date))) { if (!await save(l, id, d)) return render(); n++; }
      const nm = b.db?.prefs?.ui?.name; if (typeof nm === 'string' && nm.trim() && !myName()) { await pref({ name: nm.trim().slice(0, 40) }); n++; }
      render(); toast((n ? plu(n, 'registro restaurado', 'registros restaurados') + '.' : T('No había nada nuevo que restaurar.')) + (abre ? ' ' + T('Versión completa activada.') : ''));
    })
  };
  const pizarra = (x, teamId, listo) => Pizarra.abrir({ dib: x.dib, nombre: x.n || '', club: clubDe(S.db.teams[teamId] || active()), toast, listo });
  const hecho = to => { if (location.hash !== to) location.hash = to; else render(); toast(S.mode === 'demo' ? T('Guardado en el ejemplo. No se conserva.') : T('Guardado')); };
  const dl = (filename, data) => S.dl.save({ filename, data }).then(() => { }, () => toast(T('Descarga cancelada.')));

  // ───────── Render y rutas
  const UP = { sesiones: 'microciclo', cargas: 'porteros', evaluacion: 'porteros', informes: 'equipos' };      // apartados que no están en la barra y a cuál pertenecen
  const paintNav = () => { const n = $('nav'); n._c = closed(); n.setAttribute('aria-label', T('Secciones')); n.innerHTML = NAV.map(([h, l, i]) => `<a href="#${h}">${ic(i)}<span>${l}</span>${h === 'inicio' ? '' : lock()}</a>`).join(''); };
  // Cambia de idioma sin recargar. Lo que se está editando se conserva
  async function speak(l, keep) {
    try { await Idioma.set(l); } catch { return toast(T('No se ha podido cargar el idioma. Revisa la conexión y vuelve a intentarlo.')); }
    words(); paintNav(); $('menu').innerHTML = ''; if (S.mode === 'demo') { S.db = demo(); reindex(); } if (keep) pref({ lang: Idioma.id }); render(); if (keep) document.querySelector('#idioma [aria-pressed=true]')?.focus();
  }
  words(); paintNav();
  // Menú de la cabecera: todo lo que hace la app. En pantallas pequeñas va en la barra de arriba; en las demás, en la esquina derecha del contenido
  function paintMenu(cur) {
    const el = $('menu'); el.hidden = S.mode === 'load'; const k = L('keepers').length, a = (h, i, l, d) => `<a href="#${h}"${h === cur ? ' aria-current="page"' : ''}>${ic(i)}<span><b>${l}</b><small>${d}</small></span>${h === 'completa' ? '' : lock()}</a>`, b = (x, i, l, d, y = '') => `<button type="button" data-a="${x}" ${y}>${ic(i)}<span><b>${l}</b><small>${d}</small></span>${FREE.test(x) ? '' : lock()}</button>`;
    if (!el.firstChild) el.innerHTML = `<summary aria-label="${T('Menú con todos los apartados')}">${ic('menu')}<span>${T('Menú')}</span></summary><div></div>`;
    // Cada apartado es un botón que despliega lo suyo; al abrir uno se cierra el anterior. El contenido se crea al abrir el menú
    const g = (i, t, d, ...x) => `<details class="grp${x.some(y => y.includes('aria-current')) || i === 'set' && cur === 'ajustes' ? ' on' : ''}" name="menu"><summary>${ic(i)}<span><b>${t}</b><small>${d}</small></span>${ic('right')}</summary><div>${x.join('')}</div></details>`;
    el._h = g('cal', T('Planificación'), T('Microciclo y sesiones'), a('microciclo', 'cal', T('Microciclo'), T('La semana de un vistazo')), a('sesiones', 'clip', T('Sesiones'), T('Todas las tuyas y 4 de ejemplo')), b('drill-new', 'pen', T('Pizarra'), T('Dibuja un ejercicio')), b('new-session', 'plus', T('Nueva sesión'), T('Entrenamiento, partido o gimnasio')))
      + g('gk', T('Porteros'), T('Fichas, cargas y evaluación'), a('porteros', 'gk', T('Fichas'), T('Foto, dorsal y datos físicos')), a('cargas', 'load', T('Cargas'), T('Últimos 7 días frente a 4 semanas')), a('evaluacion', 'star', T('Evaluación'), T('Notas por bloques y su evolución')), b('new-keeper', 'plus', T('Añadir portero'), T('Nombre, foto y dorsal')), b('new-eval', 'plus', T('Nueva evaluación'), T('Del 1 al 10 en cada criterio'), k || closed() ? '' : 'disabled'))
      + g('shield', T('Mi equipo'), T('Partidos e informes'), a('equipos', 'shield', T('Equipo'), T('Último partido y próximo')), a('informes', 'doc', T('Informes de partido'), T('La valoración de cada portero')), b('new-team', 'plus', T('Añadir equipo'), T('Búscalo por su club')))
      + g('cup', T('Competición'), T('Resultados y clasificación'), b('ver-liga', 'cup', T('Resultados'), T('Por comunidades y nacionales'), 'data-v="res"'), b('ver-liga', 'cal', T('Próximas jornadas'), T('Fecha, hora y campo'), 'data-v="prox"'), b('ver-liga', 'load', T('Clasificación'), T('Con los escudos del grupo'), 'data-v="tab"'), isOwn(active()) ? b('league', 'plus', T('Añadir partidos'), T('Enlace, tabla o a mano'), `data-id="${esc(active().id)}"`) : '')
      + g('set', T('Ajustes'), T('Tu nombre, idioma y datos'), Pago.on ? a('completa', 'star', T('Versión completa'), Pago.acc ? T('Activada en este dispositivo') : T('{0}, un solo pago', price())) : '', b('yo', 'gk', T('Tu nombre'), T('El del saludo de la portada')), b('idioma', 'globe', T('Idioma'), Object.values(Idioma.list).map(x => x[0]).join(', ')), visita() ? '' : b('backup', 'save', S.dl ? T('Descargar copia de seguridad') : T('Copiar copia de seguridad'), T('Tu cuaderno en un archivo')) + b('restore', 'back', T('Restaurar una copia'), T('Recupera tu cuaderno')), S.mode === 'demo' ? b('demo-end', 'back', T('Salir del ejemplo'), Pago.full ? T('Vuelve a tu cuaderno') : T('Vuelve al inicio')) : !S.D ? b('demo', 'eye', T('Ver el ejemplo'), T('La app con datos inventados')) : '');
    if (el.open) fillMenu();
  }
  const fillMenu = on => { const d = $('menu').lastElementChild, h = on === false ? '' : $('menu')._h; if (d._h !== h) { d._h = h; d.innerHTML = h; } };
  const small = matchMedia('(max-width:820px)'), placeMenu = () => small.matches ? $('nav').before($('menu')) : $('top').append($('menu')); small.addEventListener('change', placeMenu); placeMenu(); $('app').classList.toggle('web', !!WEB);
  // Sale del editor abierto y ofrece recuperar lo que no se haya guardado
  const leave = () => { const D = S.D, img = { ...crop }; S.D = null; crop.img = null; if (D.dirty) toast(T('Has salido sin guardar'), T('Recuperar'), () => { S.D = D; Object.assign(crop, img); render(true); }); };
  function route() {
    const x = page(); return !closed() || [vSettings, vFull, vTerms].includes(x[1]) ? x : x[1] === vHome ? ['inicio', vPitch] : [x[0], () => vFull(x[0])];
  }
  function page() {
    const h = location.hash.slice(1) || 'inicio', id = h.slice(h.indexOf('-') + 1);
    if (h.startsWith('portero-')) return ['porteros', () => vKeeper(id)];
    if (h.startsWith('ejemplo-')) return ['sesiones', () => vExample(id)];
    if (h.startsWith('ejercicio-')) return ['sesiones', () => vDrill(id)];
    if (h.startsWith('informe-')) return ['informes', () => vReport(id)];
    if (h.startsWith('sesion-')) return ['sesiones', () => vSession(id)];
    return { porteros: ['porteros', vKeepers], microciclo: ['microciclo', vMicro], sesiones: ['sesiones', vSessions], cargas: ['cargas', vLoads], evaluacion: ['evaluacion', vEvals], liga: ['liga', vLeague], informes: ['informes', vReports], equipos: ['equipos', vTeams], ajustes: ['ajustes', vSettings], ...(Pago.on ? { completa: ['ajustes', vFull] } : {}), ...(Pago.on && Pago.aqui ? { condiciones: ['ajustes', vTerms] } : {}) }[h] || ['inicio', vHome];
  }
  function render(toTop) {
    const v = $('view'), a = document.activeElement, fid = v.contains(a) ? a.id || null : null, key = v.contains(a) && !fid && a.dataset.a ? [a.dataset.a, a.dataset.v, a.dataset.i, a.dataset.id] : null; let s0, s1; try { s0 = a.selectionStart; s1 = a.selectionEnd; } catch { }
    if (S.team && !S.db.teams[S.team] && S.mode !== 'load') S.team = ''; paint(); paintSwitch();
    const scr = $('main').scrollTop, inner = [...v.querySelectorAll('.opts')].map(o => o.scrollTop);
    if ($('nav')._c !== closed()) paintNav(); const [sec, view] = route(); charts = {}; Pizarra.nuevas(); ro.disconnect();
    const cur = S.D ? { keeper: 'porteros', team: 'equipos', league: S.back === '#liga' ? 'liga' : 'equipos', session: 'sesiones', drill: 'sesiones', report: 'informes', eval: 'evaluacion' }[S.D.k] : sec;
    const up = UP[cur] || cur; document.querySelectorAll('#nav a').forEach(x => x.getAttribute('href') === '#' + up ? x.setAttribute('aria-current', up === cur ? 'page' : 'true') : x.removeAttribute('aria-current')); paintMenu(cur);
    const bar = S.mode === 'demo' ? `<div class="demo${visita() ? ' vis' : ''}"><span>${visita() ? `<i class="lar">${T('Datos de ejemplo inventados. Nada de lo que cambies aquí se guarda.')}</i><i class="cor">${T('Ejemplo. No se guarda nada.')}</i>` : T('Datos de ejemplo inventados. Nada de lo que cambies aquí se guarda.')}</span>${visita() ? `<div>${location.hash === '#completa' ? '' : `<a class="b pri" href="#completa">${T('Conseguirla por {0}', price())}</a>`}${btn('demo-end', T('Salir'))}</div>` : btn('demo-end', T('Volver a mi cuaderno'))}</div>` : S.mode === 'none' ? `<div class="demo"><span>${WEB ? T('Este navegador no deja guardar datos. Prueba fuera de la ventana privada o con otro navegador.') : T('Esta vista no puede guardar datos. Inicia sesión en Claude para usar tu cuaderno.')}</span>${btn('demo', T('Ver el ejemplo'))}</div>` : S.slow ? `<p class="demo">${T('El almacén tarda en responder. Lo que ves puede no estar al día.')}</p>` : '';
    $('bar').innerHTML = bar; v.innerHTML = (S.mode === 'load' ? `<p class="mute">${T('Cargando tu cuaderno…')}</p>` : S.D ? E[S.D.k]() : view());
    v.classList.toggle('ed', !!S.D); if (S.D) { calc(); drawCrop(); }
    v.querySelectorAll('[data-chart]').forEach(e => { draw(e); ro.observe(e); });
    if (toTop === true) { $('main').scrollTop = 0; $('main').focus({ preventScroll: true }); } else {
      $('main').scrollTop = scr; v.querySelectorAll('.opts').forEach((o, i) => o.scrollTop = inner[i] || 0);
      const f = fid ? $(fid) : key ? [...v.querySelectorAll('[data-a]')].find(x => [x.dataset.a, x.dataset.v, x.dataset.i, x.dataset.id].join() === key.join()) : null;
      if (f) { f.focus({ preventScroll: true }); try { if (s0 != null) f.setSelectionRange(s0, s1); } catch { } }
    }
    if (S.go) { const x = $(S.go); if (x) { S.go = ''; x.scrollIntoView({ block: 'center' }); x.focus({ preventScroll: true }); } }
    $('tip').hidden = true;
  }
  addEventListener('hashchange', () => {
    if (S.D?.dirty) { const D = S.D, img = { ...crop }; toast(T('Has salido sin guardar'), T('Recuperar'), () => { S.D = D; Object.assign(crop, img); render(true); }); }
    if (takeLink()) { S.D = null; return render(true); } S.nubeQ = false; S.D = null; S.q = ''; S.lq = ''; S.more = 0; if (location.hash !== '#completa' && location.hash !== '#condiciones') { S.why = ''; S.link = false; Pago.error = Pago.aviso = ''; } render(true);
  });
  document.addEventListener('click', e => {
    if (e.target.closest('#menu > summary')) fillMenu();
    for (const i of ['sw', 'menu']) if (!e.target.closest(`#${i} > summary,.grp > summary`)) $(i).open = false;
    const t = e.target.closest('[data-a]'); if (t && !t.disabled) { e.preventDefault(); if (S.D && t.closest('#menu') && !/^(backup|restore)$/.test(t.dataset.a)) leave(); const d = t.dataset.id != null || t.dataset.v != null || t.dataset.i != null ? { ...t.dataset } : {}; return gate(t.dataset.a) ? undefined : A[t.dataset.a]?.(d, e); }
    const n = e.target.closest('#nav a,#menu a'); if (n && S.D && n.getAttribute('href') === (location.hash || '#inicio')) { leave(); render(true); }
  });
  // Intro en el código de descuento lo aplica, no paga
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pg-descuento') { e.preventDefault(); if (!Pago.busy) A.dto(); } });
  document.addEventListener('submit', e => { e.preventDefault(); const k = { 'pg-compra': 'paga', 'pg-activar': 'activa' }[e.target.id]; if (!k || Pago.busy) return; S.pgOn = k === 'activa' ? 'activar' : ''; Pago[k](() => { if (Pago.aviso === 'hecho') { S.why = ''; toast(T('Versión completa activada.')); if (S.mode === 'demo') { A['demo-end'](); location.hash = '#completa'; } return render(true); } render(); const x = !Pago.busy && { nombre: 'pg-nombre', correo: S.pgOn ? 'pg-correo2' : 'pg-correo', acepto: 'pg-acepto', codigo: 'pg-codigo', descuento: 'pg-descuento', usado: 'pg-descuento' }[Pago.error]; if (x && $(x)) { $(x).setAttribute('aria-invalid', 'true'); $(x).focus(); } }); });
  $('menu').addEventListener('toggle', e => { if (!e.target.open) fillMenu(false); });
  document.addEventListener('toggle', e => { if (e.target.dataset?.k && S.D) (S.D.open ??= {})[e.target.dataset.k] = e.target.open; }, true);
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.pg) { Pago.f[t.dataset.pg] = t.type === 'checkbox' ? t.checked : t.value; return; }
    if (t.id === 'fq') { S.q = t.value; return render(); }
    if (t.id === 'lq') { S.lq = t.value; return render(); }
    if (t.id === 'cq') { S.D.cq = t.value; return render(); }
    if (t.id === 'pega') { S.D.paste = t.value; return; }
    if (t.id === 'zoom') { crop.z = +t.value; return drawCrop(true); }
    if (!S.D) return;
    if (t.dataset.kc) { setColor(+t.dataset.kc, t.value); return paint(); }
    if (t.dataset.c) { S.D.d.scores[t.dataset.c] = +t.value; S.D.dirty = true; $('r-' + t.dataset.c).querySelectorAll('label').forEach((l, i) => { l.classList.toggle('on', i < t.value); l.classList.toggle('top', i === t.value - 1); }); return calc(); }
    if (t.dataset.f) {
      const f = t.dataset.f, d = S.D.d, old = d.dur; put(d, f, 'n' in t.dataset ? (t.value === '' ? null : +t.value) : t.value); S.D.dirty = true;
      if (f === 'dur' && d.type !== 'm') for (const [k, p] of Object.entries(d.players)) if (p.st === 'p' && (p.min == null || p.min === old)) { p.min = d.dur; const i = $(`f-players-${k}-min`); if (i) i.value = d.dur ?? ''; }
      if (/^players\..+\.rpe$/.test(f)) { const k = f.split('.')[1]; if (d.players[k].min == null && d.dur && d.type !== 'm') { d.players[k].min = d.dur; const i = $(`f-players-${k}-min`); if (i) i.value = d.dur; } }
      if (f === 'num' && !crop.img && !S.D.photo) drawCrop();
      calc();
    }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.kc && S.D) return render();
    if (t.id === 'lg-reg') { S.lq = ''; S.lg = { reg: t.value, tab: S.lg?.tab, nuevo: true }; Regiones.guarda(t.value); return render(); }
    if (t.id === 'f-reg') { const d = S.D.d; if (t.value.startsWith('-')) return A.fother(); S.D.reg = t.value; S.D.cq = ''; Regiones.guarda(t.value); carga(t.value); if (d.comp) { d.comp = d.group = null; d.rffm = ''; delete d.colors; } d.ftype = catK(t.value)?.comps[0]?.type; d.fcat = ''; return touch(); }
    if (t.id === 'lg-round') { S.lg.r = +t.value; return render(); }
    if (/^lg-(ty|cat|comp|group)$/.test(t.id)) {
      const C = S.cat.comps, c = compOf(S.lg.comp);
      if (t.id === 'lg-group') pickLeague(c.id, t.value); else if (t.id === 'lg-comp') pickLeague(t.value);
      else { const l = C.filter(x => t.id === 'lg-ty' ? x.type === t.value : x.type === c.type && x.cat === t.value); pickLeague((l.find(x => x.cat === c.cat) || l[0]).id); }
      return render();
    }
    if (t.id === 'yo') { return pref({ name: t.value.trim() || undefined }).then(ok => { if (ok) toast(S.mode === 'demo' ? T('Guardado en el ejemplo. No se conserva.') : T('Guardado')); render(); }); }
    if (t.id === 'fasof') { S.asof = t.value > today() ? '' : t.value; return render(); }
    if (!S.D) return;
    if ('r' in t.dataset) return render();
    if (S.D.k === 'session' && t.dataset.f === 'teamId') { const used = Object.values(S.D.d.players).some(p => p.rpe != null || p.shots?.length); if (!used) { S.D.d.players = roster(t.value); if (S.D.d.date <= today()) fillMin(S.D.d); } return render(); }
    if (S.D.k === 'eval' && (t.dataset.f === 'keeperId' || t.dataset.f === 'date')) return render();
    if (S.D.k === 'league') { if (t.id === 'f-rffm' && t.tagName === 'SELECT') render(); return; }
    if (t.dataset.f === 'rffm') { delete S.D.d.colors; if (t.value) named(S.D.d); render(); }
  });
  document.addEventListener('keydown', e => { const c = S.D && e.target.closest?.('button.cancha'), m = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (c && m) { e.preventDefault(); const x = shotAt({ i: c.dataset.i }); move(x, (x.x ?? 50) + m[0], (x.y ?? 43) + m[1]); } if (e.key === 'Escape') for (const i of ['sw', 'menu']) if ($(i).open) { $(i).open = false; $(i).firstElementChild.focus(); } if ((e.metaKey || e.ctrlKey) && e.key === 's' && S.D) { e.preventDefault(); A.save(); } });
  let drag = null;
  document.addEventListener('pointerdown', e => { if (e.target.id === 'crop' && crop.img) { drag = { x: e.clientX, y: e.clientY, cx: crop.x, cy: crop.y }; e.target.setPointerCapture(e.pointerId); } });
  document.addEventListener('pointermove', e => {
    if (drag) { const c = $('crop'), k = 400 / c.clientWidth, s = Math.max(400 / crop.img.width, 500 / crop.img.height) * crop.z, rx = 400 - crop.img.width * s, ry = 500 - crop.img.height * s, cl = v => Math.max(0, Math.min(1, v)); if (rx < -1) crop.x = cl(drag.cx + (e.clientX - drag.x) * k / rx); if (ry < -1) crop.y = cl(drag.cy + (e.clientY - drag.y) * k / ry); return drawCrop(); }
    tip(e.target.closest?.('[data-t]'), e.clientX, e.clientY);
  });
  document.addEventListener('pointerup', () => { if (drag) { drag = null; drawCrop(true); } });
  document.addEventListener('focusin', e => { const t = e.target.closest('[data-t]'); if (t) { const r = t.getBoundingClientRect(); tip(t, r.x + r.width / 2, r.y + 20); } else $('tip').hidden = true; });
  function tip(t, x, y) { const el = $('tip'); if (!t) return el.hidden = true; el.firstChild.textContent = t.dataset.t; el.lastChild.textContent = t.dataset.s || ''; el.hidden = false; const w = el.offsetWidth, h = el.offsetHeight; el.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; el.style.top = (y - h - 14 < 8 ? y + 20 : y - h - 14) + 'px'; }

  // ───────── Arranque
  async function connect() {
    const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
    use('downloads').then(d => { S.dl = d; d && !S.D && render(); }); use('assets').then(a => { S.assets = a; a && render(); });
    const [d, user] = await Promise.all([use('db'), use('user')]), me = d && user ? await user.id() : null; if (me) await Pago.cuenta(me);
    // Solo el nombre de pila, y solo en pantalla: el de la cuenta puede cambiar y no se guarda
    Promise.resolve(user?.name?.()).catch(() => '').then(n => { S.who = String(n || '').trim().split(/\s+/)[0]; S.whoOk = true; if (S.mode !== 'load' && !S.D) render(); });
    const real = (mode, o) => { if (S.real) { S.real.mode = mode; if (o) S.real.db = o; } else { S.mode = mode; if (o) S.db = o; } };
    if (!d || !me) { real('none'); return render(); }
    db = d; base = `data/users/${me}/lists`;
    const store = empty(), got = new Set(), timer = setTimeout(() => { S.slow = true; if (S.mode === 'load') S.mode = 'cloud', S.db = store; if (!S.D) render(); }, 10000);
    let q = 0;
    const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { reindex(); if (!S.D) render(); }); };
    LISTS.forEach(l => db.collection(`${base}/${l}`).onSnapshot(sn => {
      const o = Object.fromEntries(sn.docs.map(x => [x.id, x.data()])); store[l] = o; if (l === 'prefs' && !S.chosen && S.mode !== 'demo' && o.ui) { S.team = String(o.ui.team || ''); if (Idioma.list[o.ui.lang] && !Idioma.saved() && o.ui.lang !== Idioma.id) speak(o.ui.lang); } if (!sn.metadata.fromCache) got.add(l);
      if (got.size === LISTS.length) { clearTimeout(timer); S.slow = false; }
      if (S.mode === 'demo') { S.real.db = { ...S.real.db, [l]: o }; if (got.size === LISTS.length) S.real.mode = 'cloud'; return; }
      S.db = { ...S.db, [l]: o }; if (S.mode === 'load' && (got.size === LISTS.length)) S.mode = 'cloud'; later();
    }, e => { clearTimeout(timer); real('none'); toast(ERR[e.code] || T('No se puede leer tu cuaderno ahora mismo.')); render(); }));
  }
  function start(h) {
    h = h || {}; let c = null; try { c = JSON.parse(localStorage.getItem('bp-colores')); } catch { } Tema.apply(Array.isArray(c) ? c : null);
    if (h.team) S.team = h.team, S.chosen = true;
    if (h.demo) { S.real = { db: empty(), mode: 'load' }; S.db = demo(); S.mode = 'demo'; reindex(); }
    if (h.D) S.D = h.D;
    window.claude?.hot?.snapshot(() => ({ D: S.D, team: S.team, demo: S.mode === 'demo' }));
    mira(Regiones.ultima);
    // Con otro idioma elegido se espera a sus textos, para no enseñar antes la app en español
    const l = Idioma.saved(), go = () => {
      takeLink(); render(); const ocupado = () => !!S.D, red = connect(), avisar = n => toast(T('Tu cuaderno está aquí: {0}.', plu(n, 'registro recuperado', 'registros recuperados')));
      Pago.alEntrar = () => { S.link = false; Nube.mira(); Offline.mira(); }; Pago.start(Pago.pinta = () => { if (!S.D) render(); });
      red.finally(() => { Nube.start({ pinta: pintaNube, ocupado, avisar }); Offline.start({ pinta: () => { if (!S.D && /^#(ajustes|completa)$/.test(location.hash)) render(); }, ocupado, nueva: () => toast(T('Hay una versión nueva de la app.'), T('Actualizar'), () => Offline.actualiza()) }); });
    };
    l && l !== 'es' ? Promise.race([speak(l), new Promise(r => setTimeout(r, 4000))]).then(go) : go();
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
