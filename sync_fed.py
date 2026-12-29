#!/usr/bin/env python3
"""Descarga las ligas de las demás federaciones territoriales y de la RFEF: grupos, clasificaciones, resultados y calendarios.
Todas publican sus competiciones con la misma plataforma (pNFG), así que un solo lector sirve para todas.

  python3 sync_fed.py salida [clave ...]     deja en salida/clave/ un raw.json y un cal/NN.json como los de sync_rffm.py

Por cada grupo lee tres páginas públicas: el calendario extendido (fecha, hora y campo), la clasificación (que trae escritos los
resultados de su jornada) y, si faltan resultados anteriores, la tabla cruzada. Los escudos salen de una cuarta página que solo se
pide para los equipos nuevos. El calendario codifica algunos goles para que no los lea un programa: esos no se tocan, los resultados
se toman siempre de las páginas que los dan escritos.
Va de una en una y con pausa en cada federación, y guarda lo leído para poder seguir si se corta. No descarga datos de jugadores ni
de árbitros. La autorización de las federaciones para usar estos datos la tiene el dueño de la app."""
import collections, datetime, gzip, hashlib, html, http.cookiejar, json, os, re, sys, threading, time, urllib.error, urllib.request
from pathlib import Path

R = Path(__file__).resolve().parent
UA = "Mozilla/5.0 (compatible; competition-sync/1.0)"
PAUSA, DESCANSO = 7, 180          # segundos entre dos páginas de la misma federación, y descanso cuando contesta en blanco
# clave: (comunidad, federación, web, código del menú de resultados, código del menú de competiciones)
FEDS = {
    "and": ("Andalucía", "RFAF", "www.rfaf.es/pnfg", 1000120, 1000123),
    "ara": ("Aragón", "FAF", "www.futbolaragon.com/pnfg", 1000120, 1000123),
    "ast": ("Asturias", "RFFPA", "www.asturfutbol.es/pnfg", 1000120, 1000123),
    "bal": ("Illes Balears", "FFIB", "www.ffib.es/Fed", 1000110, 1000113),
    "gcn": ("Canarias · Las Palmas", "RFIFLP", "www.rfiflp.com/pnfg", 1000120, 1000123),
    "tfe": ("Canarias · Tenerife", "FTF", "www.ftf.es/pnfg", 1000120, 1000123),
    "cnt": ("Cantabria", "RFCF", "www.rfcf.es/pnfg", 1000120, 1000123),
    "clm": ("Castilla-La Mancha", "FFCM", "www.ffcm.es/pnfg", 1000120, 1000123),
    "cyl": ("Castilla y León", "RFCYLF", "www.rfcylf.es/pnfg", 1000120, 1000123),
    "ceu": ("Ceuta", "RFFCE", "www.rffce.es/pnfg", 1000120, 1000123),
    "ext": ("Extremadura", "FEXF", "www.fexfutbol.com/pnfg", 1000120, 1000123),
    "gal": ("Galicia", "RFGF", "www.futgal.es/pnfg", 1000120, 1000123),
    "rio": ("La Rioja", "FRF", "www.frfutbol.com/pnfg", 1000120, 1000123),
    "mel": ("Melilla", "RFMF", "www.rfmf.es/pnfg", 1000120, 1000123),
    "mur": ("Región de Murcia", "FFRM", "www.ffrm.es/pnfg", 1000120, 1000123),
    "nav": ("Navarra", "FNF", "www.futnavarra.es/pnfg", 1000120, 1000123),
    "ala": ("País Vasco · Álava", "FAF-AFF", "www.faf-aff.eus/pnfg", 1000120, 1000123),
    "biz": ("País Vasco · Bizkaia", "FVF-BFF", "www.fvf-bff.eus/pnfg", 1000120, 1000123),
    "gip": ("País Vasco · Gipuzkoa", "FGF-GFF", "www.gipuzkoafutbola.eus/pnfg", 1000120, 1000123),
    "nac": ("Ligas nacionales", "RFEF", "resultados.rfef.es/pnfg", 1000120, None),
}

class Web:
    """Una sesión por federación, de una petición en una, con pausa, reintentos y memoria en disco."""
    def __init__(s, k, cache, pausa=PAUSA, horas=20):
        s.base = f"https://{FEDS[k][2]}"; s.pausa, s.horas, s.dir = pausa, horas, Path(cache) / k; s.dir.mkdir(parents=True, exist_ok=True); s.n = s.mal = s.blancas = 0; s.ult = 0; s.nueva()
    def nueva(s):
        s.op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar())); s.op.addheaders = [("User-Agent", UA), ("Accept-Encoding", "gzip")]; s.lista = False
    def pide(s, url):
        time.sleep(max(0, s.ult + s.pausa - time.time())); s.n += 1
        try:
            with s.op.open(url, timeout=60) as r: b = r.read(); return gzip.decompress(b) if r.headers.get("Content-Encoding") == "gzip" else b
        finally: s.ult = time.time()
    def get(s, ruta, minimo=3000):
        f = s.dir / (hashlib.sha1(ruta.encode()).hexdigest()[:16] + ".gz")
        if f.exists() and time.time() - f.stat().st_mtime < s.horas * 3600: return gzip.decompress(f.read_bytes()).decode("iso-8859-15", "replace")
        # Las federaciones limitan las páginas que sirven a cada visitante: al pasarse, contestan en blanco. Por eso el ritmo es el de PAUSA,
        # y si aun así llega una en blanco se deja descansar la web; nunca se insiste ni se abre otra sesión para esquivar el límite.
        for i in range(4):
            try:
                if not s.lista: s.pide(s.base + "/"); s.lista = True
                b = s.pide(f"{s.base}/NPcd/{ruta}")
                if len(b) >= minimo: f.write_bytes(gzip.compress(b, 6)); s.blancas = 0; return b.decode("iso-8859-15", "replace")
                e = f"respuesta en blanco ({len(b)} bytes)"; s.blancas += 1; espera = DESCANSO
                if s.blancas >= 6: raise SystemExit(f"MAL {s.dir.name}: la web pide parar (seis respuestas en blanco seguidas)")
            except urllib.error.HTTPError as x:
                e = f"HTTP {x.code}"; espera = 30 * (i + 1)
            except Exception as x: e = repr(x); espera = 15 * (i + 1)
            s.mal += 1; time.sleep(espera)
        raise RuntimeError(f"{ruta}: {e}")

