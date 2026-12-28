#!/usr/bin/env python3
"""Comunitat Valenciana: equipos y calendarios de los PDF oficiales que la FFCV publica en sus noticias, abiertos a todo el mundo.
La web de resultados de esta federación bloquea a los programas y aquí no se toca: por eso esta comunidad va sin resultados ni clasificación.

  python3 sync_ffcv.py salida         deja en salida/val/ un raw.json y un cal/NN.json como los de sync_fed.py

Busca en el mapa del sitio las noticias de grupos y calendarios de la temporada, baja sus PDF de uno en uno, con pausa, y los lee con
pdftotext (paquete poppler-utils)."""
import collections, datetime, hashlib, html, json, os, re, subprocess, sys, time, urllib.parse, urllib.request
from pathlib import Path
from sync_fed import FUERA, MIN, ORDEN, TY, UA, categoria, clave, fecha, guarda, minutos

WEB, HOY = "https://ffcv.es/wp/", datetime.date.today()
AÑO = HOY.year if HOY.month > 6 else HOY.year - 1
VAL = dict(p.split(":") for p in """lliga:liga preferent:preferente segona:segunda juvenil:juvenil alevi:alevín alevin:alevín benjami:benjamín benjamin:benjamín prebenjami:prebenjamín prebenjamin:prebenjamín cadet:cadete autonomica:autonómica
 autonòmica:autonómica promocio:promoción federacio:federación divisio:división comunitat:comunitat veterans:veteranos futsal:fútbol_sala territorial:territorial federacion:federación division:división
 alevi:alevín aleví:alevín benjamí:benjamín prebenjamí:prebenjamín únic:único futbol:fútbol valenta:valenta grup:grupo alevín:alevín benjamín:benjamín""".split())

def pide(url, f, pausa=3):
    if not f.exists() or f.stat().st_size < 1000:
        for i in range(4):
            time.sleep(pausa * (1 + 2 * i))
            try:
                u = urllib.parse.quote(html.unescape(url), safe=":/%?=&"); b = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=40).read()
                if len(b) >= 1000: f.write_bytes(b); break
            except Exception as e:
                if getattr(e, "code", 0) == 404: return None
                if i == 3: raise RuntimeError(f"{url}: {e}")
    return f.read_bytes()

def noticias(d):
    """Las que anuncian grupos o calendarios de la temporada, de junio a febrero."""
    ix = pide(WEB + "sitemap.xml", d / "sitemap.xml").decode(); us = set(); meses = "|".join([f"{AÑO}/(?:0[6-9]|1[0-2])", f"{AÑO + 1}/0[12]"])
    for m in re.findall(r"https?://[^<\]\s]*post-sitemap\d*\.xml", ix):
        s = pide(m, d / m.rsplit("/", 1)[1]).decode("utf-8", "replace"); us |= set(re.findall(rf"https?://[^<\]\s]+/(?:{meses})/[^<\]\s]+/(?=[<\]\s])", s))
    return sorted(u for u in us if re.search(r"grupos?-|calendario", u) and not re.search(r"circular|copa|televisara|reune|sorteara|sorteo|seleccio|playa|convoc|municipal", u))

def pdfs(u, d):
    s = pide(u, d / (hashlib.sha1(u.encode()).hexdigest()[:12] + ".html")).decode("utf-8", "replace"); s = s[max(0, s.find("entry-content")):]
    return list(dict.fromkeys(re.findall(r'href="([^"]+/uploads/20\d\d/\d\d/[^"]+\.pdf)"', s, re.I)))

