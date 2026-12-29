import gzip, hashlib, http.cookiejar, json, sys, time, urllib.request
from pathlib import Path
sys.path.insert(0, ".")
from sync_fed import UA
B = "https://www.futgal.es/pnfg"; P = float(sys.argv[1]); D = Path("prueba/p"); D.mkdir(exist_ok=True)
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar())); op.addheaders = [("User-Agent", UA), ("Accept-Encoding", "gzip")]
def pide(u):
    try:
        with op.open(u, timeout=60) as x: b = x.read(); return x.status, gzip.decompress(b) if x.headers.get("Content-Encoding") == "gzip" else b
    except Exception as e: return repr(e)[:120], b""
t0 = time.time(); s, b = pide(B + "/"); print("portada", s, len(b), flush=True)
for n, r in enumerate(json.load(open("prueba/rutas.json")), 1):
    if n == 1 and len(b) < 1500: print("EN BLANCO desde la portada: me paro"); break
    time.sleep(P); s, x = pide(f"{B}/NPcd/{r}"); print(n, s, len(x), f"{time.time() - t0:.0f} s", flush=True)
    if len(x) < 3000: print("EN BLANCO: me paro"); break
    (D / (hashlib.sha1(r.encode()).hexdigest()[:16] + ".gz")).write_bytes(gzip.compress(x))
else: print("TODAS BIEN")
