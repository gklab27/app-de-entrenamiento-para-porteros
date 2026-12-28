# Cuenta, con los datos de la app, cuántas competiciones trae cada comunidad, y lo deja para el mapa del vídeo
import json,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); K=[['mad'],['ast'],['cnt'],['ala','biz','gip'],['nav'],['rio'],['ara'],['cyl'],['clm'],['ext'],['val'],['mur'],['bal'],['ceu'],['mel'],['nac']]
n=lambda k:sum(1 for c in json.load(open(os.path.join(R,'rffm.json' if k=='mad' else f'ligas/{k}.json')))['comps'] if c['groups'])
S=[sum(n(k) for k in g) for g in K]; print(S,sum(S)); open(os.path.join(R,'video/novedades/a/cifras.js'),'w').write('const SUM='+json.dumps(S)+';\n')