nombre = lambda t: re.sub(r"\s+", " ", re.sub(r"[´`]", "'", t)).strip(" .")
def lee(f):
    """Calendario oficial: portada con la lista numerada de equipos y después las jornadas en dos columnas, ida y vuelta (o una sola).
    Se usa la posición de cada palabra: el guion que separa a los dos equipos cae siempre en la misma vertical, y los nombres largos
    ocupan dos líneas alrededor de él."""
    t = subprocess.run(["pdftotext", "-layout", str(f), "-"], capture_output=True, text=True).stdout; m = re.search(r"Calendario de Competiciones\s+(.+?)\s{3,}Temporada\s+(\d{4}-\d{4})", t)
    if not m: return None
    eq = [nombre(re.sub(r"\s*\(\d+\)\s*$", "", x)) for x in re.findall(r"^\s*\d{1,2}\.-\s+(.+?)\s*$", t.split("\f")[0], re.M)]; eq = [e for e in eq if e and not re.match(r"(?i)descansa", e)]; ix = {clave(e): e for e in eq}
    b = subprocess.run(["pdftotext", "-bbox", str(f), "-"], capture_output=True, text=True).stdout; J, raras = {}, set(); act = {}
    pags = [[(float(x), (float(y) + float(y2)) / 2, float(x2), html.unescape(w)) for x, y, x2, y2, w in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', p)] for p in b.split("<page ")[1:]]
    G = collections.Counter(round(w[0]) for p in pags[1:] for w in p if w[3] == "-"); ejes = []
    for x, n in G.most_common():
        if n > .2 * G.most_common(1)[0][1] and all(abs(x - e) > 60 for e in ejes): ejes.append(x)
    ejes = sorted(ejes)[:2]; corte = sum(ejes) / 2 if len(ejes) == 2 else 9e9
    for pg in pags[1:]:
        for c, eje in enumerate(ejes):
            ws = sorted((w for w in pg if (w[0] >= corte) == bool(c)), key=lambda w: (w[1], w[0])); cab = []
            for k, w in enumerate(ws[:-2]):
                if w[3] == "Jornada" and ws[k + 1][3].isdigit() and re.fullmatch(r"\(\d\d-\d\d-\d{4}\)", ws[k + 2][3]): cab.append((w[1], int(ws[k + 1][3]), fecha(ws[k + 2][3].strip("()"))))
            filas = [(w[1], [], []) for w in ws if w[3] == "-" and abs(w[0] - eje) < 4]
            for w in ws:
                if w[3] == "-" and abs(w[0] - eje) < 4 or not filas or any(abs(w[1] - y) < 3 for y, *_ in cab): continue
                r = min(filas, key=lambda r: abs(r[0] - w[1]))
                if abs(r[0] - w[1]) < 11: r[1 if w[2] <= eje + 1 else 2].append(w)
            for y, n, d in cab: J.setdefault(n, [d, []])
            for y, izq, der in filas:
                n = next((n for h, n, d in reversed(cab) if h < y), act.get(c))
                if n is None: continue
                par = [clave(nombre(" ".join(w[3] for w in sorted(z, key=lambda w: (round(w[1]), w[0]))))) for z in (izq, der)]
                if all(q in ix or q.startswith("DESCANSA") for q in par): J[n][1].append((ix.get(par[0]), ix.get(par[1])))
                else: raras.add(" - ".join(par))
            if cab: act[c] = cab[-1][1]
    return {"titulo": m[1].strip(), "temp": m[2], "equipos": eq, "jornadas": J, "raras": raras}

def titulo(t):
    m = re.match(r"(.+?),?\s*(?:Grupo?|Gr\.?)\s*[-.:]?\s*(\w+)\s*$", t, re.I); liga, g = (m[1], m[2]) if m else (t, ""); ws = []
    for i, w in enumerate(re.sub(r"\s+", " ", liga.strip(" ,-")).split(" ")):
        l = VAL.get(w.lower(), w.lower()); ws += [p if i and p in ("de", "del", "la", "y", "a", "sala") else p.upper() if p in ("ffcv", "rfef", "ii", "iii", "vi", "viii") else p[:1].upper() + p[1:] for p in l.split("_")]
    liga = re.sub(r"\s+de$", "", " ".join(ws)); m = re.match(r"(.+), (Nord|Sud)$", liga); liga, g = (m[1], m[2]) if m else (liga, g)
    return liga, "Grupo único" if not g or re.fullmatch(r"(?i)[uú]nic[ao]?", g) else "Grupo " + (g.capitalize() if len(g) > 2 and not re.fullmatch(r"(?i)[ivx]+", g) else g.upper())

def main():
    sal = Path(sys.argv[1]); d = Path(os.environ.get("FED_CACHE", sal / "leido")) / "val"; d.mkdir(parents=True, exist_ok=True); comps, cals, mal, vistos = {}, {}, [], set(); ymd = HOY.strftime("%y%m%d")
    for u in noticias(d):
        for p in pdfs(u, d):
            if p in vistos: continue
            vistos.add(p); f = d / (hashlib.sha1(p.encode()).hexdigest()[:12] + ".pdf")
            try: q = lee(f) if pide(p, f) else None
            except Exception as e: mal.append(str(e)); continue
            if not q or q["temp"] != f"{AÑO}-{AÑO + 1}" or FUERA.search(q["titulo"]): continue
            n = len(q["equipos"]); tocan = sum(len(j[1]) for j in q["jornadas"].values())
            liga, g = titulo(q["titulo"]); tx = u + " " + liga; sala = re.search(r"sala|futsal", tx, re.I); f8 = re.search(r"alev|benjam|futbol-8|f-?8", tx, re.I); t = "Fútbol sala" if sala else "Fútbol 8" if f8 else "Fútbol 11"
            if n < 4 or any(sum(all(m) for m in j[1]) != n // 2 for j in q["jornadas"].values()) or not tocan: mal.append(f"{q['titulo']}: {n} equipos y {collections_txt(q)}"); continue
            if sala: liga = re.sub(r"\s+de$", "", re.sub(r"\s*(?:Futsal|Fútbol sala|Fútbol Sala)\b", "", liga, flags=re.I).strip()) or liga
            cat = categoria(liga, u.rsplit("/", 2)[1].replace("-", " ")); cat += "" if cat.endswith("femenino") or not re.search(r"valenta|futfem|femen", tx, re.I) else " femenino"
            c = comps.setdefault((t, cat, liga), {"id": "val-" + hashlib.sha1((t + cat + liga).encode()).hexdigest()[:10], "name": liga, "type": t, "ty": TY[t], "cat": cat, "min": minutos(t, cat), "groups": []}); gid = c["id"] + "-" + re.sub(r"\W", "", g.split()[-1].lower())
            if gid in cals: continue
            T = {e: i for i, e in enumerate(q["equipos"])}; rs = []
            for j, (dia, ms) in sorted(q["jornadas"].items()):
                libres = [T[x] for m in ms for x in m if x and not all(m)]; rs.append([str(j), dia, [[T[a], T[b], None, None, 0, 0, -1] for a, b in ms if a and b]] + ([libres] if libres else []))
            c["groups"].append({"id": gid, "name": g, "teams": sorted([e, -1] for e in q["equipos"])}); cals[gid] = {"t": q["equipos"], "f": [], "r": rs}
    orden = lambda c: (TY[c["type"]], ORDEN.index(c["cat"].replace(" femenino", "")) + 20 * c["cat"].endswith("femenino")); L = sorted(comps.values(), key=orden)
    for c in L: c["groups"].sort(key=lambda g: (len(g["name"]), g["name"]))
    print(f"val: {len(L)} ligas, {len(cals)} grupos, {sum(len(c['t']) for c in cals.values())} equipos, {sum(len(j[2]) for c in cals.values() for j in c['r'])} partidos"); [print("  sin leer:", m) for m in mal]
    if len(cals) < 20 or len(mal) > .15 * len(vistos): sys.exit("MAL val: descarga incompleta")
    guarda(sal / "val", "val", "Comunitat Valenciana", "FFCV", f"{AÑO}-{AÑO + 1}", "", HOY.isoformat(), L, cals, {}, "https://ffcv.es")

collections_txt = lambda q: ", ".join(f"J{n}: {len(j[1])}" for n, j in list(q["jornadas"].items())[:4]) + "".join(" · " + r for r in list(q.get("raras", ()))[:2])
if __name__ == "__main__": main()
