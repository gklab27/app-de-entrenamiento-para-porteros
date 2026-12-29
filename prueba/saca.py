# Saca de las páginas ya leídas los datos de cada grupo (equipos, clasificación, calendario), sin pedir nada a ninguna web
import collections, gzip, hashlib, json, sys, time
from pathlib import Path
sys.path.insert(0, "."); import diario, sync_fed as S
D = Path("prueba/p"); w = diario.Web("gal", 0)
class Falta(Exception): pass
def get(r, minimo=3000):
    f = D / (hashlib.sha1(r.encode()).hexdigest()[:16] + ".gz")
    if not f.exists(): raise Falta(r)
    return gzip.decompress(f.read_bytes()).decode("iso-8859-15", "replace")
w.get = get; w.pide = None; sal = {}
for g, c, n in json.load(open("prueba/grupos.json")):
    cr = {}; cnt = collections.Counter()
    try: q, cal = S.un_grupo(w, "gal", 1000120, "22", c, g, n, "261229", None, cr, cnt)
    except Falta: continue
    sal[g] = [c, n, q, cal, cr, dict(cnt)]
json.dump(sal, open("prueba/leidos.json", "w"), ensure_ascii=False, separators=(",", ":")); print(len(sal), "grupos leídos")
