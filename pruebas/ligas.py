# Ligas de las demás comunidades: archivos completos, escudos en su lámina, calendarios enlazados, textos limpios y clasificaciones que salen de los resultados
import json, re, sys; from pathlib import Path; R = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(R)); sys.dont_write_bytecode = True
from ligas import TODAS, cuadra, cuenta
from sync_fed import TY, ORDEN
L, mal, tot = R / "ligas", [], {}
js = (R / "regiones.js").read_text(encoding="utf-8"); en_app = re.findall(r"^    \['(\w{3})', '", js, re.M); hay = sorted(f.stem for f in L.glob("*.json"))
if set(en_app) - {"mad"} != set(hay): mal.append(f"la app ofrece {sorted(set(en_app) - {'mad'} - set(hay))} sin datos; hay datos sin ofrecer: {sorted(set(hay) - set(en_app))}")
if set(en_app) - {"mad"} - set(TODAS) : mal.append(f"la app ofrece claves que no existen: {sorted(set(en_app) - {'mad'} - set(TODAS))}")
print("aún sin datos completos:", sorted(set(TODAS) - set(en_app)))
for k in hay:
    d = json.loads((L / f"{k}.json").read_text(encoding="utf-8")); D = L / k; n = cuenta(d, D / "cal"); q = cuadra(d, D / "cal"); P = [json.loads(f.read_text(encoding="utf-8"))["g"] for f in sorted((D / "cal").glob("*.json"))]; m = []
    if len(P) != d["cals"]: m.append("número de calendarios")
    m += [f"falta {x}" for x in d["sheets"] + d["hd"] if x and not (D / "escudos" / x).exists()]; sobra = {f.name for f in (D / "escudos").glob("*")} - set(d["sheets"]) - set(d["hd"])
    if sobra: m.append(f"láminas sin usar: {len(sobra)}")
    if len(d["sheets"]) * 36 < len(d["crests"]) or len(d["keys"]) != len(d["crests"]): m.append("láminas y escudos no cuadran")
    ids, sin, nombres = set(), 0, set()
    for c in d["comps"]:
        if not c["id"].startswith(k + "-") or c["id"] in ids: m.append(f"liga {c['id']} repetida o sin clave")
        ids.add(c["id"]); nombres |= {c["name"], *(g["name"] for g in c["groups"])}
        if c["type"] not in TY or c["cat"].replace(" femenino", "") not in ORDEN or not c["groups"]: m.append(f"{c['name']}: {c['type']}, {c['cat']}, {len(c['groups'])} grupos")
        for g in c["groups"]:
            p = P[c["cal"]].get(g["id"]); f = g.get("table") or g["teams"]
            if not p or g["id"] in ids: m.append(f"{c['name']} {g['name']}: sin calendario o repetido"); continue
            ids.add(g["id"]); T = {t[0] for t in f}; nombres |= T; sin += sum(t[1] < 0 for t in f)
            if any(t[1] >= len(d["crests"]) or t[1] >= 0 and not d["crests"][t[1]] for t in f): m.append(f"{g['id']}: escudo que no existe")
            if len(f) < 3 or not T & set(p["t"]) or len(T) != len(f): m.append(f"{c['name']} {g['name']}: equipos {len(f)}, en calendario {len(T & set(p['t']))}")
            for j in p["r"]:
                for x in j[2]:
                    if x[0] == x[1] or max(x[0], x[1]) >= len(p["t"]) or not re.fullmatch(r"\d{6}|0?", str(x[4])) or not re.fullmatch(r"\d{4}|0", str(x[5])) or x[2] is not None and max(x[2], x[3]) > 60: m.append(f"{g['id']} jornada {j[0]}: {x}")
    m += [f"texto raro: {x!r}" for x in nombres if re.search(r"[<>\ufffd\x80-\x9f]|&\w+;|Ã|Â", x) or x != x.strip() or not x][:5]
    if q < .93 and k != "val": m.append(f"solo cuadra el {q:.0%}")
    print(f"{k}: {n['ligas']} ligas, {n['grupos']} grupos, {n['equipos']} equipos ({sin} sin escudo), {n['resultados']} resultados de {n['partidos']} partidos, tablas {q:.1%}" + ("  MAL: " + "; ".join(m[:8]) + (f" y {len(m) - 8} más" if len(m) > 8 else "") if m else "")); mal += [f"{k}: {x}" for x in m]
    for a, b in n.items(): tot[a] = tot.get(a, 0) + b
print("total", tot, f"{sum(f.stat().st_size for f in L.rglob('*') if f.is_file()) / 1e6:.0f} MB"); print("sin errores" if not mal else f"{len(mal)} errores: " + mal[0]); sys.exit(bool(mal))
