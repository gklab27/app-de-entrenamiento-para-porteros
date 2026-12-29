#!/usr/bin/env python3
"""Pone al día, cada día, las ligas de una federación pidiendo solo las páginas que hacen falta. Lo ejecuta .github/workflows/gklab-diario.yml.

  python3 diario.py gal              lee, comprueba y actualiza ligas/gal.json y ligas/gal/
  python3 diario.py gal --plan       dice qué pediría hoy, sin conectarse
  python3 diario.py gal --tope 60    como mucho, 60 páginas

Las webs de las federaciones limitan las páginas que sirven a cada visitante. Por eso esto lee despacio (PAUSA), con un tope diario, y a la
primera respuesta en blanco se para y guarda lo que lleve: no insiste ni cambia de sesión. Lo que quede pendiente se lee al día siguiente.
De cada grupo se guarda en estado/clave.json qué día se leyó cada cosa. El orden del día es:
  1. grupos nuevos, enteros                    3. la lista de ligas y de grupos, una vez por semana y repartida
  2. grupos con partidos jugados sin resultado 4. horarios y campos de los partidos de los próximos días
Un partido que sigue sin resultado se vuelve a mirar cada vez más de tarde en tarde. Al cambiar de temporada hace falta una lectura completa (ligas.py)."""
import collections, datetime, gzip, json, os, re, sys, tempfile, time, urllib.error, zoneinfo
from pathlib import Path
import sync_fed as S
from ligas import una, L, R, lee

# Medido con la web gallega el 29-12-2026: sirve 31 páginas a cada visitante y después contesta en blanco, igual a una cada 20 s que a una cada 40.
# Con una hora de descanso cada 28 páginas contestó bien a cinco tandas seguidas. Por eso se leen TANDA páginas, por debajo de ese cupo, y se
# descansa DESCANSO segundos antes de seguir. Ese ritmo vale para el día entero: cada pasada espera también a que haya pasado una hora desde la última
PAUSA, TANDA, DESCANSO, TOPE = 20, 28, 3600, 140             # TOPE: páginas en cada pasada, unas cinco horas
LIMITE = 19200                                               # segundos: no se empieza otra tanda si la pasada acabaría más tarde (GitHub corta a las seis horas)
E = R / "estado"

class Basta(Exception): pass

class Web(S.Web):
    def __init__(s, k, tope, pausa=PAUSA): s.tope = tope; s.pausado = 0; s.t0 = time.time(); super().__init__(k, tempfile.mkdtemp(), pausa)
    def pide(s, url):
        if s.n and s.n % TANDA == 0 and s.n != s.pausado:
            if time.time() - s.t0 + DESCANSO + TANDA * (PAUSA + 5) > LIMITE: raise Basta("no queda tiempo para otra tanda en esta pasada")
            print(f"{s.n} páginas; descanso de {DESCANSO // 60} minutos", flush=True); s.pausado = s.n; time.sleep(DESCANSO)
        return super().pide(url)
    def get(s, ruta, minimo=3000):
        for i in range(3):
            if s.n >= s.tope: raise Basta("tope del día")
            try:
                if not s.lista:
                    if len(s.pide(s.base + "/")) < 1500: raise Basta("la portada contesta en blanco")
                    s.lista = True
                b = s.pide(f"{s.base}/NPcd/{ruta}")
            except (urllib.error.URLError, OSError) as x:
                if isinstance(x, urllib.error.HTTPError) and x.code in (403, 429, 503): raise Basta(f"la web pide parar (HTTP {x.code})")
                e = repr(x); time.sleep(60 * (i + 1)); continue
            if len(b) < minimo: raise Basta(f"respuesta en blanco ({len(b)} bytes) tras {s.n} páginas")
            return b.decode("iso-8859-15", "replace")
        raise RuntimeError(f"{ruta}: {e}")

dias = lambda a, b: (datetime.datetime.strptime(b, "%y%m%d") - datetime.datetime.strptime(a, "%y%m%d")).days if a and b else 999

