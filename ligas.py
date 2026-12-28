#!/usr/bin/env python3
"""Actualiza en la app las ligas de las demás comunidades y las nacionales: ligas/clave.json, ligas/clave/cal y ligas/clave/escudos.
Cada federación va por su cuenta: descarga en una carpeta temporal, comprueba y solo entonces copia. Si una falla o sus datos no cuadran,
se queda con lo que tenía y las demás siguen. Al final dice qué ha pasado con cada una y sale con error si alguna no se ha podido poner al día.

  python3 ligas.py                    todas (la lectura tarda entre 5 minutos y 1 hora y media, según la federación)
  python3 ligas.py gal ast            solo esas
  python3 ligas.py --de carpeta gal   sin descargar: usa lo que dejó sync_fed.py en esa carpeta
  python3 ligas.py --ver              comprueba sin copiar nada

Las claves están en sync_fed.py. Necesita: pip install scipy pillow numpy ncnn"""
import collections, json, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from sync_fed import FEDS, clave

R = Path(__file__).resolve().parent; L = R / "ligas"
TODAS = [*FEDS, "val"]            # la Comunitat Valenciana va aparte: calendarios en PDF (sync_ffcv.py)
lee = lambda f: json.loads(Path(f).read_text(encoding="utf-8"))
filas = lambda g: g.get("table") or g["teams"]

def cuenta(d, cal):
    gs = [g for c in d["comps"] for g in c["groups"]]; n = {"ligas": len(d["comps"]), "grupos": len(gs), "equipos": sum(len(filas(g)) for g in gs), "resultados": 0, "partidos": 0}
    for f in Path(cal).glob("*.json"):
        for g in lee(f)["g"].values():
            for j in g["r"]:
                for m in j[2]: n["partidos"] += 1; n["resultados"] += m[2] is not None
    return n

def cuadra(d, cal):
    """Proporción de filas de la clasificación que salen exactas al sumar los resultados descargados."""
    P = {g: c for f in Path(cal).glob("*.json") for g, c in lee(f)["g"].items()}; bien = todas = 0
    for g in (g for c in d["comps"] for g in c["groups"] if g.get("table")):
        q = P[g["id"]]; dos = []
        for tope in (999, g["day"] or 999):                 # con todos los resultados o, si la tabla va por detrás, solo hasta su jornada
            S = collections.defaultdict(lambda: [0] * 6); dos.append(S)
            for j in q["r"]:
                for a, b, x, y, *_ in j[2] if int(j[0]) <= tope else ():
                    if x is not None:
                        for e, f, c in ((a, x, y), (b, y, x)): s = S[q["t"][e]]; s[0] += 1; s[1] += f > c; s[2] += f == c; s[3] += f < c; s[4] += f; s[5] += c
        for t in g["table"]: todas += 1; bien += any(S[t[0]] == t[2:8] for S in dos)
    return bien / max(1, todas)

def comodines(raw):
    """Dibujos que la federación pone a los clubes sin escudo: el mismo archivo en equipos que no comparten ni una palabra del nombre."""
    de = collections.defaultdict(set)
    for c in raw["comps"]:
        for g in c["groups"]:
            for t in filas(g):
                if t[1] >= 0: de[t[1]].add(t[0])
    malos = set()
    for i, ns in de.items():
        if raw["crests"][i][0] == "#" or len(ns) < 6: continue
        pal = collections.Counter(p for n in ns for p in {x for x in clave_palabras(n)})
        if not pal or pal.most_common(1)[0][1] < .34 * len(ns): malos.add(i)
    return malos

NADA = {"CLUB", "DEPORTIVO", "FUTBOL", "FUTBOLSALA", "SALA", "ESCUELA", "ATLETICO", "UNION", "AGRUPACION", "SOCIEDAD", "CULTURAL", "FEMENINO", "ASOCIACION", "MUNICIPAL"}
clave_palabras = lambda n: [p for p in (clave(x) for x in n.replace("-", " ").split()) if len(p) > 3 and p not in NADA]

