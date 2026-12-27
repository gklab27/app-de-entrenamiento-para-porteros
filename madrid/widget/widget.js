// Resultados del Madrid CFF A (Primera Infantil, Grupo 9) con los datos que publica Marcador Madrid.
// La temporada, la liga y el grupo están en DATA y GROUP. Al empezar otra temporada hay que cambiarlos, y los equipos de TEAMS.
const APP = "https://gklab27.github.io/app-de-entrenamiento-para-porteros/madrid/", DATA = APP + "datos/c/26737828.json", GROUP = "26737837";
const LEAGUE_GROUP = "Primera Infantil · Grupo 9", RECENT = 15;
// id de la RFFM: [hasta 8 letras, nombre medio, nombre, número del escudo en madrid/img/escudos]
const TEAMS = {
  7620493: ["MCFF A", "Madrid CFF", "Madrid CFF A", 396],
  238: ["Vallecas", "Vallecas A", "Vallecas CF A", 22],
  2059: ["CDV A", "CD Vallecas", "CD Vallecas A", 435],
  528: ["Águilas", "Águilas A", "Águilas Moratalaz A", 332],
  744: ["Eugenia", "Eugenia A", "Santa Eugenia A", 30],
  17152605: ["Innova", "Innova A", "Innova Moratalaz A", 34],
  1712: ["Pilar", "Pilar A", "Sta. Mª del Pilar A", 349],
  334253: ["Rayo E", "Rayo E", "Rayo Vallecano E", 0],
  4923151: ["Sureste", "Sureste C", "Parque Sureste C", 1],
  21430546: ["Retiro", "Retiro Sur B", "Retiro Sur B", 330],
  21695578: ["Fénix", "Fénix A", "Academia Fénix A", 32],
  847058: ["EDM D", "Moratalaz D", "ED Moratalaz D", 29],
  1557: ["Tajamar", "Tajamar A", "Tajamar A", 357],
  24017671: ["S. Maris", "S. Maris B", "Stella Maris B", 359],
  334218: ["Vergara", "Vergara C", "Chamartín Vergara C", 190],
  8961520: ["Arganda", "Arganda C", "AD Arganda C", 2],
};
const wide15 = n => (n[2].length > 15 ? n[1] : n[2]);   // el nombre entero si cabe
const teamOf = id => TEAMS[id] ?? ["Rival", "Rival", "Rival", null];
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));

// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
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

const P = (light, dark) => ({ light, dark }), INK = "#FFFFFF", GRAY = "#FFFFFFD1", LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GRASS = P("#128045", "#0F5E35"), BAND = P("#0F773F", "#0D5630"), DEEP = P("#053A1D", "#04240F"), LINE = "#FFFFFF8C";
const { ground, t, second, round, root } = system({ ground: P("#0A6334", "#0A3D22"), ink: INK, gray: GRAY });
const short = day => sayDay(day, "es-ES", { day: "numeric", month: "short" }), long = day => sayDay(day, "es-ES", { weekday: "short", day: "numeric", month: "short" });

// Lo que se pinta: los partidos del equipo elegido, el último primero
const view = ctx => {
  const { option } = settingsOf(ctx), id = Object.keys(TEAMS).find(k => TEAMS[k][2] === option) ?? "7620493", today = dayOf(ctx.now, "Europe/Madrid");
  const games = ctx.state.games.filter(g => g[1] === id || g[2] === id).map(([j, l, v, gl, gv, d, h, acta]) => {
    const home = l === id, a = home ? gl : gv, b = home ? gv : gl;
    return { j, l, v, gl, gv, home, a, b, h: h || "", rival: home ? v : l, day: d ? dayAt(2000 + +d.slice(0, 2), +d.slice(2, 4), +d.slice(4)) : NaN, done: gl != null && gv != null, key: d + (h || ""), r: a > b ? 0 : a < b ? 2 : 1, url: APP + "#partido/" + GROUP + "/" + acta };
  });
  const played = games.filter(g => g.done).sort((x, y) => (x.key < y.key ? 1 : -1)), row = ctx.state.table.findIndex(r => r[0] === id);
  return { id, team: teamOf(id), games, played: played.slice(0, RECENT), last: played[0], next: games.filter(g => !g.done && g.day >= today).sort((x, y) => (x.key < y.key ? -1 : 1))[0], place: row < 0 ? "" : row + 1 + ".º", sum: ctx.state.table[row], today };
};
const RESULT = [["G", "Ganado", INK, ground], ["E", "Empatado", "#FFFFFF2B", INK], ["P", "Perdido", DEEP, INK]], score = g => g.gl + "–" + g.gv;