def jornadas(v):
    """El calendario guardado, con la forma en que lo da sync_fed.lee_calendario."""
    T, F = v["t"], v["f"]
    return [(int(j[0]), j[1], [(T[m[0]], T[m[1]], m[4] or "", m[5] or "", F[m[6]] if m[6] >= 0 else "") for m in j[2]], [T[i] for i in (j[3] if len(j) > 3 else [])]) for j in v["r"]]

def espera(v, ahora):
    """Fecha del último partido que ya debería tener resultado (dos horas y media después de empezar) y no lo tiene, o «»."""
    lim = ahora - datetime.timedelta(hours=2.5); d_, h_ = lim.strftime("%y%m%d"), lim.strftime("%H%M")
    return max((m[4] or j[1] for j in v["r"] for m in j[2] if m[2] is None and (m[4] or j[1]) and ((m[4] or j[1]) < d_ or (m[4] or j[1]) == d_ and (m[5] or "2300") <= h_)), default="")

def toca(ult, partido, hoy):
    """¿Se vuelve a mirar? Nunca leído desde que se jugó: sí. Después, cada vez más de tarde en tarde: 1, 2, 4, 8… días."""
    return not ult or ult <= partido or dias(ult, hoy) >= max(1, dias(partido, hoy) // 2) and dias(partido, hoy) < 90

def plan(k, viejo, cal, est, ahora):
    ayer = min(ahora, ahora.replace(hour=2, minute=29))         # solo cuentan los partidos de días anteriores: así un grupo no se lee dos veces en un día de partido
    hoy = ahora.strftime("%y%m%d"); pron = (ahora + datetime.timedelta(days=8)).strftime("%y%m%d"); G = est["g"]; res, hor = [], []
    for c in viejo["comps"]:
        for g in c["groups"]:
            v, e = cal[g["id"]], G.get(g["id"], {}); p = espera(v, ayer)
            prox = min((m[4] or j[1] for j in v["r"] for m in j[2] if m[2] is None and (m[4] or j[1]) >= hoy), default="")
            if p and toca(e.get("clas"), p, hoy): res.append((-int(p), g["id"]))
            if prox and prox <= pron and dias(e.get("cal"), hoy) >= 4 or dias(e.get("cal"), hoy) >= 30: hor.append((prox or "999999", g["id"]))
    ligas = sorted(c for c in est["ligas"] if dias(est["ligas"][c], hoy) >= 7) if est["ligas"] else []
    return {"menu": dias(est.get("menu"), hoy) >= 7, "ligas": sorted(ligas, key=lambda c: est["ligas"][c]), "resultados": [g for _, g in sorted(res)], "horarios": [g for _, g in sorted(hor)]}

def al_dia(k, tope, ahora, w=None):
    com, fed, _, res, menu = S.FEDS[k]; viejo = lee(L / f"{k}.json"); cal = {g: c for f in sorted((L / k / "cal").glob("*.json")) for g, c in lee(f)["g"].items()}
    f = E / f"{k}.json"; est = lee(f) if f.exists() else {"menu": "", "ligas": {}, "g": {}}; est.setdefault("faltan", {}); P = plan(k, viejo, cal, est, ahora); hoy = ahora.strftime("%y%m%d"); w = w or Web(k, tope); cnt = collections.Counter(); fallos, hecho = [], collections.Counter()
    clave_ = lambda i: "#" + viejo["keys"][i] if i >= 0 else ""
    comps = {c["id"]: {**c, "groups": [{**g, ("table" if g.get("table") else "teams"): [[t[0], clave_(t[1]), *t[2:]] for t in g.get("table") or g["teams"]]} for g in c["groups"]]} for c in viejo["comps"]}
    # Los equipos que ya están, tengan escudo o no, no se vuelven a buscar: solo los nuevos
    esc = {(g["id"], S.clave(t[0])): t[1] for c in comps.values() for g in c["groups"] for t in g.get("table") or g["teams"]}; dueño = {g["id"]: c for c in comps.values() for g in c["groups"]}

    def grupo(c, gid, nombre, tabla, horario):
        """Lee lo que toque de un grupo y lo cambia por el que había."""
        i = next((n for n, g in enumerate(c["groups"]) if g["id"] == gid), None); v = cal.get(gid); e = est["g"].setdefault(gid, {}); g0 = c["groups"][i] if i is not None else None
        T = None if tabla or g0 is None else {"day": g0.get("day", 0), "date": g0.get("date", ""), "zones": g0.get("zones", []), "table": [[t[0], "", *t[2:]] for t in g0.get("table", [])]}
        x = v is None or dias(e.get("cruz"), hoy) >= 3; n0 = w.n; g, q = S.un_grupo(w, k, res, viejo["sid"], c["id"][len(k) + 1:], gid[len(k) + 1:], nombre, hoy, v, esc, cnt, jor=None if horario or v is None else jornadas(v), tabla=T, cruzada=x and (tabla or v is None))
        e.update({"clas": hoy} if tabla or v is None else {}, **({"cal": hoy} if horario or v is None else {}))
        if x and w.n - n0 > bool(tabla) + bool(horario): e["cruz"] = hoy
        if not g: est["faltan"][gid] = [c["id"], nombre, hoy]; est["g"].pop(gid, None); return           # copas, finales sueltas o grupos aún sin calendario: se vuelve a mirar en un mes
        est["faltan"].pop(gid, None); g["name"] = g0["name"] if g0 else "Grupo único" if S.clave(g["name"]) == S.clave(c["name"]) else g["name"]
        if g0: c["groups"][i] = g
        else: c["groups"].append(g); comps[c["id"]] = c; dueño[gid] = c
        cal[gid] = q

    def lista_de_ligas():
        sid, temp, li = S.competiciones(w, res)
        if temp != viejo["season"]: raise SystemExit(f"{k}: temporada nueva ({temp}). Hace falta una lectura completa con ligas.py")
        vale = {}
        for c in li:
            t = S.tipo(c["tipo"], c["raw"])
            if not t or S.FUERA.search(c["raw"]) or re.search(r"PLAYA|SELECCI|GAELIC", c["rot"], re.I): continue
            cat = S.categoria(c["raw"], c["rot"], c["tipo"]); i = f"{k}-{c['id']}"; vale[i] = est["ligas"].get(i, ""); est.setdefault("nuevas", {}).pop(i, None)
            if i not in comps: est["nuevas"][i] = {"id": i, "name": S.bonito(c["raw"]), "type": t, "ty": S.TY[t], "cat": cat, "min": S.minutos(t, cat), "groups": []}
        est["ligas"] = vale; est["menu"] = hoy

    def una_liga(i):
        c = comps.get(i) or est["nuevas"][i]; gs = S.grupos(w, res, menu, i[len(k) + 1:]); est["ligas"][i] = hoy; hay = {f"{k}-{a}": b for a, b in gs}
        if hay and len([g for g in c["groups"] if g["id"] not in hay]) <= max(1, len(c["groups"]) // 5): c["groups"] = [g for g in c["groups"] if g["id"] in hay]
        for g, n in hay.items():
            if g not in dueño and not re.search(r"AMISTOS|LAGUNARTEKO", n, re.I) and dias(est["faltan"].get(g, ["", "", ""])[2], hoy) >= 30: est["faltan"][g] = [i, n, ""]

    corte = ""
    try:
        def haz(tipo_, f_, *a):
            try: f_(*a); hecho[tipo_] += 1
            except (Basta, SystemExit): raise
            except Exception as x: fallos.append(f"{tipo_} {a[1] if len(a) > 1 else ''}: {x!r}"[:200])
        if P["menu"] or not est["ligas"]: haz("menú", lista_de_ligas)
        # De la lista semanal, un séptimo cada día (o todas si es la primera vez)
        sinver = [i for i in est["ligas"] if not est["ligas"][i]]; cupo = -(-len(est["ligas"]) // 7) + 2
        for i in sinver + [i for i in P["ligas"] if i in est["ligas"]][:max(0, cupo - len(sinver))]: haz("listas de grupos", una_liga, i)
        nuevos = lambda: [g for g, x in est["faltan"].items() if not x[2] or dias(x[2], hoy) >= 30]
        for g in nuevos():
            c = comps.get(est["faltan"][g][0]) or est.get("nuevas", {}).get(est["faltan"][g][0])
            if c: haz("grupos nuevos", grupo, c, g, est["faltan"][g][1], True, True)
            else: fallos.append(f"grupo {g}: su liga no está en el menú"); est["menu"] = ""        # mañana se vuelve a leer el menú
        hor = set(P["horarios"])
        for g in P["resultados"]: haz("resultados", grupo, dueño[g], g, "", True, g in hor)
        for g in P["horarios"]:
            if g in dueño and est["g"].get(g, {}).get("cal") != hoy: haz("horarios", grupo, dueño[g], g, "", False, True)
    except Basta as x: corte = str(x)
    C = [c for c in comps.values() if c["groups"]]; est["nuevas"] = {i: {**c, "groups": []} for i, c in est.get("nuevas", {}).items() if i not in comps}
    C.sort(key=lambda c: (S.TY[c["type"]], S.ORDEN.index(c["cat"].replace(" femenino", "")) + 20 * c["cat"].endswith("femenino"))); S.hereda(C); ix = {}
    for c in C:
        for g in c["groups"]:
            for t in g.get("table") or g["teams"]: t[1] = ix.setdefault(t[1], len(ix)) if t[1] else -1
    vivos = {g["id"] for c in C for g in c["groups"]}; est["g"] = {g: e for g, e in est["g"].items() if g in vivos}
    quedan = [g for g in P["resultados"] if g in vivos and est["g"].get(g, {}).get("clas") != hoy]; fecha = viejo["updated"] if quedan or not w.n else ahora.date().isoformat()     # la fecha que ve el entrenador solo avanza si no quedó ningún resultado por mirar
    print(f"{k}: {w.n} páginas; {dict(hecho)}; quedan {len(quedan)} grupos con resultados por mirar, {len(est['faltan'])} grupos fuera" + (f". Parado: {corte}" if corte else "") + (f". Fallos: {len(fallos)}: " + " | ".join(fallos[:3]) if fallos else ""), flush=True)
    return (viejo["season"], viejo["sid"], fecha, C, {g: cal[g] for g in vivos}, ix), est, hecho, corte, fallos

def main():
    arg = sys.argv[1:]; k = next(a for a in arg if a in S.FEDS); tope = int(arg[arg.index("--tope") + 1]) if "--tope" in arg else TOPE; ahora = datetime.datetime.now(zoneinfo.ZoneInfo("Europe/Madrid")).replace(tzinfo=None)
    if "--plan" in arg:
        f = E / f"{k}.json"; P = plan(k, lee(L / f"{k}.json"), {g: c for f_ in (L / k / "cal").glob("*.json") for g, c in lee(f_)["g"].items()}, lee(f) if f.exists() else {"menu": "", "ligas": {}, "g": {}}, ahora)
        return print({a: b if isinstance(b, bool) else len(b) for a, b in P.items()})
    f = E / f"{k}.json"; w = Web(k, tope); falta = DESCANSO - (time.time() - (lee(f).get("fin", 0) if f.exists() else 0))
    if falta > 0: print(f"la pasada anterior acabó hace poco: espera de {falta / 60:.0f} minutos", flush=True); time.sleep(falta)
    datos, est, hecho, corte, fallos = al_dia(k, tope, ahora, w); est["fin"] = int(time.time())
    if not hecho and not corte and not fallos: return print("Nada pendiente.")
    if not hecho: sys.exit(f"No se ha podido leer nada: {corte or fallos[:1]}. Se queda como estaba.")
    with tempfile.TemporaryDirectory() as t:
        t = Path(t); com, fed = S.FEDS[k][:2]; S.guarda(t / k, k, com, fed, *datos); una(k, t, t / "sal", "--ver" in arg)
    if "--ver" not in arg: E.mkdir(exist_ok=True); (E / f"{k}.json").write_text(json.dumps(est, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    if len(fallos) > max(3, sum(hecho.values()) * .1): sys.exit("Demasiados grupos que no se entienden: " + " | ".join(fallos[:5]))

if __name__ == "__main__": main()