txt = lambda t: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t or "")).replace("\x80", "€").replace("\xa0", " ")).strip()
junta = lambda s: re.sub(r"\s+", " ", s)
clave = lambda n: re.sub(r"[\s\"'´`’.,()]+", "", n).upper()
fecha = lambda d: d[8:10] + d[3:5] + d[0:2] if re.fullmatch(r"\d\d-\d\d-20\d\d", d or "") else ""

# ── Nombres
FUERA = re.compile(r"COPA|KOPA|TROFEO|TORNEO|FIESTA|AMISTOS|LAGUNARTEKO|SELECCI|ELIMINAT|PLAY.?OFF|\bFINAL(?:ES)?\b|SEMIFINAL|JORNADA INICIAL|CONCENTRACI|MEMORIAL|PLAYA|GAELIC|GAÉLIC|WALKING|SUPERLIGA VALORES|\bE-?SPORT|PRUEBA", re.I)
TILDES = dict(p.split(":") for p in """division:división autonomica:autonómica autonomico:autonómico alevin:alevín benjamin:benjamín prebenjamin:prebenjamín pre-benjamin:prebenjamín futbol:fútbol federacion:federación
 iniciacion:iniciación leon:león almeria:almería cadiz:cádiz cordoba:córdoba jaen:jaén malaga:málaga avila:ávila region:región clasificacion:clasificación promocion:promoción titulo:título
 ascension:ascensión participacion:participación cataluña:cataluña malaga:málaga algeciras:algeciras segunda:segunda andalucia:andalucía asturias:asturias unico:único bebe:bebé bebes:bebés formacion:formación
 provincia:provincia aragon:aragón comite:comité ciudad:ciudad diputacion:diputación educacion:educación extremeña:extremeña consolacion:consolación biberon:biberón benxamin:benxamín categoria:categoría fomento:fomento cartagena:cartagena caceres:cáceres""".split())
SIGLAS = {"dop", "xx", "xlvi", "afac", "rfef", "rffm", "rfaf", "rfgf", "futgal", "uclm", "fexf", "jjee", "jjdd", "jedes", "jex", "jdm", "ff", "fjc", "fc", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "i"}
MENUDAS = {"de", "del", "la", "las", "los", "el", "y", "e", "fase", "a", "en", "por", "para", "con", "o"}
VASCO = re.compile(r"MAILA|FASEA|NESK|MUTIL|MUTIK|EMAKUME|GIZON|ARETO|ALEBIN|KADETE|GAZTE|JUBENIL|LURRALDE|ESKOLA|EUSKAL|LEHEN|BIGARREN|HIRUGARREN|TXAPEL|HAURRE|OHOREZKO|URTEA|URTEKO|FUTBOLA\b|MULTZO|IGOERA|JAITSIERA|ERREKREATIBO|PARTAIDETZA|TALDE|FEMENINOA|BAKARRA|POSTUAK|ERRENDIMENDU|ZENTRO|SEKTORE", re.I)

def bonito(s):
    s = txt(s).strip(" -·."); s = re.sub(r"\s*-\s*$", "", s)
    if re.search(r"[|<>]", s): s = " - ".join(x for x in re.split(r"\s*[|<>]+\s*", s) if x); s = re.sub(r"\bGr\.? ?(?=[A-Z]\b)", "Grupo ", s, flags=re.I)   # Galicia separa con | < >
    if re.search(r"/\s|\s/", s):                         # nombres en dos idiomas: queda el castellano
        p = [x.strip(" -") for x in re.split(r"\s*/\s+|\s+/\s*", s) if x.strip(" -")]; q = [x for x in p if not VASCO.search(x)]
        if q and len(q) < len(p): s = q[0]
    alto = s.upper() == s; out = []
    for i, w in enumerate(s.split(" ")):
        l = w.lower(); n = re.sub(r"[()\".,]", "", l)
        if n in SIGLAS and (alto or w.isupper()): out.append(w.upper()); continue
        l = l.replace(n, TILDES[n]) if n in TILDES else l
        out.append(l if i and n in MENUDAS else re.sub(r"(^|[(\"/-])([^\W\d_])", lambda m: m[1] + m[2].upper(), l))
    s = re.sub(r"^Campeonato Nacional de Liga de (?=\w)", "", " ".join(out)); s = re.sub(r"\bF\.?\s?S\.?(?=\s|$|\))", "FS", s, flags=re.I)
    s = re.sub(r"(?<=\w) -(?=[A-Z][a-z])", " - ", s); s = re.sub(r"(?<=\w)- (?=\w)", " - ", s); s = re.sub(r"(\d[ªº])(?=[a-z]{3})", r"\1 ", s); s = re.sub(r"(?<=\w)\s*-\s*(?=\d+ª )", " - ", s); s = re.sub(r"\b(Nivel|Categoría|Serie|División|Liga) a(?![\w'])", r"\1 A", s)
    s = re.sub(r"(?<= - )([a-zñ])", lambda m: m[1].upper(), s); s = re.sub(r"\b1º [Ff]ase", "1ª fase", s); s = re.sub(r"\b([dl])\.([hg])\.(f\.)?(?=\s|$)", lambda m: m[0].upper() if not m[3] else "LGF", s, flags=re.I); s = re.sub(r"\bLgf\b", "LGF", s); s = re.sub(r"(?i)-Grupo ?(?=\d)", " - Grupo ", s)
    return re.sub(r"\s+", " ", s)

