#!/bin/bash
# Vídeo de novedades 1080x1920 (29 s) con dos finales: la oferta GKLAB27 y el precio normal. Reutiliza las letras de ../f y el logo y el motor de ../video.html
# Necesita Node con Playwright, Python con numpy, scipy y Pillow, y ffmpeg. a/mapa.json sale de es-atlas (datos © IGN España, CC BY 4.0). Los textos están en video.html
set -e; cd "$(dirname "$0")"
node grabar.js; python3 cifras.py; python3 -c "from PIL import Image as I; I.open('a/liga-tab.png').convert('RGB').crop((54,1566,1116,2520)).save('a/tabla.png')"
sed 's/return { limpia, vista,/return { capa, en, limpia, vista,/' ../../pizarra.js > a/pizarra.js; (printf 'const MAPA='; cat a/mapa.json) > a/mapa.js
python3 musica.py; rm -rf fr fr2; node render.js fr
mkdir fr2; for i in $(seq -f %04g 0 749); do ln "fr/$i.jpg" fr2/; done; FIN='#precio' node render.js fr2 30 750-870
bash montar.sh gk-lab-novedades-oferta.mp4 fr & bash montar.sh gk-lab-novedades.mp4 fr2 & wait
