# Lee, a ritmo lento y sin insistir, los grupos que faltan de Galicia y guarda las páginas
import collections, gzip, hashlib, json, sys, time
from pathlib import Path
sys.path.insert(0, ".")
import diario, sync_fed as S
D = Path("prueba/p"); D.mkdir(exist_ok=True, parents=True); w = diario.Web("gal", int(sys.argv[2]), float(sys.argv[1])); pide = w.get; n0 = collections.Counter()
def get(r, minimo=3000):
    f = D / (hashlib.sha1(r.encode()).hexdigest()[:16] + ".gz")
    if f.exists(): n0["ya"] += 1; return gzip.decompress(f.read_bytes()).decode("iso-8859-15", "replace")
    s = pide(r, minimo); f.write_bytes(gzip.compress(s.encode("iso-8859-15", "replace"))); return s
TANDA, DESCANSO = 28, 3600; pide1 = w.pide
def con_descanso(url):
    # Mismo visitante todo el rato: 28 páginas, por debajo de las 31 que sirve la web, y una hora de descanso
    if w.n and w.n % TANDA == 0: print(f"TANDA de {TANDA} terminada con {w.n} páginas; descanso de una hora", f"{time.time() - t0:.0f} s", flush=True); time.sleep(DESCANSO); w.ult = 0
    return pide1(url)
w.pide = con_descanso; w.get = get; t0 = time.time(); corte = ""
for i, (g, c, n) in enumerate(json.load(open("prueba/grupos.json")), 1):
    try: q, cal = S.un_grupo(w, "gal", 1000120, "22", c, g, n, time.strftime("%y%m%d"), None, {}, collections.Counter())
    except diario.Basta as x: corte = str(x); break
    except Exception as x: print("FALLO", g, n, repr(x)[:150]); continue
    print(i, g, n, "sin calendario" if not q else f"{len(q.get('table') or q['teams'])} equipos", w.n, f"{time.time() - t0:.0f} s", flush=True)
print("PARADO:" if corte else "COMPLETO", corte, w.n, "páginas", dict(n0))