def grupo(s):
    s = txt(s); s = re.sub(r"(?:\s-)?(^|\s)(\d+)\.?\s*MULTZOA?\b\.?", lambda m: (" - " if m[1] else "") + "Grupo " + m[2], s, flags=re.I)
    p = [x for x in re.split(r"\s*/\s+|\s+/\s*|\s+-\s+(?=GRUPO)", s, flags=re.I) if x.strip(" -")]      # «1. MULTZOA - GRUPO 1», «Grupo - 1 / 1. Taldea»
    if len(p) > 1 and re.match(r"(?i)grupo\b", p[-1]) and re.match(r"(?i)grupo\b", p[0]): s = p[-1]
    elif len(p) > 1 and VASCO.search(p[1]): s = p[0]
    s = re.sub(r"^(grupo)\s*-\s*(?=\w+$)", r"\1 ", s, flags=re.I); s = re.sub(r"^(grupo \d+)[ºª]", r"\1", s, flags=re.I)
    if re.fullmatch(r"(?i)(?:\d{1,2}|[ivx]{1,5}|[a-z]|\d{1,2} ?[a-z])", s): return "Grupo " + s.upper()
    s = re.sub(r"(?i)^\d+ - (?=[uú]nico$)|(?<=\w) - [uú]nico$", "", s)                          # RFEF: «1 - ÚNICO», «LIGA REGULAR - ÚNICO»
    if re.fullmatch(r"(?i)(?:grupo )?[uú]nico|bakarra|ll?i[gc]a", s): return "Grupo único"
    s = bonito(s); s = re.sub(r"\bGrupo ([a-z\d]+)\b", lambda m: "Grupo " + (m[1].upper() if re.fullmatch(r"(?i)[a-z]|[ivx]+|\d+[a-z]?", m[1]) else m[1].capitalize() if m[1].isupper() else m[1]), s, flags=re.I); s = re.sub(r"(\d[ªº]) ([a-h])\b", lambda m: m[1] + " " + m[2].upper(), s)
    return re.sub(r"\b([uú]nico)\b", "único", s, flags=re.I) or "Grupo único"

CATS = (("Debutante", r"DEBUT|ZAGAL|BEB[EÉ]|PITUFO|BABY|CHUPET|BIBER|MINI|INICIACI|TXIKI-?BENJ"), ("Prebenjamín", r"PRE-?\s?BENJ|SUB-?\s?[78]\b"), ("Benjamín", r"(?<!PRE)(?<!PRE-)(?<!PRE )BENJ|SUB-?\s?(?:9|10)\b"), ("Alevín", r"ALEV|ALEB|SUB-?\s?1[12]\b"),
        ("Infantil", r"INFAN|HAURRE|SUB-?\s?1[34]\b"), ("Cadete", r"CADET|KADET|SUB-?\s?1[56]\b"), ("Juvenil", r"JUVEN|JUBENIL|GAZTE|SUB-?\s?1[79]\b"), ("Veteranos", r"VETERAN|LEYENDAS|\+ ?\d\d\b|MASTER"), ("Universitario", r"UNIVERSIT"))
FEM = re.compile(r"FEMEN|FEM\.|\bFEM\b|FUTFEM|EMAKUM|NESKA|NESKEN|\bWOMEN|MUJER|CHICAS|VETERANAS", re.I)
def bizkaia(s):
    """La FVF-BFF pone la categoría en un código («PREFERENTE PJ», «PRIMERA DIVISIÓN 1C») y repite el nombre en euskera tras la barra."""
    s = re.sub(r"\s*\(BIZ\)?", "", s.split("/")[0]).strip(); m = re.match(r"(.+?)\s+(?:[HPR123](A|J|C|RF|CF|AS)|(JS|CS|SF))$", s)
    if m: s = m[1] + {"J": " JUVENIL", "C": " CADETE", "RF": " FEMENINA", "CF": " FEMENINA", "JS": " JUVENIL", "CS": " CADETE", "SF": " FEMENINA"}.get(m[2] or m[3], "")
    return "INFANTIL " + s if s in ("HONOR", "TXIKI") else s

