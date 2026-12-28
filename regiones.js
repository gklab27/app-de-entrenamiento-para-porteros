// Federaciones con datos en la app. Madrid usa rffm.json, cal/ y escudos/; las demás, ligas/clave.json y su carpeta. Las claves son las de sync_fed.py.
// Cada competición de fuera de Madrid lleva la clave delante de su identificador («and-123»), así que con el identificador se sabe de dónde es.
const Regiones = (() => {
  const L = [
    ['mad', 'Comunidad de Madrid', 'RFFM', 'www.rffm.es/competicion/clasificaciones'],
    ['and', 'Andalucía', 'RFAF', 'www.rfaf.es/pnfg/'],
    ['ara', 'Aragón', 'FAF', 'www.futbolaragon.com/pnfg/'],
    ['ast', 'Asturias', 'RFFPA', 'www.asturfutbol.es/pnfg/'],
    ['gcn', 'Canarias · Las Palmas', 'RFIFLP', 'www.rfiflp.com/pnfg/'],
    ['tfe', 'Canarias · Tenerife', 'FTF', 'www.ftf.es/pnfg/'],
    ['cnt', 'Cantabria', 'RFCF', 'www.rfcf.es/pnfg/'],
    ['clm', 'Castilla-La Mancha', 'FFCM', 'www.ffcm.es/pnfg/'],
    ['cyl', 'Castilla y León', 'RFCYLF', 'www.rfcylf.es/pnfg/'],
    ['ceu', 'Ceuta', 'RFFCE', 'www.rffce.es/pnfg/'],
    ['val', 'Comunitat Valenciana', 'FFCV', 'ffcv.es/competiciones/', true],     // solo equipos y calendario: su web no deja leer los resultados
    ['ext', 'Extremadura', 'FEXF', 'www.fexfutbol.com/pnfg/'],
    ['gal', 'Galicia', 'RFGF', 'www.futgal.es/pnfg/'],
    ['bal', 'Illes Balears', 'FFIB', 'www.ffib.es/Fed/'],
    ['rio', 'La Rioja', 'FRF', 'www.frfutbol.com/pnfg/'],
    ['mel', 'Melilla', 'RFMF', 'www.rfmf.es/pnfg/'],
    ['mur', 'Región de Murcia', 'FFRM', 'www.ffrm.es/pnfg/'],
    ['nav', 'Navarra', 'FNF', 'www.futnavarra.es/pnfg/'],
    ['ala', 'País Vasco · Álava', 'FAF-AFF', 'www.faf-aff.eus/pnfg/'],
    ['biz', 'País Vasco · Bizkaia', 'FVF-BFF', 'www.fvf-bff.eus/pnfg/'],
    ['gip', 'País Vasco · Gipuzkoa', 'FGF-GFF', 'www.gipuzkoafutbola.eus/pnfg/'],
    ['nac', 'Ligas nacionales', 'RFEF', 'resultados.rfef.es/pnfg/'],
  ].map(([k, name, fed, web, solo], i) => ({ k, name, fed, solo, web: 'https://' + web, host: web.replace(/\/.*/, '').replace(/^www\./, ''), base: i * 1e5 }));
  const por = Object.fromEntries(L.map(r => [r.k, r])), SIN = ['Cataluña'];
  const de = id => { const k = /^([a-z]{3})-/.exec(id || '')?.[1]; return por[k] ? k : 'mad'; };
  const ruta = (k, f) => k === 'mad' ? f : `ligas/${k}/${f}`, archivo = k => k === 'mad' ? 'rffm.json' : `ligas/${k}.json`;
  // El número de cada escudo se hace único entre federaciones: así el resto de la app no tiene que saber de cuál viene
  function prepara(k, d) {
    const b = por[k].base; if (b) for (const c of d.comps) for (const g of c.groups) for (const r of g.table || g.teams) if (r[1] >= 0) r[1] += b;
    d.reg = k; return d;
  }
  const escudo = ix => ix >= 0 ? { k: L[Math.floor(ix / 1e5)]?.k, i: ix % 1e5 } : null;
  let ultima = ''; try { ultima = localStorage.getItem('gk-region') || ''; } catch { }
  const guarda = k => { ultima = k; try { localStorage.setItem('gk-region', k); } catch { } };
  return { L, por, de, ruta, archivo, prepara, escudo, guarda, SIN, get ultima() { return por[ultima] ? ultima : 'mad'; } };
})();
