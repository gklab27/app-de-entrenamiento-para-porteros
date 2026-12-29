# Lector diario: rehacer un grupo con lo guardado no cambia nada, pide lo justo, se para cuando la web lo pide y no da por puesto al día lo que no lo está. Sin conexión
import collections, copy, datetime, json, sys, tempfile; from pathlib import Path; R = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(R)); sys.dont_write_bytecode = True
import diario as D, sync_fed as S
mal = []; ok = lambda c, m: None if c else mal.append(m)
k = sys.argv[1] if len(sys.argv) > 1 else "ast"; d = json.loads((R / f"ligas/{k}.json").read_text(encoding="utf-8")); cal = {g: c for f in sorted((R / "ligas" / k / "cal").glob("*.json")) for g, c in json.loads(f.read_text(encoding="utf-8"))["g"].items()}
ultimo = datetime.datetime.fromisoformat(d["updated"]); ymd = ultimo.strftime("%y%m%d")

# 1. Ida y vuelta: calendario y tabla guardados → un_grupo → lo mismo
n = 0
for c in d["comps"]:
    for g in c["groups"]:
        v = cal[g["id"]]; T = {"day": g.get("day", 0), "date": g.get("date", ""), "zones": g.get("zones", []), "table": [[t[0], "", *t[2:]] for t in g.get("table", [])]}; esc = {(g["id"], S.clave(t[0])): "" for t in g.get("table") or g["teams"]}
        for t in v["t"]: esc.setdefault((g["id"], S.clave(t)), "")
        g2, v2 = S.un_grupo(None, k, 0, "", "", g["id"][4:], "", ymd, v, esc, collections.Counter(), jor=D.jornadas(v), tabla=T, cruzada=False)
        if not g2: ok(False, f"{g['id']}: desaparece"); continue
        ok(v2 == v, f"{g['id']}: cambia el calendario"); a, b = g.get("table") or g["teams"], g2.get("table") or g2["teams"]; ok([[x[0], *x[2:]] for x in a] == [[x[0], *x[2:]] for x in b] or not g.get("table"), f"{g['id']}: cambia la tabla"); ok({x[0] for x in a} == {x[0] for x in b}, f"{g['id']}: cambian los equipos"); n += 1
print(f"{k}: {n} grupos de ida y vuelta")

# 2. Cuándo se mira un partido sin resultado
v = lambda *ms: {"t": ["A", "B"], "f": [], "r": [["1", "270109", [[0, 1, *m, -1] for m in ms]]]}; a = lambda s: datetime.datetime.strptime(s, "%y%m%d %H%M")
ok(D.espera(v((None, None, 0, "1600")), a("270109 1800")) == "", "mira un partido sin acabar"); ok(D.espera(v((None, None, 0, "1600")), a("270109 1840")) == "270109", "no mira uno acabado")
ok(D.espera(v((None, None, 0, 0)), a("270109 2200")) == "", "sin hora, el mismo día"); ok(D.espera(v((None, None, 0, 0)), a("270110 0300")) == "270109", "sin hora, al día siguiente"); ok(D.espera(v((1, 0, 0, "1600")), a("270110 0300")) == "", "con resultado"); ok(D.espera(v((None, None, "270116", "1600")), a("270110 0300")) == "", "aplazado")
ok(D.toca("", "270109", "270110") and D.toca("270109", "270109", "270110") and D.toca("270110", "270109", "270111"), "a la mañana siguiente se mira"); ok(not D.toca("270119", "270109", "270121") and D.toca("270119", "270109", "270128") and not D.toca("270401", "270109", "270420"), "espacia los que no llegan")

# 3. Una web de mentira con los datos de la app: se quitan resultados y se comprueba que vuelven, el tope y la respuesta en blanco
def web(tope, blanco=0):
    w = D.Web.__new__(D.Web); w.tope, w.n, w.pidio = tope, 0, []
    def get(ruta, minimo=0):
        if w.n >= tope: raise D.Basta("tope del día")
        w.n += 1; w.pidio.append(ruta)
        if blanco and w.n >= blanco: raise D.Basta("respuesta en blanco")
        return ruta
    w.get = get; return w
gid = lambda r: k + "-" + r.split("odgrupo=")[1].split("&")[0]; por = {g["id"]: g for c in d["comps"] for g in c["groups"]}
def leida(r):
    g = por[gid(r)]; v = cal[g["id"]]; res = {(int(j[0]), S.clave(v["t"][m[0]]), S.clave(v["t"][m[1]])): (m[2], m[3]) for j in v["r"] for m in j[2] if m[2] is not None}
    return {"day": g.get("day", 0), "date": g.get("date", ""), "zones": g.get("zones", []), "table": [[t[0], "", *t[2:]] for t in g.get("table", [])]}, res
S.lee_clasificacion = leida; S.lee_calendario = lambda r: D.jornadas(cal[gid(r)]); S.lee_cruzada = lambda r: {}
con = [g for g in por.values() if g.get("table") and any(m[2] is not None and "0" < (m[4] or j[1] or "9") <= ymd for j in cal[g["id"]]["r"] for m in j[2])][:30]; roto = copy.deepcopy(cal); quita = 0
for g in con:
    m = [m for j in roto[g["id"]]["r"] for m in j[2] if m[2] is not None and "0" < (m[4] or j[1] or "9") <= ymd][-1]; m[2] = m[3] = None; quita += 1