def categoria(nombre, rotulo, n_tipo=""):
    base = None
    for t in (nombre, rotulo, n_tipo):                                     # manda el nombre de la liga; si no lo dice, el apartado del menú
        t = t.upper(); hay = sorted((m.start(), c) for c, r in CATS for m in [re.search(r, t)] if m)
        if hay: base = hay[0][1]; break
    base = base or "Aficionados"
    return base + " femenino" if FEM.search(nombre + " " + rotulo) else base

ORDEN = ["Aficionados", "Juvenil", "Cadete", "Infantil", "Alevín", "Benjamín", "Prebenjamín", "Debutante", "Veteranos", "Universitario"]

def tipo(rotulo, nombre):
    """Modalidad según el menú de la federación, y según el nombre cuando el menú mezcla varias."""
    r, n = rotulo.upper().replace("Ú", "U"), nombre.upper().replace("Ú", "U")
    if re.search(r"PLAYA|GAELIC|GAÉLIC|SELECCION", r): return None
    if "SALA" in r: return "Fútbol sala"
    m = re.search(r"\bF(?:UTBOL)?[- ]?(5|7|8|11)\b", n)
    if re.search(r"5/8/9|VETERAN|RECREATIV|INDOOR|^$", r) and re.search(r"\bF\.?S\b|SALA|FUTSAL", n): return "Fútbol sala"
    if re.search(r"5/8/9|VETERAN|RECREATIV|INDOOR|^$", r): return f"Fútbol {m[1]}" if m else "Fútbol 11" if "VETERAN" in r else "Fútbol 8"
    m2 = re.search(r"[- ](5|6|7|8)$", r.strip()); return f"Fútbol {'5' if m2[1] == '6' else m2[1]}" if m2 else "Fútbol 7" if re.search(r"BENJAM", n) and not re.search(r"INFANTIL|CADETE", n) else "Fútbol 11"
TY = {"Fútbol 11": "1", "Fútbol 7": "2", "Fútbol sala": "3", "Fútbol 8": "4", "Fútbol 5": "5"}
MIN = {"Fútbol 11": {"Cadete": 80, "Infantil": 70, "Alevín": 60, "": 90}, "Fútbol 7": {"Prebenjamín": 40, "Debutante": 40, "Benjamín": 50, "": 60}, "Fútbol 8": {"Prebenjamín": 40, "Debutante": 40, "Benjamín": 50, "": 60}, "Fútbol sala": {"": 40}, "Fútbol 5": {"": 40}}
minutos = lambda t, c: MIN[t].get(c.replace(" femenino", ""), MIN[t][""])

# ── Lectura de las páginas
def competiciones(w, res):
    s = w.get(f"NFG_CmpJornada?cod_primaria={res}"); sid, temp = re.search(r"(?s)<select name=\"?temporada.*?<option value=\"?(\d+)\"?[^>]*>\s*([\d-]+)", s).groups()
    m = re.search(r"(?s)<select name=\"?Sch_Tipo_Juego.*?</select>", s); tipos = [(a, txt(b)) for a, b in re.findall(r"<option value=\"?(\d+)\"?[^>]*>([^<]*)", m[0])] if m else [("", "")]
    out = []
    for t, n in tipos:
        if t and not tipo(n, ""): continue
        s = w.get(f"NFG_CmpJornada?cod_primaria={res}&CodTemporada={sid}" + (f"&Sch_Tipo_Juego={t}" if t else "")); rot = ""
        for m in re.finditer(r"<optgroup label=(\"[^\"]*\"|[^ >]*)|<option value=\"?(\d+)\"?[^>]*>([^<]*)", re.search(r"(?s)<select name=\"?competicion\b.*?</select>", s)[0]):
            if m[1] is not None: rot = txt(m[1].strip('"'))
            elif m[2] != "0" and m[2] not in [c["id"] for c in out]: out.append({"id": m[2], "raw": txt(m[3]), "rot": rot, "tipo": n})
    return sid, temp, out

def grupos(w, res, menu, c):
    if not menu:                                                            # la RFEF no tiene menú de competiciones: la lista que carga el desplegable
        m = re.search(r"new Array\((.*?)\);", w.get(f"NFG_CmpJornada_Exec?cod_primaria={res}&codcompeticion={c}", 60)); p = re.findall(r'"([^"]*)"', m[1]) if m else []
        return [(a, txt(b)) for a, b in zip(p[::2], p[1::2]) if a != "0"]
    s = w.get(f"NFG_VisCompeticiones_Vis?cod_primaria={menu}&codcompeticion={c}")
    return list(dict((g, txt(n)) for g, n in re.findall(r"NFG_VisGrupos_Vis\?[^'\" >]*codgrupo=(\d+)['\"]?[^>]*>(.*?)</a>", s, re.S)).items())

