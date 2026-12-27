// Resultados del Madrid CFF A (Primera Infantil, Grupo 9) con los datos y el diseño de Marcador Madrid: los colores son los de madrid/app.css.
// La temporada, la liga y el grupo están en DATA y GROUP. Al empezar otra temporada hay que cambiarlos, y los equipos de TEAMS.
const APP = "https://gklab27.github.io/app-de-entrenamiento-para-porteros/madrid/", DATA = APP + "datos/c/26737828.json", GROUP = "26737837";
const LEAGUE_GROUP = "Primera Infantil · Grupo 9", RECENT = 15, TEN = 600000;
// id de la RFFM: [hasta 8 letras, nombre medio, nombre, número del escudo en madrid/img/escudos, color de fondo de su escudo («tonos» de indice.json)]
const TEAMS = {
  7620493: ["MCFF A", "Madrid CFF", "Madrid CFF A", 396, "#581529"],
  238: ["Vallecas", "Vallecas A", "Vallecas CF A", 22, "#1C324F"],
  2059: ["CDV A", "CD Vallecas", "CD Vallecas A", 435, "#591618"],
  528: ["Águilas", "Águilas A", "Águilas Moratalaz A", 332, "#0F3C11"],
  744: ["Eugenia", "Eugenia A", "Santa Eugenia A", 30, "#013C23"],
  17152605: ["Innova", "Innova A", "Innova Moratalaz A", 34, "#591618"],
  1712: ["Pilar", "Pilar A", "Sta. Mª del Pilar A", 349, "#02364F"],
  334253: ["Rayo E", "Rayo E", "Rayo Vallecano E", 0, "#591617"],
  4923151: ["Sureste", "Sureste C", "Parque Sureste C", 1, "#113060"],
  21430546: ["Retiro", "Retiro Sur B", "Retiro Sur B", 330, "#591618"],
  21695578: ["Fénix", "Fénix A", "Academia Fénix A", 32, "#382654"],
  847058: ["EDM D", "Moratalaz D", "ED Moratalaz D", 29, "#2F2760"],
  1557: ["Tajamar", "Tajamar A", "Tajamar A", 357, "#2A2E34"],
  24017671: ["S. Maris", "S. Maris B", "Stella Maris B", 359, "#03364E"],
  334218: ["Vergara", "Vergara C", "Chamartín Vergara C", 190, "#463317"],
  8961520: ["Arganda", "Arganda C", "AD Arganda C", 2, "#591618"],
};
const wide15 = n => (n[2].length > 15 ? n[1] : n[2]);   // el nombre entero si cabe
const teamOf = id => TEAMS[id] ?? ["Rival", "Rival", "Rival", null, "#272E35"];
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, W1 = "#FFFFFF";
const PAGE = P("#FFFFFF", "#08161D"), STRIP = P("#ECEEEF", "#10252E"), RULE = P("#E7EAEB", "#132A34"), INK = P("#0A1D26", "#EEF3F5"), MUTED = P("#52606A", "#A4B4BB"), OWN = P("#E7F1FA", "#0C2C47"), UP = P("#0D7F45", "#3ECB84"), DOWN = P("#D3143D", "#FF7189");
const NIGHT = "#0B1014", SOFT = "#AAB6BD", LOST = "#84919A", DASH = "#5D6B74";      // la tarjeta de partido es oscura siempre, como en la app
const RESULT = [["G", "Ganado", P("#0D7F45", "#117A45")], ["E", "Empatado", P("#A96300", "#A05E00")], ["P", "Perdido", P("#D3143D", "#C5123A")]], score = g => g.gl + "–" + g.gv;
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o }), second = (s, font = 13, o = {}) => t(s, font, "regular", { color: MUTED, ...o });
const short = day => sayDay(day, "es-ES", { day: "numeric", month: "short" }).replace("sept", "sep");