def una(k, de, tmp, ver):
    raw = lee(de / k / "raw.json"); malos = comodines(raw); t = tmp / k; t.mkdir(parents=True); shutil.copytree(de / k / "cal", t / "cal")
    for c in raw["comps"]:
        for g in c["groups"]:
            for f in filas(g): f[1] = -1 if f[1] in malos else f[1]
    (t / "raw.json").write_text(json.dumps(raw, ensure_ascii=False), encoding="utf-8"); src = de / k / "escudos"; antes = L / f"{k}.json"
    subprocess.run([sys.executable, R / "escudos.py", t / "raw.json", src, t / "out", *([antes] if antes.exists() else []), "--hd=256"], check=True)
    out = t / "out"; new = lee(out / "rffm.json"); b = cuenta(new, out / "cal"); q = cuadra(new, out / "cal"); mal = []; a = {}
    if antes.exists():
        old = lee(antes); a = cuenta(old, L / k / "cal")
        if old["season"] != new["season"]: print(f"{k}: temporada nueva, {new['season']}")
        else: mal += [f"{x}: baja de {a[x]} a {b[x]}" for x in a if b[x] < a[x] * (.98 if x == "resultados" else .85)]
        mal += [f"las láminas {x} que ya había no se conservan" for x in ("sheets", "hd") if new[x][:len(old[x])] != old[x]]
    if q < .93 and k != "val": mal.append(f"solo cuadran con sus resultados el {q:.0%} de las filas de clasificación")
    mal += [f"falta la lámina {n}" for n in new["sheets"] + new["hd"] if n and not (L / k / "escudos" / n).exists() and not (out / "escudos" / n).exists()]
    if len(list((out / "cal").glob("*.json"))) != new["cals"]: mal.append("no coinciden los archivos de calendario")
    print(f"{k}: {b}, cuadran {q:.1%} de las filas" + (f" ({b['resultados'] - a['resultados']:+d} resultados)" if a else "") + (f", {len(malos)} dibujos de «sin escudo»" if malos else ""), flush=True)
    if mal: raise RuntimeError("; ".join(mal))
    if ver: return
    (L / k / "escudos").mkdir(parents=True, exist_ok=True); shutil.rmtree(L / k / "cal", ignore_errors=True); shutil.copytree(out / "cal", L / k / "cal")
    for f in (out / "escudos").glob("*.webp"): shutil.copy(f, L / k / "escudos" / f.name)
    shutil.copy(out / "rffm.json", antes)

def main(tmp):
    arg = sys.argv[1:]; ver = "--ver" in arg; de = Path(arg[arg.index("--de") + 1]) if "--de" in arg else None; ks = [a for a in arg if a in TODAS] or list(TODAS); mal = {}
    if not de:
        de = tmp / "raw"; orden = [(R / "sync_fed.py", [k for k in ks if k != "val"]), (R / "sync_ffcv.py", [])]; ps = [subprocess.Popen([sys.executable, "-u", f, de, *a], stdout=subprocess.PIPE, text=True) for f, a in orden if a or "val" in ks and f.name == "sync_ffcv.py"]
        for t in [p.communicate()[0] for p in ps]: print(t); mal.update({l[4:7]: l[9:].strip() for l in t.splitlines() if l.startswith("MAL ")})
    for k in ks:                                       # una a una: la restauración de escudos ya usa todos los procesadores
        if k in mal or not (de / k / "raw.json").exists(): mal.setdefault(k, "sin descargar"); continue
        try: una(k, de, tmp / "sal", ver)
        except Exception as e: mal[k] = str(e)
    print("AL DÍA:", ", ".join(k for k in ks if k not in mal) or "ninguna")
    if mal: sys.exit("SE QUEDAN COMO ESTABAN:\n- " + "\n- ".join(f"{k}: {e}" for k, e in mal.items()))

if __name__ == "__main__":
    L.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as t: main(Path(t))