def lee_calendario(s):
    """[(n.º de jornada, fecha, [(local, visitante, fecha, hora, campo)], [descansan])]. Los goles de esta página no se leen."""
    s = re.sub(r"(?s)<(script|style)\b.*?</\1>", "", s); s = junta(s); out = []
    ps = [(m.start(), int(m[1]), m[2]) for m in re.finditer(r"<span id=\"?fecha_jornada_org_(\d+)\"?[^>]*>\s*\(?([\d-]*)\)?", s)]
    for (a, n, d), b in zip(ps, [p[0] for p in ps[1:]] + [len(s)]):
        ms, libres = [], []
        for x in re.findall(r"<table[^>]*>\s*<tr[^>]*>(.*?)</tr>\s*</table>\s*</div>(.*?)(?=<table|$)", s[a:b]):
            td = [txt(t) for t in re.findall(r"<td[^>]*>(.*?)</td>", x[0])]
            if len(td) < 3: continue
            l, v = td[0], td[-1]; nada = lambda t: not t or re.match(r"(?i)descans|atseden|sin asignar|por determinar|no asignado", t)
            if nada(l) or nada(v): libres += [t for t in (l, v) if not nada(t)]; continue
            campo = re.search(r"fa-map-marker[^>]*>\s*</i>(.*?)<br", x[1]); reloj = re.search(r"fa-clock[^>]*>\s*</i>\s*(\d\d-\d\d-\d{4})?\s*(?:-\s*(\d\d?):(\d\d))?", x[1])
            ms.append((l, v, fecha(reloj and reloj[1]), f"{int(reloj[2]):02d}{reloj[3]}" if reloj and reloj[2] else "", lugar(campo[1] if campo else "")))
        if ms: out.append((n, fecha(d), ms, libres))
    return out

def lugar(s):
    s = re.sub(r"\s*\((?:HA|HN|H\.?A\.?|H\.?N\.?|A|N|T|P|C|TIERRA|HIERBA[^)]*|CESPED[^)]*|PARQUET?)\)", "", txt(s), flags=re.I); s = re.sub(r"\s*-\s*(?:H\.A\.?|H\.N\.?|H\.?A\.?N?\.?|TIERRA)(?=\s*(?:-|\(|$))", "", s, flags=re.I).strip(" -")
    if re.match(r"(?i)(pendiente|sin|por) (de )?(asignar|determinar|definir|confirmar|campo)|campo sin|no asignado|descans", s): return ""
    if s.upper() != s: return s
    s = re.sub(r"[^\W\d_]+", lambda m: m[0].lower() if m[0].lower() in {"de", "del", "la", "las", "los", "el", "y", "e"} else m[0][:1].upper() + m[0][1:].lower(), s); return s[:1].upper() + s[1:]

def lee_clasificacion(s):
    s = junta(s); m = re.search(r"CodJornada=(\d+)\"", s); d = re.search(r"<h3[^>]*>[^<]*\((\d\d-\d\d-\d{4})\)\s*</h3>", s); i = s.find("id=CL_Detalle"); a = s[i:s.find("id=CL_Resumen")] if i > 0 else ""
    ley = [(c.upper(), txt(n)) for c, n in re.findall(r"bgcolor=\"?(#\w{6})\"?>&nbsp;</td> <td[^>]*>([^<]*)<", a)]; zonas = [(n[:1].upper() + n[1:].lower() if n.upper() == n else n[:1].upper() + n[1:], c) for c, n in dict(ley).items() if n]; cols = [c for _, c in zonas]
    # Columnas: a veces hay una de coeficiente (Pts/PJ) delante, y las ligas con tanda de penaltis llevan una quinta columna por mitad (empates con y sin tanda)
    tabla, cod = [], {}; o = 1 if re.search(r"<b>\s*Pt\w*/PJ", a) else 0; an = re.findall(r"<th[^>]*colspan=\"?(\d)", a); k = next((int(x) for x, y in zip(an, an[1:]) if x == y), 4)
    for f in re.findall(r"<tr[^>]*>((?:(?!</tr>).)*)</tr>", a):
        td = re.findall(r"<td([^>]*)>(.*?)</td>", f); v = [txt(x[1]) for x in td]
        if len(td) < 6 + o + 2 * k or not re.fullmatch(r"\d+", v[1]) or not v[2] or re.match(r"(?i)descansa?\s*\d*$|atseden", v[2]): continue
        n = [int(x) if re.fullmatch(r"-?\d+", x) else 0 for x in v[3 + o:6 + o + 2 * k]]; c, d_ = n[1:1 + k], n[1 + k:1 + 2 * k]; eq = re.search(r"codequipo=(\d+)", td[2][1]); col = re.search(r"background-color:\s*(#\w{6})", td[0][0], re.I)
        if eq: cod[eq[1]] = v[2]
        tabla.append([v[2], eq[1] if eq else "", c[0] + d_[0], c[1] + d_[1], sum(c[2:-1]) + sum(d_[2:-1]), c[-1] + d_[-1], n[1 + 2 * k], n[2 + 2 * k], n[0], "".join(x for x in re.findall(r"title=\"?(Ganado|Empatado|Perdido)", f) for x in x[:1]), cols.index(col[1].upper()) if col and col[1].upper() in cols else -1])
    res = {}
    for f in re.findall(r"<tr>(.*?)</tr>", s[s.rfind("<h3"):] if d else ""):
        e = re.findall(r"Codigo_Equipo=(\d+)\"?>(.*?)</a>", f); g = re.search(r"<b>\s*(\d+)\s*</b>\s*-\s*<b>\s*(\d+)\s*</b>|resultadorojo\"?>\s*(\d+)\s*-\s*(\d+)\s*<", f)          # en rojo, los decididos por el comité
        if len(e) == 2:
            for c, n in e: cod.setdefault(c, txt(n))
            if g and m: res[int(m[1]), clave(txt(e[0][1])), clave(txt(e[1][1]))] = (int(g[1] or g[3]), int(g[2] or g[4]))
    dia = d and d[1]
    return {"day": int(m[1]) if m else 0, "date": f"{dia[6:]}-{dia[3:5]}-{dia[:2]}" if dia else "", "zones": [z[0] for z in zonas], "table": tabla}, res