// Lo que se pinta: los partidos del equipo elegido, el último primero
const idOf = ctx => { const { option } = settingsOf(ctx); return Object.keys(TEAMS).find(k => TEAMS[k][2] === option) ?? "7620493"; };
const view = ctx => {
  const id = idOf(ctx), today = dayOf(ctx.now, "Europe/Madrid");
  const games = ctx.state.games.filter(g => g[1] === id || g[2] === id).map(([j, l, v, gl, gv, d, h, acta]) => {
    const home = l === id, a = home ? gl : gv, b = home ? gv : gl;
    return { j, l, v, gl, gv, a, b, rival: home ? v : l, day: d ? dayAt(2000 + +d.slice(0, 2), +d.slice(2, 4), +d.slice(4)) : NaN, done: gl != null && gv != null, key: d + (h || ""), r: a > b ? 0 : a < b ? 2 : 1, url: APP + "#partido/" + GROUP + "/" + acta };
  });
  const played = games.filter(g => g.done).sort((x, y) => (x.key < y.key ? 1 : -1)), row = ctx.state.table.findIndex(r => r[0] === id);
  return { id, team: teamOf(id), games, played: played.slice(0, RECENT), last: played[0], place: row < 0 ? "" : row + 1 + ".º", sum: ctx.state.table[row], today };
};
// Las páginas de la lista las lleva el widget, y no List, para no pasar de 8 escudos por tamaño. A los 10 minutos vuelve sola a los más recientes
const perPage = f => (f === "medium" ? 2 : 3), listOf = (v, f) => (f === "medium" ? v.played : v.played.slice(1)), pageKey = ctx => ctx.family + ":" + idOf(ctx);
const pageOf = (ctx, n) => { const p = ctx.state.pages?.[pageKey(ctx)]; return p && p.until > ctx.now ? Math.min(p.n, n - 1) : 0; };

const crest = (id, s) => { const n = teamOf(id); return n[3] == null ? Icon("shield", { font: s * 0.8, color: SOFT, width: s, height: s, label: n[2] }) : Image(APP + "img/escudos/" + n[3] + ".webp", { mode: "fit", media: true, width: s, height: s, label: "Escudo de " + n[2] }); };
const fade = g => ({ linear: [teamOf(g.l)[4], NIGHT, teamOf(g.v)[4]], from: "leading", to: "trailing" });
// El marcador grande: la cifra del que pierde, más apagada
const long = g => Math.max(g.gl, g.gv) > 9;
const goals = (g, w, h = 58, size = long(g) ? 34 : 48) => { const gap = long(g) ? 2 : 6, n = (x, y, side) => t(x, size, "bold", { color: x < y ? LOST : W1, fontWidth: "condensed", width: (w - 18 - 2 * gap) / 2, frameAlign: side, contentTransition: "numericText", accentable: true });
  return HStack({ spacing: gap, height: h }, n(g.gl, g.gv, "trailing"), Text("–", { font: 20, weight: "semibold", color: DASH, width: 18 }), n(g.gv, g.gl, "leading")); };
// La tarjeta de partido: cada equipo entra por su lado con el color de su escudo
const card = (v, g, w, h, s = 50) => { const mid = long(g) ? 104 : 96, top = Math.max(58, s), side = id => VStack({ spacing: 6, width: (w - 40 - mid) / 2 }, HStack({ height: top }, crest(id, s)), t(teamOf(id)[2], 15, "bold", { color: W1, lineLimit: 2, textAlign: "center", height: 40, frameAlign: "top" }));
  return ZStack({ width: w, height: h, background: fade(g) }, Link(g.url, VStack({ spacing: 0, width: w - 16, height: h - 16, padding: { horizontal: 12, top: 12, bottom: 4 } }, HStack({ spacing: 8 }, t(LEAGUE_GROUP, 15, "semibold", { color: W1, ...LEFT }), t("Jornada " + g.j, 15, "regular", { color: SOFT })), Spacer({ minLength: 0 }),
    HStack({ spacing: 0, align: "top" }, side(g.l), VStack({ spacing: 6, width: mid }, goals(g, mid, top), t(short(g.day), 15, "regular", { color: SOFT })), side(g.v))))); };
const box = (g, o) => { const [letter, word, fill] = RESULT[g.r]; return t(letter, 13, "bold", { color: W1, background: fill, cornerRadius: 4, width: 24, height: 24, label: word, ...o }); };
// Una fila de la app: la fecha, los dos equipos uno encima del otro, sus goles y la casilla del resultado
const row = (v, g, w, h, rule) => { const line = (id, x, y) => { const own = id === v.id, bold = x > y ? "bold" : "regular";
    return HStack({ spacing: 8, height: 18, padding: { leading: 4, trailing: 12 }, ...(own ? { background: OWN, cornerRadius: 4 } : {}) }, crest(id, 18), t(teamOf(id)[2], 13, bold, LEFT), t(x, 13, "bold", { width: 20, frameAlign: "trailing", monospacedDigit: true })); };
  return Link(g.url, VStack({ spacing: 0, width: w, height: h }, Rectangle({ fill: RULE, width: w, height: 1, opacity: rule ? 1 : 0 }), HStack({ spacing: 10, height: h - 1 }, second(short(g.day), 13, { width: 44, frameAlign: "leading" }), VStack({ spacing: 2, ...LEFT }, line(g.l, g.gl, g.gv), line(g.v, g.gv, g.gl)), box(g)))); };

