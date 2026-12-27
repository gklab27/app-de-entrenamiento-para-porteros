// Próximos partidos del Madrid CFF A (Primera Infantil, Grupo 9) con los datos y el diseño de Marcador Madrid: los colores son los de madrid/app.css.
// La temporada, la liga y el grupo están en DATA y GROUP. Al empezar otra temporada hay que cambiarlos, y los equipos de TEAMS, aquí y en ../widget/widget.js.
const APP = "https://gklab27.github.io/app-de-entrenamiento-para-porteros/madrid/", DATA = APP + "datos/c/26737828.json", GROUP = "26737837";
const LEAGUE_GROUP = "Primera Infantil · Grupo 9", TEN = 600000;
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
const PAGE = P("#FFFFFF", "#08161D"), STRIP = P("#ECEEEF", "#10252E"), RULE = P("#E7EAEB", "#132A34"), INK = P("#0A1D26", "#EEF3F5"), MUTED = P("#52606A", "#A4B4BB"), OWN = P("#E7F1FA", "#0C2C47"), TRACK = P("#DDE1E3", "#1A3642"), RED = P("#D3143D", "#C5123A");
const NIGHT = "#0B1014", SOFT = "#AAB6BD";      // la tarjeta de partido es oscura siempre, como en la app
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o }), second = (s, font = 13, o = {}) => t(s, font, "regular", { color: MUTED, ...o });
const spell = (day, options) => sayDay(day, "es-ES", options).replace("sept", "sep"), cap = s => s[0].toUpperCase() + s.slice(1);
const short = day => spell(day, { day: "numeric", month: "short" }), week = day => spell(day, { weekday: "short" });
const near = (g, today) => (g.day === today ? "Hoy" : g.day === today + 1 ? "Mañana" : ""), when = (g, today) => near(g, today) || cap(week(g.day)) + ", " + short(g.day);
const clock = (now, zone) => { const [h, m] = formatOf("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(new Date(now)).split(":"); return +h * 60 + +m; }, minutes = h => +h.split(":")[0] * 60 + +h.split(":")[1];

// Lo que se pinta: los partidos sin jugar del equipo elegido, el primero que toca delante. Como en la app, un partido deja de ser el próximo a las 2 horas y media de empezar
const LASTS = 150, ZONE = "Europe/Madrid";
const idOf = ctx => { const { option } = settingsOf(ctx); return Object.keys(TEAMS).find(k => TEAMS[k][2] === option) ?? "7620493"; };
const view = ctx => {
  const id = idOf(ctx), today = dayOf(ctx.now, ZONE), minute = clock(ctx.now, ZONE);
  const next = ctx.state.games.filter(g => g[1] === id || g[2] === id).map(([j, l, v, d, hour, field, acta]) => ({ j, l, v, hour, home: l === id, rival: l === id ? v : l, field: ctx.state.fields[field] ?? "", day: dayAt(2000 + +d.slice(0, 2), +d.slice(2, 4), +d.slice(4)), key: d + (hour || "99"), url: APP + "#partido/" + GROUP + "/" + acta }))
    .filter(g => g.day > today || (g.day === today && !(g.hour && minute - minutes(g.hour) >= LASTS))).sort((x, y) => (x.key < y.key ? -1 : 1));
  return { id, team: teamOf(id), next, today, minute };
};
// Las páginas de la lista las lleva el widget, y no List, para no pasar de 8 escudos por tamaño. A los 10 minutos vuelve sola a los más cercanos
const perPage = f => (f === "medium" ? 2 : 3), listOf = (v, f) => (f === "medium" ? v.next : v.next.slice(1)), pageKey = ctx => ctx.family + ":" + idOf(ctx);
const pageOf = (ctx, n) => { const p = ctx.state.pages?.[pageKey(ctx)]; return p && p.until > ctx.now ? Math.min(p.n, n - 1) : 0; };

const crest = (id, s) => { const n = teamOf(id); return n[3] == null ? Icon("shield", { font: s * 0.8, color: SOFT, width: s, height: s, label: n[2] }) : Image(APP + "img/escudos/" + n[3] + ".webp", { mode: "fit", media: true, width: s, height: s, label: "Escudo de " + n[2] }); };
const fade = g => ({ linear: [teamOf(g.l)[4], NIGHT, teamOf(g.v)[4]], from: "leading", to: "trailing" });
const big = (s, font, o) => t(s, font, "bold", { color: W1, fontWidth: "condensed", accentable: true, ...o });
const place = s => { const x = s.replace(/ - Antiguo .*/, ""); return x.length < 30 ? x : x.replace("Ciudad Deportiva", "C.D.").replace("Nuestra Señora", "Ntra. Sra."); };
// La tarjeta de partido: cada equipo entra por su lado con el color de su escudo. En medio, la hora, o «VS» mientras no se sepa. Arriba, el campo
const card = (v, g, w, h, s = 50, head) => { const mid = 96, top = Math.max(58, s), side = id => VStack({ spacing: 6, width: (w - 40 - mid) / 2 }, HStack({ height: top }, crest(id, s)), t(teamOf(id)[2], 15, "bold", { color: W1, lineLimit: 2, textAlign: "center", height: 40, frameAlign: "top" }));
  return ZStack({ width: w, height: h, background: fade(g) }, Link(g.url, VStack({ spacing: 0, width: w - 16, height: h - 16, padding: { horizontal: 12, top: 12, bottom: 4 } }, HStack({ spacing: 8 }, head || !g.field ? null : Icon("map-pin", { font: 15, style: "fill", color: SOFT }), t(head || place(g.field) || LEAGUE_GROUP, 15, "semibold", { color: W1, minScale: 0.86, ...LEFT }), t("J" + g.j, 15, "regular", { color: SOFT, label: "Jornada " + g.j })), Spacer({ minLength: 0 }),
    HStack({ spacing: 0, align: "top" }, side(g.l), VStack({ spacing: 6, width: mid }, HStack({ height: top }, big(g.hour || "VS", 34)), t(when(g, v.today), 15, "regular", { color: SOFT })), side(g.v))))); };
// Una fila del calendario de la app: el día y la hora, los dos equipos uno encima del otro y si se juega en casa
const row = (v, g, w, h, rule) => { const line = id => HStack({ spacing: 8, height: 18, padding: { leading: 4, trailing: 12 }, ...(id === v.id ? { background: OWN, cornerRadius: 4 } : {}) }, crest(id, 18), t(teamOf(id)[2], 13, "regular", LEFT));
  return Link(g.url, VStack({ spacing: 0, width: w, height: h }, Rectangle({ fill: RULE, width: w, height: 1, opacity: rule ? 1 : 0 }), HStack({ spacing: 8, height: h - 1 }, VStack({ align: "leading", spacing: 4, width: 62, frameAlign: "leading" }, t(near(g, v.today) || short(g.day), 13, "bold"), second(week(g.day) + (g.hour ? " " + g.hour : ""))), VStack({ spacing: 2, ...LEFT }, line(g.l), line(g.v)), second(g.home ? "Casa" : "Fuera", 13, { width: 38, frameAlign: "trailing" })))); };
// La comparativa en la liga de la app: el de casa a la izquierda y en rojo, el de fuera a la derecha y en gris
const compare = (ctx, g, w, gap) => { const of = id => ctx.state.table.find(x => x[0] === id) ?? [id, 0, 0, 0, 0], a = of(g.l), b = of(g.v), half = (w - 6) / 2;
  const bar = (x, max, fill, side) => HStack({ width: half, height: 6, background: TRACK, clip: "capsule", frameAlign: side }, x ? Capsule({ fill, width: Math.max(6, half * x / max), height: 6 }) : null);
  return VStack({ spacing: gap }, [["Puntos", 4], ["Partidos ganados", 1], ["Goles a favor", 2], ["Goles en contra", 3]].map(([name, k]) => { const max = Math.max(a[k], b[k], 1);
    return VStack({ spacing: 4 }, HStack({ spacing: 8 }, t(a[k], 13, "bold", { width: 34, frameAlign: "leading" }), second(name, 13, { maxWidth: "infinity" }), t(b[k], 13, "bold", { width: 34, frameAlign: "trailing" })), HStack({ spacing: 6 }, bar(a[k], max, RED, "trailing"), bar(b[k], max, MUTED, "leading"))); })); };

widget = {
  layout: 2,
  settings: { option: { title: "Equipo", type: "list", choices: Object.values(TEAMS).map(x => x[2]), default: "Madrid CFF A" } },
  initialState: { games: [], fields: [], table: [], pages: {} }, refreshMinutes: 60,
  async load(ctx) {
    const r = await fetch(DATA);
    if (!r.ok) throw new Error("HTTP " + r.status + " para la liga: " + (await r.text()).slice(0, 200));
    const c = await r.json(), g = c?.g?.[GROUP];
    if (!Array.isArray(g?.r)) throw new Error("La liga llega con otro formato");
    // partido sin jugar y con fecha: [jornada, local, visitante, AAMMDD, hora, campo, acta]. tabla: [equipo, ganados, a favor, en contra, puntos]
    const left = g.r.flatMap(j => j[2].filter(m => (m[2] == null || m[3] == null) && m[4]).map(m => [j[4], String(m[0]), String(m[1]), m[4], m[5], m[6], m[7]])), used = [...new Set(left.map(x => x[5]))];
    ctx.state.games = left.map(x => [...x.slice(0, 5), used.indexOf(x[5]), x[6]]);
    ctx.state.fields = used.map(i => c.f?.[i] ?? "");
    ctx.state.table = (g.t ?? []).map(x => [String(x[0]), x[2], x[5], x[6], x[7]]);
  },
  // Cambia solo al volver de otra página, al acabar el partido de hoy y a medianoche
  timeline(ctx) { const v = view(ctx), g = v.next[0], over = g?.day === v.today && g.hour ? [{ at: ctx.now + (minutes(g.hour) + LASTS - v.minute) * 60000 + 1000, state: {} }] : [];
    return [...Object.values(ctx.state.pages ?? {}).filter(p => p.until > ctx.now).map(p => ({ at: p.until + 1000, state: {} })), ...over, ...midnights(ctx.now)].sort((x, y) => x.at - y.at); },
  relevantNow(ctx) { const v = view(ctx); return v.next[0]?.day === v.today; },   // los días de partido
  leftOut: { small: ["refresh", "page"] },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
    page(ctx, args) { const f = ctx.family, n = Math.ceil(listOf(view(ctx), f).length / perPage(f)), to = Math.max(0, Math.min(n - 1, pageOf(ctx, n) + (args?.by ?? 1))); ctx.state.pages = { ...ctx.state.pages, [pageKey(ctx)]: { n: to, until: ctx.now + TEN } }; },
  },
  render(ctx) {
    const f = ctx.family, wide = f === "extraWide", small = f === "small", medium = f === "medium", w = ctx.width, h = ctx.height, v = view(ctx), g = v.next[0];
    const root = { containerBackground: { linear: [PAGE, PAGE] }, tint: RED, color: INK, fullBleed: true, padding: 0, spacing: 0, ...FULL };
    const tool = (icon, label, action, args, hidden) => Button({ action, args, hidden }, Icon(icon, { label, font: 17, weight: "semibold", color: MUTED, width: 32, height: 32, frameAlign: "trailing", opacity: hidden ? 0.35 : 1 }));
    if (!g) { const say = t(ctx.loadError ? "Sin datos ahora" : ctx.state.table.length ? "Sin partidos" : "Un momento", 15, "regular", { color: SOFT }), name = t(v.team[2], 17, "bold", { color: W1, lineLimit: 2 }), again = tool("arrow-clockwise", "Actualizar", "refresh");
      const dark = { ...root, containerBackground: { linear: [v.team[4], NIGHT], from: "leading", to: "trailing" }, color: W1, padding: 20 };
      if (small) return VStack({ ...dark, spacing: 8 }, crest(v.id, 84), say);
      if (medium) return HStack({ ...dark, spacing: 16 }, crest(v.id, 96), VStack({ align: "leading", spacing: 6, ...LEFT }, name, t("Próximos partidos", 15, "regular", { color: SOFT }), say), again);
      return VStack({ ...dark, spacing: 12 }, HStack({ height: 32 }, t("Próximos partidos", 15, "semibold", { color: W1, ...LEFT }), again), Spacer({ minLength: 0 }), crest(v.id, 150), name, say, Spacer({ minLength: 0 })); }
    // Pequeño: solo los escudos y cuándo se juega
    if (small) return VStack({ ...root, containerBackground: fade(g), color: W1 }, Link(g.url, VStack({ spacing: g.hour ? 4 : 10, width: w - 16, height: h - 16 }, HStack({ spacing: 14 }, crest(g.l, 56), crest(g.v, 56)), VStack({ spacing: 0 }, big(when(g, v.today).replace(",", ""), 28, { minScale: 0.8, width: 122 }), g.hour ? big(g.hour, 20, { color: SOFT }) : null))));
    const all = listOf(v, f), per = perPage(f), n = Math.max(1, Math.ceil(all.length / per)), p = pageOf(ctx, n), from = Math.max(0, Math.min(p * per, all.length - per));   // la última página se llena con los de antes
    const tools = [tool("caret-left", "Más cercanos", "page", { by: -1 }, p === 0), tool("caret-right", "Más adelante", "page", { by: 1 }, p >= n - 1), tool("arrow-clockwise", "Actualizar", "refresh")];
    // La tira gris de la app y su pestaña con la raya roja debajo, con las flechas de las páginas y Actualizar
    const strip = (sw, title, ...more) => HStack({ spacing: 8, width: sw, height: 36, background: STRIP, padding: { horizontal: 20 } }, t(title, 13, "bold", { color: MUTED, ...LEFT }), more);
    const tab = (title, tw) => HStack({ spacing: 8, height: 32 }, VStack({ align: "leading", spacing: 0, height: 32, ...LEFT }, t(title, 13, "bold", { height: 29, width: tw, frameAlign: "leading" }), Rectangle({ fill: RED, width: tw, height: 3 })), tools);
    const rows = (rw, rh) => List({ id: "next", spacing: 0 }, all.slice(from, from + per).map((g, i) => row(v, g, rw, rh, i)));
    if (medium) return VStack({ ...root, padding: { horizontal: 20, top: 16, bottom: 20 } }, tab("Próximos partidos", 136), VStack({ height: h - 68 }, rows(w - 40, (h - 68) / 2)));
    if (wide) { const a = Math.floor(w / 2), b = w - a - 40, info = (k, x) => HStack({ spacing: 12, align: "top" }, second(k, 15, { width: 52, frameAlign: "leading" }), t(x, 15, "bold", { lineLimit: 2, ...LEFT }));
      return HStack({ ...root, align: "top" }, VStack({ spacing: 0, width: a, height: h }, card(v, g, a, 200, 72, LEAGUE_GROUP), VStack({ align: "leading", spacing: 12, padding: 20, ...FULL, frameAlign: "leading" }, info("Fecha", cap(spell(g.day, { weekday: "long", day: "numeric", month: "long" }))), info("Hora", g.hour || "Por confirmar"), g.field ? info("Campo", g.field) : null)),
        VStack({ spacing: 0, width: w - a, height: h, padding: { horizontal: 20, top: 16, bottom: 20 } }, tab("Siguientes", 74), VStack({ height: 150 }, rows(b, 50)), Spacer({ minLength: 0 }), compare(ctx, g, b, 5))); }
    const list = [strip(w, LEAGUE_GROUP, tools), VStack({ height: 150, margin: { top: 4 } }, rows(w - 40, 50))];
    if (f === "extraLarge") return VStack(root, card(v, g, w, 156), list, strip(w, "Comparativa en la liga"), VStack({ padding: { horizontal: 20, top: 12, bottom: 20 }, ...FULL }, compare(ctx, g, w - 40, 9)));
    return VStack(root, card(v, g, w, 156), list, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx), g = v.next[0]; return VStack({ spacing: 0 }, Text(g ? teamOf(g.rival)[0] : v.team[0], { font: 11, weight: "semibold", lineLimit: 1, minScale: 0.6 }), Text(g ? near(g, v.today) || short(g.day) : "–", { font: 15, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const v = view(ctx), g = v.next[0]; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(wide15(v.team), { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(g ? "vs " + teamOf(g.rival)[1] : "Próximos partidos", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(g ? when(g, v.today) + (g.hour ? " · " + g.hour : "") : "Sin partidos", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => { const v = view(ctx), g = v.next[0]; return Text(g ? when(g, v.today).replace(",", "") + ": " + teamOf(g.rival)[0] : v.team[0] + ": sin partidos"); },
  },
};
// Los dos widgets comparten piezas: si cambias una aquí, cámbiala también en ../widget/widget.js