// El campo visto desde arriba: a la izquierda juega el equipo de casa y a la derecha el de fuera, cada uno con sus goles en su mitad
const pitch = (v, g, w, h, { size = 34, crest = 0, r = 9 } = {}) => {
  const bands = [1, 3, 5].flatMap(i => [["M", i / 6, 0], ["L", (i + 1) / 6, 0], ["L", (i + 1) / 6, 1], ["L", i / 6, 1], ["Z"]]);
  const half = (id, goals) => { const own = id === v.id, n = teamOf(id), name = crest ? wide15(n) : n[0]; return VStack({ spacing: crest ? 2 : 0, width: w / 2, height: h },
    HStack({ spacing: 10 }, crest && n[3] != null ? Image(APP + "img/escudos/" + n[3] + ".webp", { mode: "fit", width: crest, height: crest, label: "Escudo de " + n[2] }) : null, t(goals, size, "bold", { color: INK, contentTransition: "numericText", accentable: true })),
    t(name, 15, own ? "bold" : "regular", { color: INK })); };
  return ZStack({ width: w, height: h, background: GRASS, cornerRadius: 16 }, Path({ d: bands, fill: BAND, width: w, height: h }),
    Path({ d: [["M", 0.5, 0], ["L", 0.5, 1], ["M", 0.5 + r / w, 0.5], ["A", 0.5, 0.5, r / Math.min(w, h), 0, 360]], stroke: LINE, lineWidth: 2, width: w, height: h }),
    g ? HStack({ spacing: 0 }, half(g.l, g.gl), half(g.v, g.gv)) : null);
};
const mark = (g, font) => { const [letter, word, fill, color] = RESULT[g.r]; return t(letter, font, "bold", { color, background: fill, cornerRadius: 8, width: 24, height: 24, label: word }); };

// Goles de cada jornada: los marcados suben desde la línea y los encajados bajan. Un punto pálido es una jornada sin jugar
const chart = (v, w, h) => {
  const n = Math.max(1, ...v.games.map(g => g.j)), done = v.games.filter(g => g.done), up = Math.max(3, ...done.map(g => g.a)), down = Math.max(3, ...done.map(g => g.b)), unit = (h - 14) / (up + down), base = 5 + up * unit;
  const x = g => (g.j - 0.5) / n, bar = Math.min(8, w / n - 3), stick = (g, from, to) => [["M", x(g), from / h], ["L", x(g), to / h]], paint = (color, d) => Path({ d, stroke: color, lineWidth: bar, lineCap: "round", width: w, height: h });
  return ZStack({ width: w, height: h, label: "Goles marcados y encajados en cada jornada" },
    paint("#FFFFFF40", v.games.filter(g => !g.done).flatMap(g => stick(g, base, base + 0.1))),
    paint("#FFFFFF80", done.filter(g => g.b).flatMap(g => stick(g, base, base + g.b * unit))),
    paint(INK, done.flatMap(g => stick(g, base - (g.a ? g.a * unit : 0), base))));
};