def lee_cruzada(s):
    """Tabla cruzada: todos los resultados del grupo, con su jornada, escritos tal cual."""
    ids = list(dict.fromkeys(re.findall(r"equipos\[j\+\+\]\s*=\s*(\d+)", s))); b = junta(re.sub(r"(?s)<script.*?</script>", "", s)); i = max(b.find("FUERA"), b.find("KANPOAN"), 0)
    noms = [txt(x) for x in re.findall(r"<td nowrap[^>]*>\s*<span[^>]*>\s*<b>(.*?)</b>", b[i:])][:len(ids)]; cod = dict(zip(ids, noms)) if len(noms) == len(ids) else {}
    return {(int(j), clave(cod[l]), clave(cod[v])): (int(x), int(y)) for l, v, x, y, j in set(re.findall(r"""result\[i\]\[0\]="(\d+)";result\[i\]\[1\]="(\d+)";result\[i\]\[2\]=(?:"<b>|'<span class="?resultadorojo"?>)\s*(\d+)\s*-\s*(\d+)\s*</\w+>['"];(?:result\[i\]\[2\]\+=[^;]*;)*result\[i\]\[3\]="(\d+)\"""", s)) if l in cod and v in cod}

def lee_escudos(s):
    """Escudo de cada equipo de la jornada, por su nombre y por su código si la federación lo da."""
    s = junta(s); out = {}
    for f in re.findall(r"<td width=\"?40%[^>]*>(.*?)</td>", s):
        im = re.search(r"<img src=\"?(https?://[^\" >]+)[^>]*escudo_widget", f); n = re.search(r"<h4>(.*?)</h4>", f); c = re.search(r"Codigo_Equipo=(\d+)", f)
        if im and n and re.search(r"\.(?:jpe?g|png|gif|webp|bmp)$", im[1], re.I) and "/img/web" not in im[1]:
            u = html.unescape(im[1]); out[clave(txt(n[1]))] = u
            if c: out[c[1]] = u
    return out

def club(n):
    """Nombre del club sin la letra ni el número del equipo: «C.D. EJEMPLO "B"» y «Ejemplo C.D. Alevín A» no se mezclan, «C.D. EJEMPLO A» sí es «C.D. EJEMPLO»."""
    n = re.sub(r"\s*[\"'´`‘’“”(-]+\s*(?:[A-Z]|[IVX]{1,4}|\d{1,2})\s*[\"'´`‘’“”)-]*\s*$", "", n.strip(), flags=re.I); n = re.sub(r"\s+(?:[A-J]|\d{1,2})$", "", n); return clave(n)

def hereda(comps):
    """Equipos sin escudo cuyo club lo tiene en otro equipo, si todos los de ese club llevan el mismo."""
    fs = [f for c in comps for g in c["groups"] for f in g.get("table") or g["teams"]]; de = collections.defaultdict(collections.Counter); id_ = lambda u: u[1:] if u[0] == "#" else hashlib.sha1(u.split("/")[-1].encode()).hexdigest()[:8]; url = {}; n = 0
    for f in fs:
        if f[1]: url.setdefault(id_(f[1]), f[1]); de[club(f[0])][id_(f[1])] += 1
    for f in fs:
        q = de.get(club(f[0])) if not f[1] else None
        if q and len(club(f[0])) > 4 and q.most_common(1)[0][1] >= .8 * sum(q.values()): f[1] = url[q.most_common(1)[0][0]]; n += 1
    return n

