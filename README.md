# app-de-entrenamiento-para-porteros

- **GK LAB** (raíz): cuaderno para entrenadores de porteros. Los datos de la RFFM se renuevan con `python3 actualizar.py`.
- **Infantil A** (`infantil/`): partidos, resultados y clasificación de Primera Infantil, Grupo 9.
  - `infantil/sync.py` descarga los datos de rffm.es y `.github/workflows/infantil-rffm.yml` lo ejecuta solo. GitHub solo respeta el horario en la rama principal.
  - `infantil/base.json` y `infantil/img/` tienen las ligas, equipos, escudos y equipaciones de partida.
  - Pruebas: `node infantil/pruebas/prueba.js`
- **Marcador Madrid** (`madrid/`): partidos, resultados, calendarios, clasificaciones, actas, goleadores y plantillas de todas las categorías y ligas de la RFFM.
  - `madrid/sync.py` descarga ligas, grupos, equipos y partidos en `madrid/datos/`, y `.github/workflows/madrid-rffm.yml` lo ejecuta solo: todo de madrugada y, en horas de partido, solo los grupos que esperan resultado.
  - `madrid/nombres.py` tiene las reglas para escribir bien los nombres de equipos, campos, ligas y grupos (tildes, siglas y abreviaturas). Los nombres cortos de filas y tablas los hace `breve()` en `madrid/app.js`.
  - `madrid/servidor.mjs` pide a rffm.es, en el momento y sin guardarlos en el proyecto, las plantillas, las actas de los partidos, los goleadores y los marcadores en juego. GitHub Pages no puede ejecutarlo: ahí la app enlaza a la página oficial.
  - Para tenerlo todo en internet: en vercel.com, «Add New… → Project», importar este repositorio sin tocar ninguna opción y abrir `/madrid/` en la dirección que dé. Si se prefiere seguir en GitHub Pages, poner esa dirección seguida de `/api/rffm` en `<meta name="servidor">` de `madrid/index.html`.
  - En el ordenador: `node madrid/servidor.mjs` y abrir http://localhost:8080/madrid/
  - Logo en `madrid/marca/` (SVG y PNG: con fondo rojo, sin fondo, en blanco —la de la cabecera— y con el nombre; `perfil.png` para redes). Al cambiarlo, o al cambiar el diseño, hay que subir el número de `?v=` en `madrid/index.html`. La tarjeta que sale al compartir el enlace es `madrid/img/social.png`.
  - La letra, Instrument Sans, va en `madrid/fuente/` (licencia OFL). La app no pide nada a otras webs, salvo a rffm.es los escudos que no están en las láminas.
  - Los escudos salen de `escudos/` y `rffm.json`, los mismos de GK LAB, que no se tocan. `python3 madrid/escudos.py` hace con ellos los de las cabeceras (`madrid/img/escudos/`) y el color de fondo de cada club; solo hay que repetirlo si `rffm.json` cambia de escudos.
  - Pruebas: `node madrid/pruebas/prueba.js`
