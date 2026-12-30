#!/bin/bash
# Ejecuta todas las pruebas de la app en tandas de cuatro. Necesita Node con Playwright y Python 3
cd "$(dirname "$0")"; mkdir -p capturas; O=$(mktemp -d); port=8140
t() { n=$1; shift; port=$((port+1)); ( env PORT=$port "$@" > "$O/$n" 2>&1; echo $? > "$O/$n.fin" ) & }
t liga N=l W=1280 node liga.js; t liga-movil N=lm W=390 node liga.js; t escudos node escudos.js; t contraste node contraste.js; t portada node portada.js; wait
t recorrido node recorrido.js; t recorrido-movil MOVIL=1 node recorrido.js; t otros node otros.js; t paleta node paleta.js; wait
t detalles node detalles.js; t web node web.js; t basico node base.js; t resultados python3 resultados.py; t ejemplos node ejemplos.js; t revision node revision.js; wait
t informe N=if W=1280 node informe.js; t informe-movil N=ifm W=390 node informe.js; t propia N=pr W=1280 node propia.js; t propia-movil N=prm W=390 node propia.js; wait
t compra N=pg W=1280 node pago.js; t compra-movil N=pgm W=390 node pago.js; t regalo N=rl W=1280 node regalo.js; t regalo-movil N=rlm W=390 node regalo.js; t copias node copias.js; wait
t copia node copia.js; t nube N=nb W=1280 node nube.js; t nube-movil N=nbm W=390 node nube.js; wait
t sinred node sinred.js; t escaparate N=es W=1280 node escaparate.js; t escaparate-movil N=es W=390 node escaparate.js; t escaparate-estrecho N=es W=320 node escaparate.js; wait
t regiones N=rg W=1280 node regiones.js; t regiones-movil N=rgm W=390 node regiones.js; wait
t pizarra N=pz W=1280 node pizarra.js; t pizarra-movil N=pzm W=390 node pizarra.js; t pizarra-web node pizarra-web.js; wait
t leer node leer.js; t ingles L=en W=1280 node idiomas.js; t ingles-movil L=en W=390 node idiomas.js; t frances L=fr W=1280 node idiomas.js; t frances-movil L=fr W=390 node idiomas.js; wait
mal=0; for f in "$O"/*.fin; do n=$(basename "$f" .fin); if [ "$(cat "$f")" = 0 ] && grep -qE "^ERR ninguno|^sin errores|fallos: ninguno|cuadran con" "$O/$n"; then echo "bien  $n"; else echo "MAL   $n"; tail -n 8 "$O/$n"; mal=1; fi; done; rm -r "$O"; exit $mal