# ── Una federación entera
def federacion(k, sal, antes, cache):
    com, fed, _, res, menu = FEDS[k]; w = Web(k, cache); t0 = time.time(); hoy = datetime.date.today(); ymd = hoy.strftime("%y%m%d"); fallos = []
    vieja = json.loads((antes / f"{k}.json").read_text(encoding="utf-8")) if (antes / f"{k}.json").exists() else {}
    cal0 = {g: c for f in sorted((antes / k / "cal").glob("*.json")) for g, c in json.loads(f.read_text(encoding="utf-8"))["g"].items()}
    # Escudos ya conocidos: «#clave», para no volver a pedirlos. A los equipos que no tenían se les vuelve a buscar la primera semana del mes o con FED_TODO=1
    esc = {(g["id"], clave(f[0])): "#" + vieja["keys"][f[1]] if f[1] >= 0 else "" for c in vieja.get("comps", []) for g in c["groups"] for f in g.get("table") or g["teams"] if f[1] >= 0 or hoy.day > 7 and "FED_TODO" not in os.environ}
    sid, temp, lista = competiciones(w, res)
    if vieja and vieja.get("season") != temp: cal0, esc = {}, {}
    comps, ix, cals, cnt = [], {}, {}, collections.Counter()
    for c in lista:
        if k == "biz": c["raw"] = bizkaia(c["raw"])
        t = tipo(c["tipo"], c["raw"])
        if not t or FUERA.search(c["raw"]) or re.search(r"PLAYA|SELECCI|GAELIC", c["rot"], re.I): cnt["fuera"] += 1; continue
        cat = categoria(c["raw"], c["rot"], c["tipo"]); q = {"id": f"{k}-{c['id']}", "name": bonito(c["raw"]), "type": t, "ty": TY[t], "cat": cat, "min": minutos(t, cat), "groups": []}
        try: gs = grupos(w, res, menu, c["id"])
        except Exception as e: fallos.append(str(e)); continue
        for gid, gn in gs:
            if re.search(r"AMISTOS|LAGUNARTEKO", gn, re.I): continue
            cnt["grupos"] += 1
            try: g, cal = un_grupo(w, k, res, sid, c["id"], gid, gn, ymd, cal0.get(f"{k}-{gid}"), esc, cnt)
            except Exception as e: fallos.append(f"{q['name']} {gn}: {e}"); continue
            if g and clave(g["name"]) == clave(q["name"]): g["name"] = "Grupo único"
            if g: q["groups"].append(g); cals[g["id"]] = cal
        if q["groups"]: comps.append(q)
        if cnt["grupos"] // 50 != cnt["aviso"]: cnt["aviso"] = cnt["grupos"] // 50; print(f"{k}: {cnt['grupos']} grupos, {w.n} peticiones, {round(time.time() - t0)} s", flush=True)
    n = sum(len(c["groups"]) for c in comps)
    if not n or len(fallos) > max(3, cnt["grupos"] * .04): raise RuntimeError(f"descarga incompleta: {n} grupos, {len(fallos)} fallos. " + " | ".join(fallos[:3]))
    comps.sort(key=lambda c: (TY[c["type"]], ORDEN.index(c["cat"].replace(" femenino", "")) + 20 * c["cat"].endswith("femenino")))
    cnt["heredados"] = hereda(comps)
    for c in comps:
        for g in c["groups"]:
            for fila in g.get("table") or g["teams"]: fila[1] = ix.setdefault(fila[1], len(ix)) if fila[1] else -1
    guarda(sal / k, k, com, fed, temp, sid, hoy.isoformat(), comps, cals, ix); return {"ligas": len(comps), "grupos": n, "peticiones": w.n, "reintentos": w.mal, "fallos": fallos, "s": round(time.time() - t0), **{a: cnt[a] for a in ("resultados", "sin", "por jugar", "raros", "heredados", "renombrados")}}