// Goles de cada jornada: los marcados suben y los encajados bajan. Un punto pálido es una jornada sin jugar
const chart = (v, w, h) => {
  const n = Math.max(1, ...v.games.map(g => g.j)), done = v.games.filter(g => g.done), up = Math.max(3, ...done.map(g => g.a)), down = Math.max(3, ...done.map(g => g.b)), unit = (h - 14) / (up + down), base = 5 + up * unit;
  const x = g => (g.j - 0.5) / n, bar = Math.min(8, w / n - 3), stick = (g, from, to) => [["M", x(g), from / h], ["L", x(g), to / h]], paint = (color, d) => Path({ d, stroke: color, lineWidth: bar, lineCap: "round", width: w, height: h });
  return ZStack({ width: w, height: h, label: "Goles marcados y encajados en cada jornada" },
    paint({ color: MUTED, opacity: 0.3 }, v.games.filter(g => !g.done).flatMap(g => stick(g, base, base + 0.1))),
    paint(DOWN, done.filter(g => g.b).flatMap(g => stick(g, base, base + g.b * unit))),
    paint(UP, done.flatMap(g => stick(g, base - (g.a ? g.a * unit : 0), base))));
};

widget = {
  layout: 2,
  settings: { option: { title: "Equipo", type: "list", choices: Object.values(TEAMS).map(x => x[2]), default: "Madrid CFF A" } },
  initialState: { games: [], table: [], pages: {} }, refreshMinutes: 60,
  async load(ctx) {
    const r = await fetch(DATA);
    if (!r.ok) throw new Error("HTTP " + r.status + " para la liga: " + (await r.text()).slice(0, 200));
    const g = (await r.json())?.g?.[GROUP];
    if (!Array.isArray(g?.r)) throw new Error("La liga llega con otro formato");
    // partido: [jornada, local, visitante, goles, goles, AAMMDD, hora, acta]. tabla: [equipo, jugados, a favor, en contra, puntos]
    ctx.state.games = g.r.flatMap(j => j[2].map(m => [j[4], String(m[0]), String(m[1]), m[2], m[3], m[4], m[5], m[7]]));
    ctx.state.table = (g.t ?? []).map(x => [String(x[0]), x[1], x[5], x[6], x[7]]);
  },
  timeline(ctx) { return [...Object.values(ctx.state.pages ?? {}).filter(p => p.until > ctx.now).map(p => ({ at: p.until + 1000, state: {} })), ...midnights(ctx.now)].sort((x, y) => x.at - y.at); },
  relevantNow(ctx) { const v = view(ctx); return v.games.some(g => g.day === v.today); },   // los días de partido
  leftOut: { small: ["refresh", "page"] },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
    page(ctx, args) { const f = ctx.family, n = Math.ceil(listOf(view(ctx), f).length / perPage(f)), to = Math.max(0, Math.min(n - 1, pageOf(ctx, n) + (args?.by ?? 1))); ctx.state.pages = { ...ctx.state.pages, [pageKey(ctx)]: { n: to, until: ctx.now + TEN } }; },
  },
  render(ctx) {
    const f = ctx.family, wide = f === "extraWide", small = f === "small", medium = f === "medium", w = ctx.width, h = ctx.height, v = view(ctx), g = v.last;
    const root = { containerBackground: { linear: [PAGE, PAGE] }, tint: DOWN, color: INK, fullBleed: true, padding: 0, spacing: 0, ...FULL };
    const tool = (icon, label, action, args, hidden) => Button({ action, args, hidden }, Icon(icon, { label, font: 17, weight: "semibold", color: MUTED, width: 32, height: 32, frameAlign: "trailing", opacity: hidden ? 0.35 : 1 }));
    if (!g) { const say = t(ctx.loadError ? "Sin datos ahora" : ctx.state.games.length ? "Aún sin jugar" : "Un momento", 15, "regular", { color: SOFT }), name = t(v.team[2], 17, "bold", { color: W1, lineLimit: 2 }), again = tool("arrow-clockwise", "Actualizar", "refresh");
      const dark = { ...root, containerBackground: { linear: [v.team[4], NIGHT], from: "leading", to: "trailing" }, color: W1, padding: 20 };
      if (small) return VStack({ ...dark, spacing: 8 }, crest(v.id, 84), say);
      if (medium) return HStack({ ...dark, spacing: 16 }, crest(v.id, 96), VStack({ align: "leading", spacing: 6, ...LEFT }, name, t("Primera Infantil", 15, "regular", { color: SOFT }), say), again);
      return VStack({ ...dark, spacing: 12 }, HStack({ height: 32 }, t(LEAGUE_GROUP, 15, "semibold", { color: W1, ...LEFT }), again), Spacer({ minLength: 0 }), crest(v.id, 150), name, say, Spacer({ minLength: 0 })); }
    // Pequeño: solo los escudos y el resultado
    if (small) return VStack({ ...root, containerBackground: fade(g), color: W1 }, Link(g.url, VStack({ spacing: 4, width: w - 16, height: h - 16 }, HStack({ spacing: 14 }, crest(g.l, 56), crest(g.v, 56)), goals(g, 138, 58, 48))));
    const all = listOf(v, f), per = perPage(f), n = Math.max(1, Math.ceil(all.length / per)), p = pageOf(ctx, n), from = Math.max(0, Math.min(p * per, all.length - per));   // la última página se llena con los anteriores
    const tools = [tool("caret-left", "Más recientes", "page", { by: -1 }, p === 0), tool("caret-right", "Anteriores", "page", { by: 1 }, p >= n - 1), tool("arrow-clockwise", "Actualizar", "refresh")];
    // La tira gris de la app y su pestaña con la raya roja debajo, con las flechas de las páginas y Actualizar
    const strip = (sw, title) => HStack({ spacing: 8, width: sw, height: 36, background: STRIP, padding: { horizontal: 20 } }, t(title, 13, "bold", { color: MUTED, ...LEFT }), tools);
    const tab = (title, tw) => HStack({ spacing: 8, height: 32 }, VStack({ align: "leading", spacing: 0, height: 32, ...LEFT }, t(title, 13, "bold", { height: 29, width: tw, frameAlign: "leading" }), Rectangle({ fill: DOWN, width: tw, height: 3 })), tools);
    const rows = (rw, rh) => List({ id: "results", spacing: 0 }, all.slice(from, from + per).map((g, i) => row(v, g, rw, rh, i)));
    if (medium) return VStack({ ...root, padding: { horizontal: 20, top: 16, bottom: 20 } }, tab(LEAGUE_GROUP, 172), VStack({ height: h - 68 }, rows(w - 40, (h - 68) / 2)));
    // La cabecera del equipo en la app: puesto, puntos, goles y los 5 últimos
    const fact = (k, x) => HStack({ spacing: 4 }, second(k, 15), t(x, 15, "bold"));
    const facts = v.sum ? [HStack({ spacing: 12 }, fact("Puesto", v.place), fact("Puntos", v.sum[4]), fact("Goles", v.sum[2] + ":" + v.sum[3])), HStack({ spacing: 4 }, v.played.slice(0, 5).reverse().map(g => box(g)))] : [];
    const season = (cw, ch) => VStack({ spacing: 4 }, chart(v, cw, ch), HStack({ spacing: 8 }, second("J1"), second("Goles por jornada", 13, { maxWidth: "infinity" }), second("J" + Math.max(...v.games.map(g => g.j)))));
    if (wide) { const a = Math.floor(w / 2), b = w - a - 40; return HStack({ ...root, align: "top" }, VStack({ spacing: 0, width: a, height: h }, card(v, g, a, 200, 72), VStack({ align: "leading", spacing: 12, padding: 20, ...FULL, frameAlign: "leading" }, t(v.team[2], 20, "bold"), facts)),
      VStack({ spacing: 0, width: w - a, height: h, padding: { horizontal: 20, top: 16, bottom: 20 } }, tab("Anteriores", 74), VStack({ height: 150 }, rows(b, 50)), Spacer({ minLength: 0 }), season(b, 110))); }
    const list = [strip(w, "Anteriores"), VStack({ height: 150, margin: { top: 4 } }, rows(w - 40, 50))];
    if (f === "extraLarge") return VStack(root, card(v, g, w, 156), list, VStack({ align: "leading", spacing: 10, padding: { horizontal: 20, top: 14, bottom: 20 }, ...FULL }, facts, Spacer({ minLength: 0 }), season(w - 40, 80)));
    return VStack(root, card(v, g, w, 156), list, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx), g = v.last; return VStack({ spacing: 0 }, Text(v.team[0], { font: 11, weight: "semibold", lineLimit: 1, minScale: 0.6 }), Text(g ? score(g) : "–", { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const v = view(ctx), g = v.last; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(wide15(v.team), { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(g ? score(g) + " " + teamOf(g.rival)[1] : "Primera Infantil", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(g ? RESULT[g.r][1] + " · " + short(g.day) : "Sin resultados", { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => { const v = view(ctx), g = v.last; return Text(v.team[0] + (g ? ": " + RESULT[g.r][1].toLowerCase() + " " + score(g) : ": sin resultados")); },
  },
};