widget = {
  layout: 2,
  settings: { option: { title: "Equipo", type: "list", choices: Object.values(TEAMS).map(x => x[2]), default: "Madrid CFF A" } },
  initialState: { games: [], table: [] }, refreshMinutes: 60,
  async load(ctx) {
    const r = await fetch(DATA);
    if (!r.ok) throw new Error("HTTP " + r.status + " for la liga: " + (await r.text()).slice(0, 200));
    const g = (await r.json())?.g?.[GROUP];
    if (!Array.isArray(g?.r)) throw new Error("La liga llega con otro formato");
    // partido: [jornada, local, visitante, goles, goles, AAMMDD, hora, acta]. tabla: [equipo, jugados, a favor, en contra, puntos]
    ctx.state.games = g.r.flatMap(j => j[2].map(m => [j[4], String(m[0]), String(m[1]), m[2], m[3], m[4], m[5], m[7]]));
    ctx.state.table = (g.t ?? []).map(x => [String(x[0]), x[1], x[5], x[6], x[7]]);
  },
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { const v = view(ctx); return v.games.some(g => g.day === v.today); },   // los días de partido
  leftOut: { small: ["refresh"] },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  render(ctx) {
    const f = ctx.family, wide = f === "extraWide", w = ctx.width - 40, h = ctx.height - 40, v = view(ctx), g = v.last, small = f === "small", medium = f === "medium";
    const again = o => round("arrow-clockwise", "Actualizar", "refresh", {}, { frameAlign: "trailing", ...o });
    const result = (g, font, date) => t(RESULT[g.r][1] + " · " + date(g.day), font, "semibold", medium ? { ...LEFT, padding: { leading: 4 } } : LEFT);
    if (!g) { const say = second(ctx.loadError ? "Sin datos ahora" : ctx.state.games.length ? "Aún sin jugar" : "Un momento", 15, LEFT), title = [t(wide15(v.team), small ? 15 : 17, "semibold", LEFT), small ? null : second(LEAGUE_GROUP, 13, { ...LEFT, padding: { top: 6 } })];
      if (medium) return HStack({ ...root, spacing: 12 }, VStack({ spacing: 0, ...FULL }, title, Spacer(), say), pitch(v, null, 124, h, { r: 24 }));
      return VStack({ ...root, spacing: 0 }, title, Spacer({ minLength: 0 }), ZStack({ margin: { horizontal: -4 } }, pitch(v, null, w + 8, small ? 58 : 170, { r: small ? 12 : 36 })), Spacer({ minLength: 0 }), HStack({ height: 32 }, say, small ? null : again())); }
    // Pequeño: un partido por página
    if (small) return VStack({ ...root, padding: { horizontal: 4, bottom: 4 } }, List({ id: "results", spacing: 0 }, Header({ height: 32 }, t("Grupo 9", 15, "semibold", LEFT)),
      v.played.map(g => Link(g.url, VStack({ spacing: 8, height: h - 28 }, ZStack({ margin: { horizontal: -4 } }, pitch(v, g, w + 8, 68)), result(g, 13, short))))));
    const rest = v.played.slice(1), line = (g, rh, font, nameAt) => Link(g.url, HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, mark(g, font), t(teamOf(g.rival)[nameAt], font, "semibold", LEFT),
      medium ? null : second(short(g.day), font, { width: 54, frameAlign: "trailing" }), t(score(g), font, "semibold", { width: medium ? 36 : 42, frameAlign: "trailing", monospacedDigit: true })));
    // Mediano: el último en el campo y, al lado, los anteriores
    if (medium) return VStack({ ...root, padding: { horizontal: 4, bottom: 4 }, spacing: 0 }, HStack({ spacing: 8, height: 32 }, HStack({ spacing: 8, align: "baseline", ...LEFT }, t(wide15(v.team), 13, "semibold", { layoutPriority: 1 }), second(LEAGUE_GROUP, 13, { minScale: 0.8 })), again()),
      HStack({ spacing: 16, height: h - 28 }, Link(g.url, VStack({ spacing: 8, width: 126, margin: { leading: -4 } }, pitch(v, g, 126, h - 54, { size: 28 }), result(g, 13, short))), List({ id: "results", spacing: 0 }, rest.map(g => line(g, (h - 52) / 2, 13, 1)))));
    // Grande, extragrande y la ancha del iPad
    const cw = wide ? (w - 32) / 2 : w, top = [HStack({ spacing: 8, align: "top", height: 42 }, Link(APP + "#equipo/" + v.id + "/resumen/" + GROUP, VStack({ align: "leading", spacing: 6, ...LEFT }, t(v.team[2], 17, "semibold"), second(LEAGUE_GROUP + (v.place ? " · " + v.place : ""), 15))), wide ? null : again()),
      Link(g.url, VStack({ spacing: 8, padding: { top: 8 } }, ZStack({ margin: { horizontal: -4 } }, pitch(v, g, cw + 8, 84, { size: 48, crest: 40, r: 18 })), HStack({ spacing: 8, height: 18 }, result(g, 15, long), second("Jornada " + g.j, 15))))];
    const list = (room, rows, trailing = 0) => List({ id: "results", spacing: 0 }, Header({ height: 32, padding: { trailing } }, t("Anteriores", 15, "semibold", LEFT)), rest.map(g => line(g, (room - 32) / rows, 15, 2)));
    const goals = ch => VStack({ align: "leading", spacing: 6 }, t("Goles por jornada", 15, "semibold", LEFT), chart(v, cw, ch),
      HStack({ spacing: 8 }, second("J1", 13), second(v.sum ? v.sum[2] + " a favor, " + v.sum[3] + " en contra" : "", 13, { maxWidth: "infinity" }), second("J" + Math.max(...v.games.map(g => g.j)), 13)));
    if (wide) return HStack({ ...root, spacing: 32, align: "top" }, VStack({ spacing: 0, width: cw, height: h }, top, Spacer(), goals(80)), ZStack({ align: "topTrailing", width: cw, height: h }, list(h, 7, 32), again()));
    if (f === "extraLarge") return VStack({ ...root, spacing: 0 }, top, VStack({ height: h - 160 - 148, padding: { top: 4 } }, list(h - 160 - 152, 5)), Spacer(), goals(90));
    return VStack({ ...root, spacing: 0 }, top, list(h - 160, 4));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx), g = v.last; return VStack({ spacing: 0 }, Text(v.team[0], { font: 11, weight: "semibold", lineLimit: 1, minScale: 0.6 }), Text(g ? score(g) : "–", { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const v = view(ctx), g = v.last; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(wide15(v.team), { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(g ? score(g) + " " + teamOf(g.rival)[1] : "Primera Infantil", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(g ? RESULT[g.r][1] + " · " + short(g.day) : "Sin resultados", { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => { const v = view(ctx), g = v.last; return Text(v.team[0] + (g ? ": " + RESULT[g.r][1].toLowerCase() + " " + score(g) : ": sin resultados")); },
  },
};