def un_grupo(w, k, res, sid, comp, gid, nombre, ymd, viejo, esc, cnt, jor=None, tabla=None, cruzada=True):
    """Lee un grupo. diario.py le pasa el calendario (jor) o la clasificación (tabla) que ya tiene cuando no toca volver a pedirlos."""
    q = f"codtemporada={sid}&codcompeticion={comp}&codgrupo={gid}"; jor = jor or lee_calendario(w.get(f"NFG_VisCalendario_Vis?cod_primaria={res}&{q}&CDetalle=1")); c, r = (tabla, {}) if tabla else lee_clasificacion(w.get(f"NFG_VisClasificacion?cod_primaria={res}&{q}"))
    nombres = {clave(f[0]): f[0] for f in c["table"]}; cods = {clave(f[0]): f[1] for f in c["table"] if f[1]}
    for _, _, ms, libres in jor:
        for t in [x for m in ms for x in m[:2]] + libres: nombres.setdefault(clave(t), t)
    # Equipos que han cambiado de nombre (casi siempre por el patrocinador): el calendario guarda el viejo y la clasificación lleva el nuevo
    if c["table"]:
        cal = {clave(t): t for _, _, ms, lib in jor for t in [x for m in ms for x in m[:2]] + lib}; solo_t = [n for n in map(clave, (f[0] for f in c["table"])) if n not in cal]; solo_c = [n for n in cal if n not in {clave(f[0]) for f in c["table"]}]
        if solo_t and len(solo_t) == len(solo_c) <= 4:
            pal = lambda t: {w for w in re.findall(r"\w{5,}", t.upper())}; alias = {}
            for a in solo_c:
                q_ = [b for b in solo_t if pal(cal[a]) & pal(nombres[b])]
                if len(q_) == 1 and q_[0] not in alias.values(): alias[a] = q_[0]
            queda = [a for a in solo_c if a not in alias], [b for b in solo_t if b not in alias.values()]
            if len(queda[0]) == 1: alias[queda[0][0]] = queda[1][0]
            nuevo = lambda t: nombres[alias[clave(t)]] if clave(t) in alias else t; [nombres.pop(a, None) for a in alias]; cnt["renombrados"] += len(alias)
            jor = [(n, d, [(nuevo(m[0]), nuevo(m[1]), *m[2:]) for m in ms], [nuevo(x) for x in lib]) for n, d, ms, lib in jor]
    if len({clave(f[0]) for f in c["table"]}) < len(c["table"]): cnt["raros"] += 1; return None, None      # dos equipos con el mismo nombre: no se sabe de quién es cada partido
    if len(nombres) < 4 or not jor: cnt["raros"] += 1; return None, None               # finales sueltas, grupos vacíos
    rivales = collections.defaultdict(set)
    for _, _, ms, _ in jor:
        for m in ms: rivales[clave(m[0])].add(clave(m[1])); rivales[clave(m[1])].add(clave(m[0]))
    if not c["table"] and sorted(map(len, rivales.values()))[len(rivales) // 2] < 3: cnt["raros"] += 1; return None, None      # eliminatorias
    if viejo:                                                                           # lo que ya se sabía de otras semanas
        T = [clave(t) for t in viejo["t"]]
        for j in viejo["r"]:
            for m in j[2]:
                if m[2] is not None and j[0].isdigit(): r.setdefault((int(j[0]), T[m[0]], T[m[1]]), (m[2], m[3]))
    falta = [1 for n, d, ms, _ in jor for m in ms if (m[2] or d or "999999") < ymd and (n, clave(m[0]), clave(m[1])) not in r]
    if falta and cruzada:
        x = lee_cruzada(w.get(f"NFG_VisTablaCruzada?cod_primaria={res}&CodGrupo={gid}", 1500)); r = {**r, **x}
    t, f, rondas = {}, {}, []
    for n, d, ms, libres in jor:
        filas = []
        for l, v, dia, hora, campo in ms:
            a, b = nombres[clave(l)], nombres[clave(v)]; x, y = r.get((n, clave(l), clave(v)), (None, None)); cnt["resultados" if x is not None else "sin" if (dia or d or "999999") < ymd else "por jugar"] += 1
            filas.append([t.setdefault(a, len(t)), t.setdefault(b, len(t)), x, y, 0 if dia in ("", d) else dia, hora if hora.strip("0") else 0, f.setdefault(campo, len(f)) if campo else -1])
        rondas.append([str(n), d, filas] + ([[t.setdefault(nombres[clave(x)], len(t)) for x in libres]] if libres else []))
    e = {n: esc[f"{k}-{gid}", n] for n in nombres if (f"{k}-{gid}", n) in esc}; pend = [n for n in nombres if n not in e]
    if pend:
        por = {}; n = c["day"] or jor[0][0]
        for j in dict.fromkeys((n, n - 1 if n > 1 else n + 1)):
            if j not in [x[0] for x in jor]: j = jor[0][0]
            s = w.get(f"NFG_CmpJornada?cod_primaria={res}&CodTemporada={sid}&CodCompeticion={comp}&CodGrupo={gid}&CodJornada={j}"); por.update(lee_escudos(s))
            for cod, nom in re.findall(r"Codigo_Equipo=(\d+)\"?>(.*?)</a>", junta(s)): cods.setdefault(clave(txt(nom)), cod)
            e.update({n_: por.get(n_) or por[cods[n_]] for n_ in pend if n_ in por or cods.get(n_) in por})
            if all(x in e for x in pend): break
    out = {"id": f"{k}-{gid}", "name": grupo(nombre)}; img = lambda n: e.get(n, "")
    if c["table"]:
        if (next((d for n, d, *_ in jor if n == c["day"]), "") or "0") > ymd:              # un partido adelantado de la jornada 23 no hace que vayan por la 23
            hechas = [(int(n), d) for n, d, ms, *_ in rondas if d and d <= ymd and 2 * sum(m[2] is not None for m in ms) >= len(ms) > 0]
            if hechas: c["day"], d = max(hechas); c["date"] = f"20{d[:2]}-{d[2:4]}-{d[4:]}"
        out.update(day=c["day"], date=c["date"]); out.update({"zones": c["zones"]} if c["zones"] else {}); out["table"] = [[x[0], img(clave(x[0]))] + x[2:] for x in c["table"]]
    else: out["teams"] = sorted([v, img(n)] for n, v in nombres.items())
    return out, {"t": list(t), "f": list(f), "r": rondas}

def guarda(d, k, com, fed, temp, sid, hoy, comps, cals, ix, web=""):
    d.mkdir(parents=True, exist_ok=True); (d / "cal").mkdir(exist_ok=True); partes, peso, n = [{}], 0, 0; J = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    for f in (d / "cal").glob("*.json"): f.unlink()
    for c in comps:
        parte = {g["id"]: cals[g["id"]] for g in c["groups"]}; b = len(J(parte).encode())
        if peso and peso + b > 260_000: partes.append({}); peso, n = 0, n + 1
        partes[n].update(parte); peso += b; c["cal"] = n
    for i, p in enumerate(partes): (d / "cal" / f"{i:02d}.json").write_text(J({"updated": hoy, "g": p}), encoding="utf-8")
    (d / "raw.json").write_text(J({"season": temp, "sid": sid, "updated": hoy, "live": True, "reg": k, "name": com, "fed": fed, "source": web or "https://" + FEDS[k][2].split("/")[0], "cals": len(partes), "crests": list(ix), "comps": comps}), encoding="utf-8")

def main():
    sal = Path(sys.argv[1]); ks = [a for a in sys.argv[2:] if a in FEDS] or list(FEDS); antes = R / "ligas"; cache = Path(os.environ.get("FED_CACHE", sal / "leido")); mal = []
    def va(k):
        try: r = federacion(k, sal, antes, cache); print(f"FIN {k}: {json.dumps(r, ensure_ascii=False)}", flush=True)
        except Exception as e: mal.append(k); print(f"MAL {k}: {e}", flush=True)
    T = [threading.Thread(target=va, args=(k,)) for k in ks]; [t.start() for t in T]; [t.join() for t in T]
    if mal: sys.exit("Sin completar: " + ", ".join(mal))

if __name__ == "__main__": main()