def corre(tope, blanco=0, est=None):
    with tempfile.TemporaryDirectory() as t:
        t = Path(t); (t / "ligas" / k / "cal").mkdir(parents=True); (t / "ligas" / f"{k}.json").write_text(json.dumps(d)); (t / "ligas" / k / "cal" / "00.json").write_text(json.dumps({"g": roto})); (t / "estado").mkdir()
        (t / "estado" / f"{k}.json").write_text(json.dumps(est or {"menu": ymd, "ligas": {c["id"]: ymd for c in d["comps"]}, "g": {g: {"cal": ymd, "clas": ""} for g in por}})); D.L, D.E = t / "ligas", t / "estado"; w = web(tope, blanco)
        return (*D.al_dia(k, tope, ultimo + datetime.timedelta(days=1, hours=3), w), w)
(datos, est, hecho, corte, fallos, w) = corre(5000); nuevo = datos[4]; ok(not fallos, f"fallos {fallos[:2]}")
ok(all(nuevo[g["id"]] == cal[g["id"]] for g in con), "no recupera los resultados que faltaban"); ok(all(nuevo[g] == cal[g] for g in cal), "cambia grupos que no tocaba"); ok(datos[2] == (ultimo + datetime.timedelta(days=1)).date().isoformat(), "no avanza la fecha")
ok(len(w.pidio) == len(set(w.pidio)), "pide dos veces lo mismo"); esperan = sum(bool(D.espera(v_, ultimo + datetime.timedelta(days=1, hours=3))) for v_ in roto.values()); ok(sum("Clasificacion" in r for r in w.pidio) <= esperan, "pide clasificaciones de grupos que no esperan nada"); print(f"{quita} resultados quitados y recuperados con {w.n} páginas ({esperan} grupos esperaban algo)")
(datos, est, hecho, corte, fallos, w) = corre(5); ok(w.n == 5 and corte and hecho["resultados"] and datos[2] == d["updated"], f"tope: {w.n} {corte} {datos[2]}"); (datos, est, hecho, corte, fallos, w) = corre(5000, 4); ok(w.n == 4 and "blanco" in corte and datos[2] == d["updated"] and set(datos[4]) == set(cal), f"en blanco: {w.n} {corte}")

# 4. El ritmo: una hora de descanso cada 28 páginas, sin empezar una tanda que no quepa en la pasada, y sin contar los partidos del mismo día
reloj = [1e9]; duerme = []; t_, sl_, pi_ = D.time.time, D.time.sleep, S.Web.pide; D.time.time = lambda: reloj[0]
def pausa(x): duerme.append(x); reloj[0] += x
def pagina(s, url): s.n += 1; reloj[0] += D.PAUSA; return b"x" * 5000
D.time.sleep = pausa; S.Web.pide = pagina
def lee_hasta(inicio):
    duerme.clear(); w = D.Web(k, D.TOPE); w.t0 = reloj[0] - inicio
    try:
        while True: w.get("x")
    except D.Basta as x: return w.n, len(duerme), str(x)
a_, b_ = lee_hasta(0), lee_hasta(3600); ok(a_ == (140, 4, "tope del día"), f"ritmo: {a_}"); ok(b_[:2] == (112, 3) and "tiempo" in b_[2], f"ritmo con espera previa: {b_}")
g0 = next(g for g in con); hoy_ = datetime.datetime.strptime(ymd, "%y%m%d") + datetime.timedelta(days=1); uno = {g: {"t": [], "f": [], "r": []} for g in cal}; uno[g0["id"]] = {"t": ["A", "B"], "f": [], "r": [["1", hoy_.strftime("%y%m%d"), [[0, 1, None, None, 0, "1000", -1]]]]}
E0 = {"menu": hoy_.strftime("%y%m%d"), "ligas": {}, "g": {g: {"cal": hoy_.strftime("%y%m%d"), "clas": ""} for g in cal}}; mira = lambda dia, h: D.plan(k, d, uno, E0, hoy_ + datetime.timedelta(days=dia, hours=h))["resultados"]
ok(mira(0, 20) == [] and mira(1, 1) == [g0["id"]] and mira(1, 13) == [g0["id"]], f"partidos del mismo día: {mira(0, 20)} {mira(1, 1)}")
# Sin nada pendiente no pide nada y acaba bien; si la pasada anterior acabó hace poco, espera lo que falte para la hora
with tempfile.TemporaryDirectory() as t:
    t = Path(t); (t / "ligas" / k / "cal").mkdir(parents=True); (t / "ligas" / f"{k}.json").write_text(json.dumps(d)); (t / "ligas" / k / "cal" / "00.json").write_text(json.dumps({"g": {g: {**v_, "r": []} for g, v_ in cal.items()}})); (t / "estado").mkdir(); D.L, D.E = t / "ligas", t / "estado"
    real = datetime.datetime.now().strftime("%y%m%d"); antes = {"menu": real, "ligas": {c["id"]: real for c in d["comps"]}, "g": {g: {"cal": real, "clas": real} for g in cal}, "fin": reloj[0] - 600}; (t / "estado" / f"{k}.json").write_text(json.dumps(antes)); duerme.clear(); av = sys.argv; sys.argv = ["diario.py", k]
    try: D.main(); ok(duerme == [3000] and json.loads((t / "estado" / f"{k}.json").read_text()) == antes, f"nada pendiente: {duerme}")
    except SystemExit as x: ok(False, f"nada pendiente acaba mal: {x}")
    sys.argv = av
D.time.time, D.time.sleep, S.Web.pide = t_, sl_, pi_
print("\n".join(mal[:12]) or "sin errores"); sys.exit(bool(mal))
