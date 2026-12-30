// Pizarra para dibujar ejercicios. Un dibujo es una lista corta de objetos con su sitio en metros sobre el campo, no una imagen: pesa poco,
// se puede volver a editar y se ve desde arriba, de frente o de lado porque todo pasa por una cámara. Las figuras y el material son propios.
// Dibujo: { v:1, f:campo, w:vista, b:vallas, n:pasos, o:[objetos] }. Objeto: q tipo, x y sitio, a giro, s tamaño, c color, p postura, e espejo,
// b de espaldas, l coleta, t texto, h altura, m cambios por paso. Las líneas y las zonas acaban en u v; g es el punto que curva la línea y n su paso
const Pizarra = (() => {
  const W = 960, H = 600, PASOS = 8, MAX = 120, INK = '#0c1510';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100, cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, lj = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const HEX = /^#[0-9a-f]{6}$/i, rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), tono = (c, b, t) => '#' + rgb(c).map((v, i) => Math.round(mix(v, rgb(b)[i], t)).toString(16).padStart(2, '0')).join('');
  const osc = (c, t) => tono(c, '#000000', t), luz = c => { const [r, g, b] = rgb(c); return (.299 * r + .587 * g + .114 * b) / 255; }, sobre = c => luz(c) > .58 ? INK : '#ffffff';

  // ───────── Campos y cámaras. Origen en el centro de la línea de gol; x a la derecha, y hacia el campo, z hacia arriba. En el campo entero el origen es el centro
  // e agranda personas y material respecto al campo, para que se distingan en un móvil
  const CAMPOS = {
    porteria: { x: [-11.4, 11.4], y: [-2.9, 11.3], e: 1.15, ym: -4, frente: [[0, 15.6, 4.7], [0, 2.7, 0], 700], lado: [[11.8, 12.2, 5.6], [-.2, 2.4, 0], 690] },
    area: { x: [-21.8, 21.8], y: [-3.4, 23.8], e: 1.55, ym: -5, frente: [[0, 31, 9.6], [0, 6, 0], 740], lado: [[22.5, 25.5, 11.5], [-.4, 5.8, 0], 740] },
    medio: { x: [-44, 44], y: [-3.2, 51.8], e: 2.7, ym: -7, frente: [[0, 66, 22], [0, 16.5, 0], 750], lado: [[43, 56, 25], [-1, 16, 0], 760] },
    campo: { x: [-55, 55], y: [-36, 32.5], e: 3.3, ym: -38, frente: [[0, 80, 38], [0, -1, 0], 830], lado: [[-84, 44, 36], [-9, -2, 0], 830] },
    libre: { x: [-9.6, 9.6], y: [0, 12], e: 1.05, ym: -2, frente: [[0, 17.4, 4.9], [0, 4.6, 0], 760], lado: [[11.8, 13.6, 5.8], [0, 4.4, 0], 760] }
  };
  const VISTAS = ['frente', 'lado', 'planta'], cams = {};
  function camara(f, w) {
    const id = f + w; if (cams[id]) return cams[id]; const C = CAMPOS[f];
    if (w === 'planta') {   // desde arriba, con lo alto inclinado hacia atrás para que porterías y picas se vean
      const s = Math.min(W / (C.x[1] - C.x[0]), H / (C.y[1] - C.y[0])), ox = W / 2 - s * (C.x[0] + C.x[1]) / 2, oy = H / 2 - s * (C.y[0] + C.y[1]) / 2;
      return cams[id] = { w, E: C.e, hor: -1e3, z: () => 9, p: (x, y, z = 0) => [ox + x * s, oy + y * s - z * s * .8, s], inv: (X, Y) => [(X - ox) / s, (Y - oy) / s] };
    }
    const [c, t, k] = C[w], n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, D = n(t.map((v, i) => v - c[i])), R = n([-D[1], D[0], 0]), U = [D[1] * R[2] - D[2] * R[1], D[2] * R[0] - D[0] * R[2], D[0] * R[1] - D[1] * R[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cx = W / 2, cy = H / 2;
    const hor = cy + k * D[2] / Math.hypot(D[0], D[1]);
    return cams[id] = {
      w, E: C.e, hor, z: (x, y, z = 0) => dot([x - c[0], y - c[1], z - c[2]], D),
      p(x, y, z = 0) { const v = [x - c[0], y - c[1], z - c[2]], d = Math.max(.2, dot(v, D)), s = k / d; return [cx + s * dot(v, R), cy - s * dot(v, U), s]; },
      inv(X, Y) { const a = X - cx, b = cy - Math.max(Y, hor + 6), v = [0, 1, 2].map(i => D[i] * k + R[i] * a + U[i] * b), q = -c[2] / v[2]; return [c[0] + v[0] * q, c[1] + v[1] * q]; }
    };
  }
  // Recorta contra lo que queda detrás de la cámara y proyecta
  const CERCA = .6;
  function via(cam, pts, cerrada) {
    const out = [], n = pts.length; let d = '', abierta = false;
    if (cerrada) { for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], za = cam.z(...a), zb = cam.z(...b); if (za > CERCA) out.push(a); if ((za > CERCA) !== (zb > CERCA)) { const t = (CERCA - za) / (zb - za); out.push([0, 1, 2].map(k => mix(a[k] || 0, b[k] || 0, t))); } } return out.length ? 'M' + out.map(p => { const q = cam.p(...p); return r1(q[0]) + ' ' + r1(q[1]); }).join('L') + 'Z' : ''; }
    for (let i = 0; i < n - 1; i++) {
      let a = pts[i], b = pts[i + 1]; const za = cam.z(...a), zb = cam.z(...b); if (za <= CERCA && zb <= CERCA) { abierta = false; continue; }
      const t = (CERCA - za) / (zb - za), c = [0, 1, 2].map(k => mix(a[k] || 0, b[k] || 0, t)); if (za <= CERCA) a = c; if (zb <= CERCA) b = c;
      const A = cam.p(...a), B = cam.p(...b); d += (abierta ? '' : `M${r1(A[0])} ${r1(A[1])}`) + `L${r1(B[0])} ${r1(B[1])}`; abierta = zb > CERCA;
    }
    return d;
  }
  const arco = (x, y, r, a, b, n = 24) => [...Array(n + 1)].map((_, i) => { const t = mix(a, b, i / n) * Math.PI / 180; return [x + r * Math.cos(t), y + r * Math.sin(t), 0]; });
  // Líneas de medio campo con la portería en y = 0
  const MEDIO = (() => { const al = Math.acos(5.5 / 9.15) * 180 / Math.PI, caja = (w, h) => [[-w, 0, 0], [-w, h, 0], [w, h, 0], [w, 0, 0]]; return [[[-34, 0, 0], [34, 0, 0]], [[-34, 0, 0], [-34, 52.5, 0]], [[34, 0, 0], [34, 52.5, 0]], caja(9.16, 5.5), caja(20.16, 16.5), arco(0, 11, 9.15, 90 - al, 90 + al), arco(-34, 0, 1, 0, 90, 8), arco(34, 0, 1, 90, 180, 8), [[-34, 52.5, 0], [34, 52.5, 0]], arco(0, 52.5, 9.15, 180, 360, 30)]; })();
  const izq = p => [-52.5 + p[1], p[0], p[2] || 0], der = p => [52.5 - p[1], p[0], p[2] || 0];
  const lineas = f => f === 'libre' ? [] : f === 'campo' ? [...MEDIO.map(l => l.map(izq)), ...MEDIO.map(l => l.map(der))] : MEDIO;
  const puntos = f => f === 'libre' ? [] : f === 'campo' ? [[-41.5, 0], [41.5, 0], [0, 0]] : [[0, 11], [0, 52.5]];
  // Portería: postes, red y sombra. pos lleva un punto propio (ancho, fondo hacia atrás, alto) al campo
  function porteria(cam, pos, a = 7.32, h = 2.44, f = 1.9, paso = .3) {
    const w = a / 2, P = (u, v, z) => pos(u, v, z), [, , s] = cam.p(...P(0, 0, 0)), pt = Math.max(2.2, .13 * s), ft = f * .45, red = [], q = Math.max(paso, 5 / s), nx = Math.round(a / q), nz = Math.max(3, Math.round(h / q));
    for (let i = 0; i <= nx; i++) { const u = -w + a * i / nx; red.push([P(u, 0, h), P(u, ft, h), P(u, f, 0)]); }
    for (let i = 0; i <= nz; i++) { const t = i / nz, z = h * (1 - t), v = mix(ft, f, t); red.push([P(-w, 0, z), P(-w, v, z), P(w, v, z), P(w, 0, z)]); }
    for (let i = 1; i < 3; i++) red.push([P(-w, ft * i / 3, h), P(w, ft * i / 3, h)]);
    return `<path d="${via(cam, [P(-w, 0, 0), P(-w, f, 0), P(w, f, 0), P(w, 0, 0)], 1)}" fill="#000" fill-opacity=".16"/><path d="${via(cam, [P(-w, ft, h), P(-w, f, 0), P(w, f, 0), P(w, ft, h)], 1)}" fill="#0b140e" fill-opacity=".2"/><path d="${red.map(l => via(cam, l)).join('')}" fill="none" stroke="#f4f8f5" stroke-opacity=".55" stroke-width="${r1(cl(s * .018, .6, 1.3))}"/>
      <path d="${via(cam, [P(-w, 0, h), P(-w, ft, h), P(-w, f, 0)])}${via(cam, [P(w, 0, h), P(w, ft, h), P(w, f, 0), P(-w, f, 0)])}" fill="none" stroke="#c4cec8" stroke-width="${r1(pt * .5)}" stroke-linejoin="round"/>
      <path d="${via(cam, [P(-w, 0, 0), P(-w, 0, h), P(w, 0, h), P(w, 0, 0)])}" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="${r1(pt + 2)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${via(cam, [P(-w, 0, 0), P(-w, 0, h), P(w, 0, h), P(w, 0, 0)])}" fill="none" stroke="#fff" stroke-width="${r1(pt)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  // Vallas de detrás de la portería, con los colores, el escudo y el nombre del club
  // Cierres del campo: la línea de detrás de la portería y, en la vista de lado, también la banda del fondo
  function cierres(cam, f) {
    const C = CAMPOS[f], bx = { porteria: -13, area: -24, medio: -38, libre: -11 }[f], X = { medio: 60, campo: 62, area: 46 }[f] || 34;
    return cam.w === 'planta' ? [] : cam.w === 'lado' && bx ? [[x => [x, C.ym], bx, X], [y => [bx, y], C.ym, C.y[1] + 14, 1]] : [[x => [x, C.ym], -X, X]];
  }
  function arboleda(cam, f) {
    const e = Math.max(1, CAMPOS[f].e * .85); let s = '';
    for (const [alto, dentro, col, sem] of [[4.4, 3.4, '#6b9870', 7.13], [3.1, 1.6, '#3f6c47', 3.77]]) for (const [en, a, b, lat] of cierres(cam, f)) {
      const n = Math.round((b - a + 60 * e) / (1.5 * e)), a0 = lat ? a - dentro : a - (cierres(cam, f).length > 1 ? dentro : 30 * e), b0 = b + (f === 'campo' ? 160 : 30 * e), sale = p => lat ? [p[0] - dentro * e, p[1]] : [p[0], p[1] - dentro * e], pts = [];
      for (let i = 0; i <= n; i++) { const x = mix(a0, b0, i / n), q = Math.abs(Math.sin((i + 1) * sem) * 43758.5453) % 1, w = (b0 - a0) / n; for (let k = 0; k < 6; k++) { const t = k / 6; pts.push([...sale(en(x + w * t)), e * alto * (.7 + .16 * q + Math.sqrt(Math.sin(t * Math.PI)) * .2)]); } }
      s += `<path d="${via(cam, [[...sale(en(a0)), 0], ...pts, [...sale(en(b0)), 0]], 1)}" fill="${col}"/>`;
    }
    return s;
  }
  function vallas(cam, f, club) {
    const C = CAMPOS[f], h = .92 * Math.max(1, C.e * .8), an = h * 6.4, [c0, c1] = club.c, ls = cam.w === 'planta' ? [[x => [x, C.y[0] + h * .8 + .02], C.x[0] - 20, C.x[1] + 20]] : cierres(cam, f); let s = '';
    for (const [en, a, b, lat] of ls) {
      const n = Math.max(1, Math.round((b - a) / an)), w = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const x0 = a + w * i, x1 = x0 + w, A = en(x0), B = en(x1), col = i % 2 ? c1 : c0; if (cam.z(...A) < 2 || cam.z(...B) < 2) continue;
        const o = cam.p(...A), q = cam.p(...B), zt = cam.p(...A, h), m = en((x0 + x1) / 2), mo = cam.p(...m), mx = cam.p(...en((x0 + x1) / 2 + .5)), mz = cam.p(...m, h), k = cam.p(...B, h); if (Math.max(o[0], q[0]) < -20 || Math.min(o[0], q[0]) > W + 20) continue;
        const sg = lat ? -1 : 1, U = [(mx[0] - mo[0]) / 50 * sg, (mx[1] - mo[1]) / 50 * sg], V = [-(mz[0] - mo[0]) / (h * 100), -(mz[1] - mo[1]) / (h * 100)], hc = h * 100, txt = corto(club.n), fs = Math.min(hc * .52, (w * 100 - hc * 1.7) / Math.max(3, txt.length) * 1.55), an2 = txt.length * fs * .6, es = club.e && hc * .74, x = es ? (es + hc * .16) / 2 : 0;
        s += `<path d="M${r1(o[0])} ${r1(o[1])}L${r1(q[0])} ${r1(q[1])}L${r1(k[0])} ${r1(k[1])}L${r1(zt[0])} ${r1(zt[1])}Z" fill="${col}" stroke="${osc(col, .45)}" stroke-width="1"/><g transform="matrix(${[...U, ...V].map(v => +v.toFixed(5)).join(' ')} ${r1(mo[0])} ${r1(mo[1])})"><text x="${r1(x)}" y="${r1(-hc * .5 + fs * .35)}" font-size="${r1(fs)}" text-anchor="middle" font-weight="800" fill="${sobre(col)}">${esc(txt)}</text>${es ? `<svg x="${r1(x - an2 / 2 - es - hc * .1)}" y="${r1(-hc * .87)}" width="${r1(es)}" height="${r1(es)}" viewBox="${club.e.j % club.e.n} ${Math.floor(club.e.j / club.e.n)} 1 1"><image href="${esc(club.e.f)}" width="${club.e.n}" height="${club.e.n}" preserveAspectRatio="none"/></svg>` : ''}</g>`;
      }
    }
    return s;
  }
  function fondo(d, club, id) {
    const cam = camara(d.f, d.w), pl = d.w === 'planta', ce = cierres(cam, d.f), e = Math.max(1, CAMPOS[d.f].e * .85), ar = pl ? -90 : CAMPOS[d.f].ym - 2 * e, iz = ce.length > 1 ? ce[1][0](0)[0] - 2 * e : d.f === 'campo' && d.w === 'lado' ? -200 : -90, an = { porteria: 2.75, area: 5.5, medio: 5.5, campo: 10.5, libre: 2.5 }[d.f]; let s = '';
    if (!pl) {
      s += `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbfe4"/><stop offset="1" stop-color="#e3eff6"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="#0c2a10" stop-opacity=".26"/><stop offset=".55" stop-color="#0c2a10" stop-opacity="0"/></linearGradient></defs><rect width="${W}" height="${H / 2}" fill="url(#${id}c)"/><path d="${via(cam, [[iz, ar, 0], [300, ar, 0], [300, 95, 0], [iz, 95, 0]], 1)}" fill="#4d9040"/>`;
    } else s += `<rect width="${W}" height="${H}" fill="#4d9040"/>`;
    // Césped segado a franjas
    const [a, b] = d.f === 'campo' ? [-52.5, 52.5] : [-Math.ceil(18 / an) * an, Math.ceil(70 / an) * an]; let tr = '';
    for (let i = 0, y = a; y < b - .01; y += an, i++) if (i % 2) tr += d.f === 'campo' ? via(cam, [[y, ar, 0], [y + an, ar, 0], [y + an, 90, 0], [y, 90, 0]], 1) : y + an <= ar ? '' : via(cam, [[iz, Math.max(ar, y), 0], [90, Math.max(ar, y), 0], [90, y + an, 0], [iz, y + an, 0]], 1);
    s += `<path d="${tr}" fill="#5a9e4a"/>`; if (!pl) s += `<path d="${via(cam, [[iz, ar, 0], [300, ar, 0], [300, 95, 0], [iz, 95, 0]], 1)}" fill="url(#${id}s)"/>`;
    if (!pl) s += arboleda(cam, d.f); if (d.b) s += vallas(cam, d.f, club);
    const g = cam.p(0, d.f === 'campo' ? 0 : 4)[2] * .12; s += `<path d="${lineas(d.f).map(l => via(cam, l)).join('')}" fill="none" stroke="#fff" stroke-opacity=".94" stroke-width="${r1(cl(g, 2, 4.6))}" stroke-linejoin="round"/>`;
    for (const [x, y] of puntos(d.f)) s += `<path d="${via(cam, arco(x, y, Math.max(.13, 3 / cam.p(x, y)[2]), 0, 360, 12), 1)}" fill="#fff"/>`;
    if (d.f === 'campo') s += porteria(cam, (u, v, z) => [-52.5 - v, u, z]) + porteria(cam, (u, v, z) => [52.5 + v, u, z]); else if (d.f !== 'libre') s += porteria(cam, (u, v, z) => [u, -v, z]);
    return s;
  }

  // ───────── Personas. Cada postura son 15 puntos en centímetros, con el suelo en 0: cabeza, hombros, codos, manos, caderas, rodillas, tobillos y puntas.
  // Como son puntos, al animar se pasa de una postura a otra moviéndolos. aire: altura de la sombra; ancho: el de la sombra; atras: el brazo y la pierna 1 van detrás
  const PO = {
    parado: { j: [0, -164, -19, -145, 19, -145, -26, -116, 26, -116, -24, -89, 24, -89, -10, -92, 10, -92, -12, -50, 12, -50, -12, -8, 12, -8, -19, -2, 19, -2] },
    base: { j: [0, -148, -21, -129, 21, -129, -41, -108, 41, -108, -34, -80, 34, -80, -12, -82, 12, -82, -29, -48, 29, -48, -27, -8, 27, -8, -36, -2, 36, -2], an: 42 },
    corre: { j: [13, -160, -3, -141, 16, -141, -25, -122, 32, -118, -12, -98, 48, -138, -3, -90, 9, -90, -10, -50, 36, -68, -44, -34, 25, -32, -49, -22, 37, -27], an: 38, tr: 1 },
    pecho: { j: [0, -156, -19, -138, 19, -138, -30, -112, 30, -112, -8, -116, 8, -116, -11, -88, 11, -88, -18, -49, 18, -49, -16, -8, 16, -8, -24, -2, 24, -2] },
    alto: { j: [0, -164, -18, -146, 18, -146, -25, -176, 25, -176, -9, -204, 9, -204, -10, -93, 10, -93, -15, -51, 15, -51, -14, -8, 14, -8, -21, -2, 21, -2] },
    raso: { j: [0, -104, -20, -88, 20, -88, -27, -56, 27, -56, -9, -24, 9, -24, -14, -62, 14, -62, -36, -46, 36, -46, -25, -8, 25, -8, -34, -2, 34, -2], an: 42 },
    estirada: { j: [50, -96, 32, -102, 36, -78, 66, -116, 70, -96, 97, -122, 100, -106, -12, -80, -10, -64, -46, -80, -36, -46, -84, -68, -70, -58, -96, -68, -80, -66], an: 74, aire: 1, tr: 1 },
    caida: { j: [52, -27, 36, -36, 38, -14, 68, -34, 68, -12, 94, -22, 95, -10, -12, -28, -10, -12, -46, -40, -44, -12, -78, -26, -82, -9, -90, -28, -93, -12], an: 84, tr: 1 },
    cruz: { j: [4, -116, -17, -99, 23, -99, -44, -88, 50, -88, -66, -66, 72, -66, -9, -54, 14, -54, -44, -34, 30, -12, -70, -10, 58, -7, -80, -5, 68, -4], an: 66 },
    punos: { j: [0, -190, -18, -172, 18, -172, -26, -198, 26, -198, -6, -224, 6, -224, -10, -120, 10, -120, -26, -108, 13, -78, -18, -74, 11, -38, -25, -66, 15, -27], an: 26, aire: 1 },
    rodillas: { j: [0, -114, -20, -96, 20, -96, -36, -76, 36, -76, -28, -52, 28, -52, -11, -46, 11, -46, -19, -8, 19, -8, -17, -9, 17, -9, -18, -5, 18, -5], an: 34 },
    sentado: { j: [-18, -90, -26, -70, -12, -70, -46, -42, -22, -44, -48, -9, 4, -34, -24, -13, -14, -13, 16, -42, 20, -36, 46, -9, 50, -8, 52, -19, 56, -18], an: 52, tr: 1 },
    mano: { j: [2, -160, -11, -142, 13, -142, -38, -154, 38, -136, -46, -184, 62, -148, -7, -90, 7, -90, -22, -50, 30, -52, -46, -12, 46, -8, -36, -4, 58, -4], an: 48 },
    pie: { j: [-6, -158, -17, -140, 6, -140, -42, -124, 30, -122, -58, -100, 50, -136, -8, -90, 5, -90, -12, -48, 32, -64, -18, -8, 66, -42, -6, -2, 76, -50], an: 40 }
  };
  const POSTURAS = Object.keys(PO), PIEL = '#dba67c', PELO = '#33241a', GUANTE = '#f3f6f4';
  const puntosDe = o => { const j = PO[o.p]?.j || PO.parado.j, k = o.e ? -1 : 1, v = []; for (let i = 0; i < 30; i += 2) v.push([j[i] * k, j[i + 1]]); return v; };
  function persona(o, J) {
    const [h, s1, s2, e1, e2, m1, m2, c1, c2, r1_, r2_, p1, p2, t1, t2] = J, g = o.q === 'gk', en = o.q === 'en', c = o.c, som = osc(c, .16), pan = en ? '#1d2623' : g ? '#1f2a27' : luz(c) > .8 ? '#22302a' : '#f1f4f2', med = en ? pan : g ? osc(c, .12) : c, tr = PO[o.p]?.tr;
    const L = (pts, w, k) => `<path d="M${pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L')}" stroke="${k}" stroke-width="${w}"/>`, bor = (pts, w) => `<path d="M${pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L')}" stroke="${INK}" stroke-opacity=".62" stroke-width="${w + 4.5}"/>`;
    const pierna = (a, b, d, t) => { const q = lj(a, b, .66), z = lj(b, d, .2); return bor([a, b, d], 15) + bor([d, t], 9.5) + (en ? L([a, b, d], 16, pan) : L([b, d], 13, PIEL) + L([a, b], 15, PIEL) + L([a, q], 19, pan) + L([z, d], 13.5, med)) + L([d, t], 9.5, en ? '#eef2f0' : '#15191b'); };
    const brazo = (a, b, m) => bor([a, b, m], 11) + (g ? `<circle cx="${r1(m[0])}" cy="${r1(m[1])}" r="10.500" fill="${INK}" fill-opacity=".62"/>` : '') + (g || en ? L([a, b, m], 12, som) : L([a, b, m], 9.5, PIEL) + L([a, lj(a, b, .74)], 13, som)) + `<circle cx="${r1(m[0])}" cy="${r1(m[1])}" r="${g ? 8.4 : 5.4}" fill="${g ? GUANTE : PIEL}"/>`;
    const tq = `M${[s1, s2, c2, c1].map(p => r1(p[0]) + ' ' + r1(p[1])).join('L')}Z`, sm = lj(s1, s2, .5), cm = lj(c1, c2, .5), ang = Math.atan2(h[0] - sm[0], sm[1] - h[1]) * 180 / Math.PI, inc = Math.atan2(sm[0] - cm[0], cm[1] - sm[1]) * 180 / Math.PI, cab = `<g transform="translate(${r1(h[0])} ${r1(h[1])}) rotate(${r1(ang)})">`;
    const cuerpo = `<path d="${tq}" stroke="${INK}" stroke-opacity=".62" stroke-width="18.500"/><path d="${tq}" stroke="${c}" stroke-width="14" fill="${c}"/>`;
    const n = String(o.t || '').length <= 2 && o.t && Math.abs(inc) < 40 ? `<text transform="translate(${r1(mix(sm[0], cm[0], .42))} ${r1(mix(sm[1], cm[1], .42))}) rotate(${r1(inc)})" y="9" font-size="27" font-weight="800" text-anchor="middle" fill="${sobre(c)}" stroke="none">${esc(o.t)}</text>` : '';
    const cola = o.l ? o.b ? `<path d="M0 -3Q3 10 1 25" stroke="${PELO}" stroke-width="8"/>` : `<path d="M8 -9Q19 -3 16 15" stroke="${PELO}" stroke-width="6.500"/>` : '';
    const cabeza = L([sm, h], 10, PIEL) + cab + (o.b ? '' : cola) + `<ellipse rx="13.800" ry="15.200" fill="${INK}" fill-opacity=".62"/>` + (o.b ? `<ellipse rx="11.800" ry="13.200" fill="${en ? osc(c, .3) : PELO}"/>${en ? `<path d="M-10.500 6Q0 14 10.500 6L9 11Q0 16 -9 11Z" fill="${PELO}"/>` : ''}` + cola : `<ellipse rx="11.300" ry="13" fill="${PIEL}"/>` + (en ? `<path d="M-12 -3A12 12.500 0 0 1 12 -3Q0 -8 -12 -3Z" fill="${osc(c, .3)}"/><path d="M-9 -4.500Q0 -8.500 11 -3" stroke="${osc(c, .5)}" stroke-width="3.500"/>` : `<path d="M-12 1A12 13.600 0 0 1 12 1Q9 -6.500 3 -6.500Q-7 -6 -12 1Z" fill="${PELO}"/>`)) + '</g>';
    const A1 = brazo(s1, e1, m1), A2 = brazo(s2, e2, m2), P1 = pierna(c1, r1_, p1, t1), P2 = pierna(c2, r2_, p2, t2);
    return tr ? P1 + A1 + P2 + cuerpo + n + cabeza + A2 : o.b ? A1 + A2 + P1 + P2 + cuerpo + n + cabeza : P1 + P2 + cuerpo + n + cabeza + A1 + A2;
  }

  // ───────── Material, en metros propios (u a lo ancho, v a lo largo, z a lo alto) y girado con a
  const G = '#f7f9f8', cinta = (x, y, t, s, k) => `<g transform="translate(${r1(x)} ${r1(y)})"><rect x="${r1(-t.length * s * .29 - s * .5)}" y="${r1(-s * .86)}" width="${r1(t.length * s * .58 + s)}" height="${r1(s * 1.62)}" rx="${r1(s * .5)}" fill="${k ? k : '#0c1510'}" fill-opacity="${k ? 1 : .8}"/><text y="${r1(s * .3)}" font-size="${r1(s)}" font-weight="700" text-anchor="middle" fill="${k ? sobre(k) : '#fff'}">${esc(t)}</text></g>`;
  const GEO = {
    ba(o, c, P, q) { const [X, Y, s] = P(0, 0, (o.h || 0) / q), r = cl(.17 * q * s, 5, 60); return `${sombra(c, o, .17 * q, (o.h || 0) ? .3 : .26)}<g transform="translate(${r1(X)} ${r1(Y - r)}) scale(${r2(r / 10)})"><circle r="10.600" fill="${INK}"/><circle r="9.400" fill="${o.c}"/><path d="M0 -4.200L4 -1.300L2.500 3.400H-2.500L-4 -1.300ZM0 -9.400V-4.200M8.900 -2.900L4 -1.300M5.500 7.600L2.500 3.400M-5.500 7.600L-2.500 3.400M-8.900 -2.900L-4 -1.300" fill="${INK}" stroke="${INK}" stroke-width="1.700"/></g>`; },
    co(o, c, P, q) { const [X, Y, s] = P(0, 0, 0), h = .48 * q * s * (c.w === 'planta' ? .86 : 1), w = .2 * q * s; return `${sombra(c, o, .27 * q)}<path d="${disco(c, o, .27 * q, .02)}" fill="${osc(o.c, .22)}" stroke="${INK}" stroke-opacity=".5"/><path d="M${r1(X - w)} ${r1(Y - h * .04)}L${r1(X - w * .2)} ${r1(Y - h)}Q${r1(X)} ${r1(Y - h * 1.08)} ${r1(X + w * .2)} ${r1(Y - h)}L${r1(X + w)} ${r1(Y - h * .04)}Q${r1(X)} ${r1(Y + h * .1)} ${r1(X - w)} ${r1(Y - h * .04)}Z" fill="${o.c}" stroke="${INK}" stroke-opacity=".5"/><path d="M${r1(X - w * .68)} ${r1(Y - h * .42)}L${r1(X - w * .47)} ${r1(Y - h * .68)}Q${r1(X)} ${r1(Y - h * .6)} ${r1(X + w * .47)} ${r1(Y - h * .68)}L${r1(X + w * .68)} ${r1(Y - h * .42)}Q${r1(X)} ${r1(Y - h * .32)} ${r1(X - w * .68)} ${r1(Y - h * .42)}Z" fill="#fff" fill-opacity=".92"/>`; },
    se(o, c, P, q) { return `${sombra(c, o, .27 * q)}<path d="${disco(c, o, .25 * q, .03)}" fill="${osc(o.c, .3)}" stroke="${INK}" stroke-opacity=".45"/><path d="${disco(c, o, .2 * q, .1 * q)}" fill="${o.c}"/><path d="${disco(c, o, .07 * q, .15 * q)}" fill="${osc(o.c, .4)}"/>`; },
    va(o, c, P, q, li) { const w = .5, h = .42; return li([[-w, -.18, 0], [-w, .18, 0]], .045, o.c) + li([[w, -.18, 0], [w, .18, 0]], .045, o.c) + li([[-w, 0, 0], [-w, 0, h], [w, 0, h], [w, 0, 0]], .06, o.c); },
    pi(o, c, P, q, li) { return `${sombra(c, o, .2 * q)}<path d="${disco(c, o, .16 * q, .03)}" fill="#20292b" stroke="${INK}" stroke-opacity=".5"/>` + li([[0, 0, .03], [0, 0, 1.65]], .055, o.c); },
    ar(o, c, P, q, li) { return li(arco(0, 0, .34, 0, 360, 30), .05, o.c); },
    es(o, c, P, q, li) { const n = 8, l = 3.6, w = .27; let r = li([[-l / 2, -w, 0], [l / 2, -w, 0]], .035, o.c) + li([[-l / 2, w, 0], [l / 2, w, 0]], .035, o.c); for (let i = 0; i <= n; i++) { const u = -l / 2 + l * i / n; r += li([[u, -w, 0], [u, w, 0]], .05, o.c); } return r; },
    ma(o, c, P, q) { const [X, Y, s] = P(0, 0, 0), k = q * s / 100; return `${sombra(c, o, .3 * q)}<g transform="translate(${r1(X)} ${r1(Y)}) scale(${r2(k * (o.e ? -1 : 1))} ${r2(k)})"><path d="M-26 0H26M0 0V-40" stroke="#20292b" stroke-width="7" stroke-linecap="round"/><path d="M-17 -34L-23 -118Q-25 -139 -8 -142Q-14 -148 -13 -161Q-11 -177 0 -177Q11 -177 13 -161Q14 -148 8 -142Q25 -139 23 -118L17 -34Z" fill="${o.c}" stroke="${INK}" stroke-opacity=".62" stroke-width="3" stroke-linejoin="round"/><path d="M-15 -120L-11 -48M15 -120L11 -48M0 -132V-46" stroke="${INK}" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" fill="none"/></g>`; },
    mi(o, c, P, q) { return porteria(c, (u, v, z) => sitio(o, u, v, z), 2.2 * q, 1.2 * q, .8 * q, .22 * q); },
    po(o, c) { return porteria(c, (u, v, z) => sitio(o, u, v, z), 7.32 * o.s, 2.44 * o.s, 1.9 * o.s); },
    re(o, c, P, q, li) { const w = .75, a = [[-w, 0, .08], [w, 0, .08], [w, .42, 1.05], [-w, .42, 1.05]], red = [], v = p => sitio(o, ...p.map(x => x * q)); for (let i = 1; i < 8; i++) red.push([lerp3(a[0], a[1], i / 8), lerp3(a[3], a[2], i / 8)], [lerp3(a[0], a[3], i / 8), lerp3(a[1], a[2], i / 8)]); return li([[-w, .75, 0], a[3]], .04, '#7d8a85') + li([[w, .75, 0], a[2]], .04, '#7d8a85') + `<path d="${via(c, a.map(v), 1)}" fill="${INK}" fill-opacity=".34"/><path d="${red.map(l => via(c, l.map(v))).join('')}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1"/>` + li([...a, a[0]], .06, o.c); },
    cl(o, c, P, q) { return caja3(c, o, 1 * q, .5 * q, .14 * q); },
    st(o, c, P, q) { return caja3(c, o, .5 * q, .2 * q, .22 * q); },
    fi(o, c, P, q) { const [X, Y, s] = P(0, 0, 0), r = cl(.42 * q * s, 11, 90), t = String(o.t || ''); return `<g transform="translate(${r1(X)} ${r1(Y)})"><ellipse cy="${r1(r * .16)}" rx="${r1(r * 1.02)}" ry="${r1(r)}" fill="#000" fill-opacity=".28"/><circle r="${r1(r)}" fill="${o.c}" stroke="#fff" stroke-width="${r1(r * .13)}"/><text y="${r1(r * (t.length > 2 ? .24 : .37))}" font-size="${r1(r * (t.length > 2 ? .68 : 1.06))}" font-weight="800" text-anchor="middle" fill="${sobre(o.c)}">${esc(t.slice(0, 3))}</text></g>`; },
    te(o, c, P) { const [X, Y] = P(0, 0, 0); return cinta(X, Y, o.t || '…', 23 * o.s, o.c === '#ffffff' ? '' : o.c); }
  };
  const lerp3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const sitio = (o, u, v, z = 0) => { const a = (o.a || 0) * Math.PI / 180, k = Math.cos(a), s = Math.sin(a); v = -v; return [o.x + u * k - v * s, o.y + u * s + v * k, z]; };
  const disco = (c, o, r, z = 0) => via(c, arco(o.x, o.y, r, 0, 360, 18).map(p => [p[0], p[1], z]), 1);
  const sombra = (c, o, r, a = .26) => `<path d="${disco(c, { x: o.x + r * .18, y: o.y - r * .1 }, r * 1.18)}" fill="#000" fill-opacity="${a}"/>`;
  function caja3(c, o, w, l, h) { const v = [[-w, -l], [w, -l], [w, l], [-w, l]], lado = [0, 1, 2, 3].map(i => { const a = v[i], b = v[(i + 1) % 4], m = sitio(o, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); return [c.p(...m)[1], via(c, [sitio(o, ...a, 0), sitio(o, ...b, 0), sitio(o, ...b, h), sitio(o, ...a, h)], 1), i]; }).sort((a, b) => a[0] - b[0]); return `<path d="${via(c, v.map(p => sitio({ ...o, x: o.x + w * .08, y: o.y + l * .08 }, p[0] * 1.06, p[1] * 1.06, 0)), 1)}" fill="#000" fill-opacity=".22"/>` + lado.map(([, d, i]) => `<path d="${d}" fill="${osc(o.c, i % 2 ? .32 : .2)}" stroke="${INK}" stroke-opacity=".5"/>`).join('') + `<path d="${via(c, v.map(p => sitio(o, ...p, h)), 1)}" fill="${o.c}" stroke="${INK}" stroke-opacity=".5"/>`; }

  // ───────── Líneas y zonas
  const TRAZOS = ['balon', 'carrera', 'conduccion', 'tiro', 'salto'];
  const mando = o => o.g || [(o.x + o.u) / 2, (o.y + o.v) / 2];
  // Punto de la línea en t. «g» es por donde pasa a mitad de camino
  const curva = (o, t) => { const m = mando(o), c = [2 * m[0] - (o.x + o.u) / 2, 2 * m[1] - (o.y + o.v) / 2], a = (1 - t) ** 2, b = 2 * t * (1 - t), d = t * t; return [a * o.x + b * c[0] + d * o.u, a * o.y + b * c[1] + d * o.v, 4 * (o.h || 0) * t * (1 - t)]; };
  function linea(o, c) {
    const largo = Math.hypot(o.u - o.x, o.v - o.y), salt = Math.max(2, Math.round(largo / (c.E * .95))); let P = [...Array(49)].map((_, i) => { const t = i / 48, p = curva(o, t); if (o.d === 'salto') p[2] += Math.abs(Math.sin(t * Math.PI * salt)) * .42 * c.E; return c.p(...p); }).map(p => [p[0], p[1]]);
    const w = o.d === 'tiro' ? 6.5 : 4, tot = P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0) || 1, pt = cl(tot * .3, 9, o.d === 'tiro' ? 24 : 19), fin = P[48]; let k = 47; while (k > 1 && Math.hypot(fin[0] - P[k][0], fin[1] - P[k][1]) < pt * .9) k--;
    const dx = fin[0] - P[k][0], dy = fin[1] - P[k][1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, base = [fin[0] - ux * pt * .8, fin[1] - uy * pt * .8]; P = [...P.slice(0, k + 1), base];
    if (o.d === 'conduccion') { const q = []; let ac = 0; const seg = 3; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || .01, m = Math.max(1, Math.round(l / seg)); for (let j = 0; j < m; j++) { const t = j / m, s = ac + l * t, am = 6 * cl(Math.min(s, tot - s - pt) / 14, 0, 1), f = Math.sin(s / 26 * 2 * Math.PI) * am; q.push([mix(a[0], b[0], t) - (b[1] - a[1]) / l * f, mix(a[1], b[1], t) + (b[0] - a[0]) / l * f]); } ac += l; } q.push(base); P = q; }
    const d = 'M' + P.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L'), dash = o.d === 'carrera' ? ' stroke-dasharray="12 9"' : '', pu = `M${r1(fin[0])} ${r1(fin[1])}L${r1(fin[0] - ux * pt - uy * pt * .5)} ${r1(fin[1] - uy * pt + ux * pt * .5)}L${r1(fin[0] - ux * pt + uy * pt * .5)} ${r1(fin[1] - uy * pt - ux * pt * .5)}Z`;
    let som = ''; if (o.h) som = `<path d="M${[...Array(25)].map((_, i) => { const p = curva(o, i / 24), q = c.p(p[0], p[1], 0); return r1(q[0]) + ' ' + r1(q[1]); }).join('L')}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="4"/>`;
    return `${som}<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${INK}" stroke-opacity=".5" stroke-width="${w + 3}"${dash}/><path d="${pu}" fill="${INK}" fill-opacity=".5" stroke="${INK}" stroke-opacity=".5" stroke-width="3"/><path d="${d}" stroke="${o.c}" stroke-width="${w}"${dash}/><path d="${pu}" fill="${o.c}"/><path class="toca" d="${d}" stroke="#000" stroke-opacity="0" stroke-width="26"/></g>`;
  }
  const zona = (o, c) => { const p = o.d === 'o' ? arco(0, 0, 1, 0, 360, 40).map(([a, b]) => [(o.x + o.u) / 2 + a * Math.abs(o.u - o.x) / 2, (o.y + o.v) / 2 + b * Math.abs(o.v - o.y) / 2, 0]) : [[o.x, o.y, 0], [o.u, o.y, 0], [o.u, o.v, 0], [o.x, o.v, 0]]; return `<path d="${via(c, p, 1)}" fill="${o.c}" fill-opacity=".26" stroke="${o.c}" stroke-width="3" stroke-dasharray="10 7" stroke-linejoin="round"/>`; };

  // ───────── Un objeto en su sitio
  const GENTE = { gk: 1, ju: 1, en: 1 }, SUELO = { zo: 1, es: 1, ar: 1, li: 1 };
  function objeto(o, c) {
    if (o.q === 'li') return linea(o, c); if (o.q === 'zo') return zona(o, c);
    const q = c.E * o.s, P = (u, v, z) => c.p(...sitio(o, u * q, v * q, z * q));
    if (GENTE[o.q]) {
      const [X, Y, s] = c.p(o.x, o.y, 0), k = s * q / 100, an = PO[o.p]?.an || 30, t = String(o.t || ''), J = o.J || puntosDe(o);
      const cx = (J[7][0] + J[8][0] + J[0][0]) / 3; return `<ellipse cx="${r1(X + cx * k * .8)}" cy="${r1(Y - k * 3)}" rx="${r1(an * k)}" ry="${r1(an * k * (c.w === 'planta' ? .4 : .26))}" fill="#000" fill-opacity="${PO[o.p]?.aire ? .2 : .28}"/><g transform="translate(${r1(X)} ${r1(Y)}) scale(${r2(k * 1000) / 1000})${o.a ? ` rotate(${o.a} 0 -70)` : ''}" fill="none" stroke-linecap="round" stroke-linejoin="round">${persona(o, J)}</g>${t.length > 2 ? cinta(X, Y + 15, t, 14) : ''}`;
    }
    const li = (pts, g, k) => { const s = P(0, 0, 0)[2], w = Math.max(2, g * q * s), d = via(c, pts.map(p => sitio(o, ...p.map(v => v * q)))); return `<path d="${d}" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="${r1(w + 2.4)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${k}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`; };
    return GEO[o.q](o, c, P, q, li);
  }

  // ───────── Colores, valores de partida y limpieza. Un dibujo puede venir de una copia o de otro dispositivo: solo pasa lo que se reconoce
  const COLORES = ['#ffd21f', '#f58220', '#e02b36', '#ef5da8', '#8a4fd3', '#2563d9', '#35b6e6', '#1fa35c', '#ffffff', '#1b2321'];
  const INI = { gk: { c: '#ffd21f', p: 'base' }, ju: { c: '#e02b36', p: 'parado', b: 1 }, en: { c: '#4a5b70', p: 'parado', b: 1 }, fi: { c: '#2563d9' }, ba: { c: '#ffffff' }, co: { c: '#f58220' }, se: { c: '#e02b36' }, va: { c: '#ffd21f' }, pi: { c: '#ffd21f' }, ar: { c: '#35b6e6' }, es: { c: '#ffd21f' }, ma: { c: '#2563d9' }, mi: { c: '#ffffff' }, po: { c: '#ffffff' }, re: { c: '#f58220' }, cl: { c: '#2563d9' }, st: { c: '#8a4fd3' }, te: { c: '#ffffff' }, zo: { c: '#ffd21f', d: 'r' }, li: { c: '#ffffff', d: 'balon' } };
  const num = (v, a, b, d) => typeof v === 'number' && isFinite(v) ? cl(r2(v), a, b) : d;
  function limpia(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.o)) return null; const f = CAMPOS[d.f] ? d.f : 'porteria', n = Math.round(num(d.n, 1, PASOS, 1)), vistos = new Set(); let id = 0;
    const cambio = (m, o) => { const r = {}; for (const k of ['x', 'y']) if (typeof m[k] === 'number') r[k] = num(m[k], -120, 120, 0); if (typeof m.a === 'number') r.a = num(m.a, -360, 360, 0); if (typeof m.h === 'number') r.h = num(m.h, 0, 12, 0); if (GENTE[o.q] && PO[m.p]) r.p = m.p; for (const k of ['e', 'b']) if (m[k] != null) r[k] = m[k] ? 1 : 0; return r; };
    const o = d.o.slice(0, MAX).flatMap(x => {
      if (!x || !Object.hasOwn(INI, x.q)) return []; const i = INI[x.q], r = { i: Number.isInteger(x.i) && x.i > 0 && x.i < 1e6 && !vistos.has(x.i) ? x.i : 0, q: x.q, x: num(x.x, -120, 120, 0), y: num(x.y, -120, 120, 2), c: HEX.test(x.c) ? x.c.toLowerCase() : i.c }; if (r.i) vistos.add(r.i);
      if (x.q === 'li' || x.q === 'zo') { r.u = num(x.u, -120, 120, r.x + 2); r.v = num(x.v, -120, 120, r.y + 2); r.d = x.q === 'zo' ? x.d === 'o' ? 'o' : 'r' : TRAZOS.includes(x.d) ? x.d : 'balon'; if (x.q === 'li') { if (Array.isArray(x.g)) r.g = [num(x.g[0], -120, 120, r.x), num(x.g[1], -120, 120, r.y)]; r.h = num(x.h, 0, 12, 0); r.n = Math.round(num(x.n, 0, n - 1, 0)); } return [r]; }
      r.s = num(x.s, .4, 3, 1); if (x.a) r.a = num(x.a, -360, 360, 0); if (x.t) r.t = String(x.t).slice(0, x.q === 'te' ? 60 : x.q === 'fi' ? 3 : 16); if (x.h) r.h = num(x.h, 0, 12, 0);
      if (GENTE[x.q]) { r.p = PO[x.p] ? x.p : i.p; for (const k of ['e', 'b', 'l']) if (x[k]) r[k] = 1; } else if (x.e) r.e = 1;
      if (x.m && typeof x.m === 'object') { const m = {}; for (let k = 1; k < n; k++) if (x.m[k] && typeof x.m[k] === 'object') { const v = cambio(x.m[k], x); if (Object.keys(v).length) m[k] = v; } if (Object.keys(m).length) r.m = m; }
      return [r];
    });
    for (const x of o) if (!x.i) { do id++; while (vistos.has(id)); x.i = id; vistos.add(id); }
    return { v: 1, f, w: VISTAS.includes(d.w) ? d.w : 'frente', b: d.b === 0 || d.b === false ? 0 : 1, n, o };
  }
  // El objeto tal como está en un paso: su estado de partida más los cambios de cada paso hasta ese
  const en = (o, i) => { let r = o; if (o.m && i > 0) for (let k = 1; k <= i; k++) if (o.m[k]) r = { ...r, ...o.m[k] }; return r; };
  const GK = { n: 'GK LAB', c: ['#015f3d', '#0c1510'] };
  const orden = (c, l) => l.map((o, k) => [o, SUELO[o.q] ? (o.q === 'zo' ? -3e3 : o.q === 'li' ? -1e3 : -2e3) : o.q === 'te' || o.q === 'fi' ? 5e3 : c.p(o.x, o.y)[1], k]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
  const capa = (d, l, c, atr) => orden(c, l).map(o => `<g data-o="${o.i}"${atr ? atr(o) : ''}>${objeto(o, c)}</g>`).join('');
  let serie = 0;
  const marco = (d, club, dentro, x = '') => `<svg viewBox="0 0 ${W} ${H}" class="cesped" font-family="'Instrument Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" ${x}><g class="fondo">${fondo(d, club || GK, 'pz' + ++serie)}</g><g class="capa">${dentro}</g></svg>`;
  // Dibujo quieto: el primer paso con las flechas de todos
  const quieto = d => capa(d, d.o, camara(d.f, d.w));

  // Nombre del club para una valla: hasta 22 letras, sin partir palabras ni acabar en «de»
  function corto(n) { n = n.replace(/[\s,]+S\.?\s?A\.?\s?D\.?\s*$/i, '').trim(); if (n.length <= 22) return n; const l = n.slice(0, 23).replace(/\s+\S*$/, '').replace(/(\s+(de|del|la|las|los|el|y|i|a|d'|-))+$/i, ''); return l.length > 3 ? l : n.slice(0, 22); }

  // ───────── Movimiento. Entre un paso y el siguiente, lo que se mueve sigue la flecha que sale de él, si la hay, y si no va en línea recta
  const mueve = { balon: ['ba'], tiro: ['ba'], carrera: ['gk', 'ju', 'en'], salto: ['gk', 'ju', 'en'], conduccion: ['gk', 'ju', 'en', 'ba'] };
  // Añade un paso y lleva a la punta de cada flecha lo que tenía en su origen
  function conPaso(d) {
    const i = d.n - 1, usados = new Set(), E = CAMPOS[d.f].e; let n = 0; d.n++;
    for (const l of d.o) if (l.q === 'li' && l.n === i) for (const g of l.d === 'conduccion' ? [['gk', 'ju', 'en'], ['ba']] : [mueve[l.d]]) {
      const c = d.o.filter(o => g.includes(o.q) && !usados.has(o.i)).map(o => { const x = en(o, i); return [Math.hypot(x.x - l.x, x.y - l.y), o]; }).filter(x => x[0] < 1.5 * E).sort((a, b) => a[0] - b[0])[0]; if (!c) continue;
      const o = c[1]; usados.add(o.i); (o.m ??= {})[i + 1] = { x: r2(l.u + (l.d === 'conduccion' && o.q === 'ba' ? .35 * E : 0)), y: r2(l.v) }; n++;
    }
    return n;
  }
  function escena(d, i, t) {
    const E = CAMPOS[d.f].e, u = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    return d.o.flatMap(o => {
      if (o.q === 'li') return o.n === i ? [o] : []; if (o.q === 'zo' || !o.m) return [o]; const a = en(o, i), b = en(o, i + 1); if (!o.m[i + 1]) return [a];
      const l = d.o.find(l => l.q === 'li' && l.n === i && mueve[l.d].includes(o.q) && Math.hypot(l.x - a.x, l.y - a.y) < 1.5 * E && Math.hypot(l.u - b.x, l.v - b.y) < 1.5 * E), p = l ? curva(l, u) : null, r = { ...(u < .5 ? a : b) };
      r.x = p ? p[0] + mix(a.x - l.x, b.x - l.u, u) : mix(a.x, b.x, u); r.y = p ? p[1] + mix(a.y - l.y, b.y - l.v, u) : mix(a.y, b.y, u); r.a = mix(a.a || 0, b.a || 0, u); r.h = Math.max(mix(a.h || 0, b.h || 0, u), p ? p[2] : 0);
      if (GENTE[o.q]) {
        const A = puntosDe(a), B = puntosDe(b), J = A.map((q, k) => lj(q, B[k], u)), dist = Math.hypot(b.x - a.x, b.y - a.y) / E;
        if (dist > 1 && !PO[a.p].aire && !PO[a.p].tr) { const f = Math.sin(u * Math.max(2, Math.round(dist * .9)) * Math.PI) * 24 * Math.sin(Math.PI * cl(u, 0, 1)); for (const k of f > 0 ? [9, 11, 13] : [10, 12, 14]) J[k] = [J[k][0], J[k][1] - Math.abs(f) * (k < 11 ? .5 : 1)]; }
        r.J = J;
      }
      return [r];
    });
  }
  const seMueve = d => d.n > 1 || !!conPaso(JSON.parse(JSON.stringify(d)));
  // Reproduce el dibujo dentro de su svg. Devuelve cómo pararlo. Si la página se repinta a mitad, «otro» da el svg que ocupa ahora su sitio
  function anima(svg, dib, fin, otro) {
    const d = JSON.parse(JSON.stringify(dib)); if (d.n === 1) conPaso(d); const c = camara(d.f, d.w); let g = svg.querySelector('.capa'); const T1 = 1300, PA = 380; let vivo = true, t0;
    const para = () => { if (!vivo) return; vivo = false; fin?.(); };
    const paso = now => { if (!vivo) return; if (!svg.isConnected) { svg = otro?.(); if (!svg) return para(); g = svg.querySelector('.capa'); } t0 ??= now; const t = now - t0, i = Math.floor(t / (T1 + PA)); if (i >= d.n - 1 && t > (d.n - 1) * (T1 + PA) + 900) return para(); g.innerHTML = i >= d.n - 1 ? capa(d, escena(d, d.n - 1, 0), c) : capa(d, escena(d, i, cl((t % (T1 + PA) - PA) / T1, 0, 1)), c); requestAnimationFrame(paso); };
    requestAnimationFrame(paso); return para;
  }

  // ───────── Imagen para mandar o imprimir
  async function png(dib, club) {
    let k = club || GK;
    if (k.e) try { const im = new Image(); im.src = k.e.f; await im.decode(); const c = Object.assign(document.createElement('canvas'), { width: 192, height: 192 }), w = im.naturalWidth / k.e.n, h = im.naturalHeight / k.e.n; c.getContext('2d').drawImage(im, (k.e.j % k.e.n) * w, Math.floor(k.e.j / k.e.n) * h, w, h, 0, 0, 192, 192); k = { ...k, e: { f: c.toDataURL('image/png'), j: 0, n: 1 } }; } catch { k = { ...k, e: null }; }
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(marco(dib, k, quieto(dib), `xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}"`)); await im.decode();
    const c = Object.assign(document.createElement('canvas'), { width: W * 2, height: H * 2 }); c.getContext('2d').drawImage(im, 0, 0, W * 2, H * 2); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('imagen')), 'image/png'));
  }

  // ───────── Dibujo dentro de una página: quieto, y con el botón de reproducir si algo se mueve
  let puestos = [];
  function vista(dib, club, alt, mudo) { const d = limpia(dib); if (!d) return ''; const m = !mudo && seMueve(d); if (m) puestos.push(d); return `<div class="piz">${marco(d, club, quieto(d), `role="img" aria-label="${esc(alt)}"`)}${m ? `<button type="button" class="pzv" data-a="piz-ver" data-i="${puestos.length - 1}" aria-label="${T('Ver el ejercicio en movimiento')}">${ic('play')}</button>` : ''}</div>`; }
  function ver(b, i) {
    const d = puestos[i]; if (!d) return; if (b._para) return b._para(); const k = JSON.stringify(d), svg = () => b.closest('.piz').querySelector('svg'), pon = () => { b.classList.add('on'); b.innerHTML = ic('stop'); };
    pon(); const para = b._para = anima(svg(), d, () => { b._para = null; b.classList.remove('on'); b.innerHTML = ic('play'); svg().querySelector('.capa').innerHTML = quieto(d); },
      () => { const n = [...document.querySelectorAll('.pzv')].find(x => JSON.stringify(puestos[x.dataset.i]) === k); if (!n) return null; b = n; b._para = para; pon(); return svg(); });
  }

  // ───────── Editor
  const IC = { x: 'M6 6l12 12M18 6L6 18', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3', redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3', play: 'M8 5.500v13l10.500-6.500z', stop: 'M7 7h10v10H7z', move: 'M5 3.500l14 7.500-6 1.800-2.500 6.200z', del: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5', dup: 'M8 8h12v12H8zM4 16V4h12', flip: 'M12 3v18M9 7L4 17h5zM15 7l5 10h-5z', back: 'M12 11a4 4 0 100-8 4 4 0 000 8zM4 21c0-4.400 3.600-7 8-7s8 2.600 8 7M8.500 4.500Q12 9 15.500 4.500', tail: 'M10 12a4.500 4.500 0 100-9 4.500 4.500 0 000 9zM14 5c4 0 5 4 4 9', plus: 'M12 5v14M5 12h14', swap: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4', line: 'M4 20L20 4', check: 'M5 12.500l4.500 4.500L19 7' };
  const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`, $ = id => document.getElementById(id);
  const NOM = () => ({ gk: T('Portero#uno'), ju: T('Jugador'), en: T('Entrenador'), fi: T('Ficha#num'), ba: T('Balón'), co: T('Cono'), se: T('Seta'), va: T('Valla'), pi: T('Pica'), ar: T('Aro'), es: T('Escalera'), ma: T('Maniquí'), mi: T('Portería pequeña'), po: T('Portería'), re: T('Rebotador'), cl: T('Colchoneta'), st: T('Step'), te: T('Texto'), 'zo:r': T('Zona'), 'zo:o': T('Círculo'), 'li:balon': T('Balón#linea'), 'li:carrera': T('Carrera'), 'li:conduccion': T('Conducción'), 'li:tiro': T('Tiro'), 'li:salto': T('Saltos') });
  const NPOS = () => ({ parado: T('De pie'), base: T('Posición básica'), corre: T('Carrera'), pecho: T('Blocaje al pecho'), alto: T('Blocaje alto'), raso: T('Blocaje raso'), estirada: T('Estirada'), caida: T('Caída'), cruz: T('Bloqueo en cruz'), punos: T('Salida aérea'), rodillas: T('De rodillas'), sentado: T('Sentado'), mano: T('Saque de mano'), pie: T('Golpeo') });
  const NCAM = () => ({ porteria: T('Área pequeña'), area: T('Área de penalti'), medio: T('Medio campo'), campo: T('Campo entero'), libre: T('Sin líneas') }), NVIS = () => ({ frente: T('Frente'), lado: T('Lado'), planta: T('Arriba') });
  const clave = o => o.q === 'li' || o.q === 'zo' ? o.q + ':' + o.d : o.q, nombre = o => (NOM()[clave(o)] || '') + (o.t ? ' ' + o.t : '');
  // Encuadre de cada miniatura, alrededor del punto donde pisa
  const CAJA = { ba: [13, 23, 5], co: [18, 29, 8], se: [17, 14, 13], va: [34, 32, 14], pi: [40, 74, 9], ar: [23, 22, 22], es: [58, 30, 26], ma: [40, 96, 8], mi: [74, 78, 24], po: [212, 222, 40], re: [50, 74, 30], cl: [62, 40, 36], st: [34, 26, 20], fi: [30, 28, 30], te: [40, 20, 20] };
  function mini(q, x = {}) {
    const [k, v] = q.split(':'), c = camara('libre', 'planta'), [X, Y] = c.p(0, 6);
    if (k === 'li') return `<svg viewBox="${X - 60} ${Y - 26} 120 52" aria-hidden="true">${objeto({ ...INI.li, q: 'li', d: v, x: -1.05, y: 6.2, u: 1.05, v: 5.8, h: 0, ...x }, c)}</svg>`;
    if (k === 'zo') return `<svg viewBox="${X - 46} ${Y - 30} 92 60" aria-hidden="true">${objeto({ ...INI.zo, q: 'zo', d: v, x: -.8, y: 5.55, u: .8, v: 6.45, ...x }, c)}</svg>`;
    const o = { ...INI[k], q: k, x: 0, y: 6, s: 1, t: k === 'fi' ? '1' : k === 'te' ? 'Aa' : '', ...x }, w = GENTE[k] ? x.p ? [54, 118, 8] : [36, 100, 7] : CAJA[k]; return `<svg viewBox="${r1(X - w[0])} ${r1(Y - w[1])} ${w[0] * 2} ${w[1] + w[2]}" aria-hidden="true">${objeto(o, c)}</svg>`;
  }
  const GRUPOS = () => [[T('Personas'), ['gk', 'ju', 'en', 'fi']], [T('Flechas'), TRAZOS.map(x => 'li:' + x)], [T('Material'), ['ba', 'co', 'se', 'va', 'pi', 'ar', 'es', 'ma', 'mi', 'po', 're', 'cl', 'st']], [T('Zonas y texto'), ['zo:r', 'zo:o', 'te']]];
  // Qué se puede cambiar de cada cosa: p postura, e espejo, b de espaldas, l coleta, t texto, a giro, h altura, c color, s tamaño
  const CAMBIA = { gk: 'pebltcsa', ju: 'pebltcsa', en: 'pebtcsa', fi: 'tcs', te: 'tcs', ba: 'hcs', co: 'cs', se: 'cs', pi: 'cs', ar: 'cs', ma: 'ecs', va: 'acs', es: 'acs', mi: 'as', po: 'as', re: 'acs', cl: 'acs', st: 'acs', li: 'c', zo: 'c' };
  let Z = null;
  const cam = () => camara(Z.d.f, Z.d.w), objs = () => Z.d.o.map(o => en(o, Z.paso)), sel = () => Z.sel && Z.d.o.find(o => o.i === Z.sel), bot = (z, l, c = '', x = '') => `<button type="button" class="b ${c}" data-z="${z}" ${x}>${l}</button>`;
  const foto = () => { Z.hist.push(JSON.stringify(Z.d)); if (Z.hist.length > 80) Z.hist.shift(); Z.fut = []; };
  // Un cambio en el paso 2 o en los siguientes solo vale desde ese paso; el color, el tamaño y el texto son del objeto entero
  function pon(o, v) { if (Z.paso && o.q !== 'li' && o.q !== 'zo') { const m = {}; for (const k in v) if ('xyapebh'.includes(k)) m[k] = v[k]; else o[k] = v[k]; if (Object.keys(m).length) (o.m ??= {})[Z.paso] = { ...o.m[Z.paso], ...m }; } else Object.assign(o, v); }
  // Punto del campo bajo un punto de la pantalla, sin salirse del dibujo ni de las vallas
  function dentro(X, Y) { const c = cam(), f = Z.d.f, C = CAMPOS[f], p = c.inv(cl(X, 5, W - 5), cl(Y, 5, H - 5)), ce = cierres(c, f); if (ce.length) p[1] = Math.max(p[1], C.ym + .3); if (ce.length > 1) p[0] = Math.max(p[0], ce[1][0](0)[0] + .3); return [r2(p[0]), r2(p[1])]; }

  function pintaB(todo) {
    const s = $('pz-b'), c = cam(); if (todo) s.querySelector('.fondo').innerHTML = fondo(Z.d, Z.club, 'pzed');
    const foco = s.contains(document.activeElement); s.classList.toggle('arma', !!Z.tool);
    s.querySelector('.capa').innerHTML = capa(Z.d, objs(), c, o => ` tabindex="0" role="button" aria-label="${esc(nombre(o))}" aria-pressed="${o.i === Z.sel}"${o.q === 'li' && o.n !== Z.paso ? ' opacity=".3"' : ''}`);
    const o = sel(); let h = ''; if (o) {
      const e = en(o, Z.paso), as = (p, k) => { const q = c.p(p[0], p[1], k === 'g' ? (o.h || 0) : 0); return `<circle class="asa" data-h="${k}" cx="${r1(q[0])}" cy="${r1(q[1])}" r="${k === 'g' ? 9 : 11}"/>`; };
      if (o.q === 'li') h = as([o.x, o.y], 'x') + as(mando(o), 'g') + as([o.u, o.v], 'u'); else if (o.q === 'zo') h = as([o.x, o.y], 'x') + as([o.u, o.v], 'u');
      else { const R = ({ po: 4, mi: 1.5, es: 2, re: 1.1, cl: 1.2, va: .7, st: .7 }[o.q] || (GENTE[o.q] ? .55 : .42)) * (o.q === 'po' ? 1 : c.E) * o.s; h = `<path class="aro" d="${disco(c, e, Math.max(R, 15 / c.p(e.x, e.y)[2]))}"/>`; }
      if (Z.paso && o.m?.[Z.paso]?.x != null && Z.paso) { const a = en(o, Z.paso - 1), A = c.p(a.x, a.y), B = c.p(e.x, e.y); h = `<path class="rastro" d="M${r1(A[0])} ${r1(A[1])}L${r1(B[0])} ${r1(B[1])}"/><circle class="rastro" cx="${r1(A[0])}" cy="${r1(A[1])}" r="5"/>` + h; }
    }
    s.querySelector('.mandos').innerHTML = h; if (foco && Z.sel) s.querySelector(`[data-o="${Z.sel}"]`)?.focus({ preventScroll: true });
  }
  const guarda = f => { const a = document.activeElement, k = a?.dataset?.z ? [a.dataset.z, a.dataset.v] : null, id = a?.id; f(); const n = id && $(id) || k && [...$('piz').querySelectorAll('[data-z]')].find(x => x.dataset.z === k[0] && x.dataset.v === k[1]); if (n && n !== document.activeElement) n.focus({ preventScroll: true }); };
  function pintaH() {
    const n = NOM(); $('pz-h').innerHTML = `<button type="button" class="pzm" data-z="tool" data-v="" aria-pressed="${!Z.tool}">${ic('move')}<span>${T('Seleccionar y mover')}</span></button>` + GRUPOS().map(([t, l]) => `<h3>${t}</h3><div class="pzt">${l.map(q => `<button type="button" data-z="tool" data-v="${q}" aria-pressed="${Z.tool === q}">${mini(q, Z.col[q.split(':')[0]] ? { c: Z.col[q.split(':')[0]] } : {})}<span>${n[q]}</span></button>`).join('')}</div>`).join('');
  }
  const paleta = o => { const l = [...new Set([...(Z.club.c || []), ...COLORES].map(c => c.toLowerCase()))]; return `<div class="pzc" role="group" aria-label="${T('Color')}">${l.map(c => `<button type="button" data-z="color" data-v="${c}" aria-pressed="${o.c === c}" aria-label="${T('Color {0}', c)}" style="background:${c}"></button>`).join('')}</div>`; };
  const regla = (k, l, v, a, b, p, f) => `<label class="pzr"><span>${l}<b id="pz-v-${k}">${f}</b></span><input type="range" id="pz-r-${k}" data-r="${k}" min="${a}" max="${b}" step="${p}" value="${v}"></label>`;
  const FMT = { s: v => Math.round(v * 100) + ' %', a: v => Math.round(v) + '°', h: v => (+v).toLocaleString(Idioma.loc, { maximumFractionDigits: 1 }) + ' m' };
  function pintaE() {
    const o0 = sel(), el = $('pz-e'); if (!o0) return el.innerHTML = `<p class="note">${T('Toca algo del campo para cambiar su postura, su color o su tamaño.')}</p>`;
    const o = en(o0, Z.paso), k = CAMBIA[o.q], np = NPOS(), tog = (z, i, l, on) => `<button type="button" class="chip" data-z="${z}" aria-pressed="${!!on}">${ic(i)}${l}</button>`;
    let h = `<div class="row"><h3>${esc(NOM()[clave(o)])}</h3><div class="row">${bot('dup', ic('dup'), 'ico', `aria-label="${T('Duplicar')}" title="${T('Duplicar')}"`)}${bot('del', ic('del'), 'ico', `aria-label="${T('Quitar del campo')}" title="${T('Quitar del campo')}"`)}</div></div>`;
    if (k.includes('p')) h += `<div class="pzp" role="group" aria-label="${T('Postura')}">${POSTURAS.map(p => `<button type="button" data-z="pose" data-v="${p}" aria-pressed="${o.p === p}" aria-label="${np[p]}" title="${np[p]}">${mini(o.q, { p, c: o.c, b: o.b, e: o.e, l: o.l })}</button>`).join('')}</div>`;
    const t = [k.includes('e') && tog('flip', 'flip', T('Espejo'), o.e), k.includes('b') && tog('back', 'back', T('De espaldas'), o.b), k.includes('l') && tog('tail', 'tail', T('Coleta'), o.l)].filter(Boolean); if (t.length) h += `<div class="chips">${t.join('')}</div>`;
    if (o.q === 'li') h += `<div class="pzt cinco" role="group" aria-label="${T('Tipo de flecha')}">${TRAZOS.map(x => `<button type="button" data-z="trazo" data-v="${x}" aria-pressed="${o.d === x}">${mini('li:' + x, { c: o.c })}<span>${NOM()['li:' + x]}</span></button>`).join('')}</div>${/balon|tiro/.test(o.d) ? regla('h', T('Altura del balón'), o.h || 0, 0, 8, .5, FMT.h(o.h || 0)) : ''}<div class="chips"><button type="button" class="chip" data-z="gira">${ic('swap')}${T('Cambiar el sentido')}</button>${o.g ? `<button type="button" class="chip" data-z="recta">${ic('line')}${T('Hacerla recta')}</button>` : ''}</div><p class="mute small">${T('Mueve el punto del centro para curvarla.')}</p>`;
    if (o.q === 'zo') h += `<div class="seg" role="group" aria-label="${T('Forma')}">${[['r', T('Zona')], ['o', T('Círculo')]].map(([v, l]) => `<button type="button" data-z="forma" data-v="${v}" aria-pressed="${o.d === v}">${l}</button>`).join('')}</div>`;
    if (k.includes('t')) h += `<label>${o.q === 'te' ? T('Texto') : o.q === 'fi' ? T('Número o letra') : T('Nombre o número (opcional)')}<input id="pz-t" maxlength="${o.q === 'te' ? 60 : o.q === 'fi' ? 3 : 16}" value="${esc(o.t || '')}" autocomplete="off"></label>`;
    if (k.includes('c')) h += paleta(o);
    if (k.includes('h')) h += regla('h', T('Altura sobre el suelo'), o.h || 0, 0, 3, .1, FMT.h(o.h || 0));
    if (k.includes('s')) h += regla('s', T('Tamaño'), o.s, .5, 2.5, .05, FMT.s(o.s)); if (k.includes('a')) h += regla('a', T('Giro'), o.a || 0, -180, 180, 5, FMT.a(o.a || 0));
    el.innerHTML = h;
  }
  function pintaF() {
    const c = NCAM(), v = NVIS(); $('pz-f').innerHTML = `<h3>${T('Campo')}</h3><div class="chips">${Object.keys(CAMPOS).map(k => `<button type="button" class="chip" data-z="campo" data-v="${k}" aria-pressed="${Z.d.f === k}">${c[k]}</button>`).join('')}</div><h3>${T('Vista')}</h3><div class="seg" role="group" aria-label="${T('Vista')}">${VISTAS.map(k => `<button type="button" data-z="vista" data-v="${k}" aria-pressed="${Z.d.w === k}">${v[k]}</button>`).join('')}</div>
      <label class="pzk"><input type="checkbox" id="pz-vallas" ${Z.d.b ? 'checked' : ''}><span>${T('Vallas con los colores y el escudo del club')}</span></label><h3>${T('Partir de un modelo')}</h3><div class="pzmo">${modelos().map((m, i) => `<button type="button" data-z="modelo" data-v="${i}">${marco(m.d, Z.club, quieto(m.d), 'aria-hidden="true"')}<span>${esc(m.n)}</span></button>`).join('')}</div>${Z.d.o.length ? `<div>${bot('vacia', T('Vaciar el campo'), 'del')}</div>` : ''}`;
  }
  function pintaP() {
    const n = Z.d.n; $('pz-p').innerHTML = `${bot('play', ic(Z.para ? 'stop' : 'play') + `<span>${Z.para ? T('Parar') : T('Reproducir')}</span>`, '', `aria-label="${Z.para ? T('Parar') : T('Reproducir')}"${!Z.para && !seMueve(Z.d) ? ' disabled' : ''}`)}<div class="seg" role="group" aria-label="${T('Pasos del ejercicio')}">${[...Array(n)].map((_, i) => `<button type="button" data-z="paso" data-v="${i}" aria-pressed="${Z.paso === i}" aria-label="${T('Paso {0}', i + 1)}">${i + 1}</button>`).join('')}</div>${n < PASOS ? bot('mas', ic('plus') + `<span>${T('Paso')}</span>`, '', `aria-label="${T('Añadir paso')}"`) : ''}${n > 1 ? bot('menos', ic('del'), 'ico', `aria-label="${T('Borrar el paso {0}', Z.paso + 1)}" title="${T('Borrar el paso {0}', Z.paso + 1)}"`) : ''}`;
    const e = $('pz-p').querySelector('.seg'), a = e.children[Z.paso]; e.scrollLeft = a.offsetLeft - e.offsetLeft - (e.clientWidth - a.offsetWidth) / 2;
    for (const [z, l] of [['undo', Z.hist], ['redo', Z.fut]]) $('piz').querySelectorAll(`[data-z=${z}]`).forEach(b => { b.disabled = !l.length; });
  }
  const ayuda = () => { const q = Z.tool?.split(':')[0]; $('pz-a').textContent = Z.para ? '' : !Z.tool ? Z.d.o.length ? Z.paso ? T('Paso {0}: arrastra cada cosa a donde termina en este paso.', Z.paso + 1) : '' : T('Elige una figura y toca el campo para colocarla.') : q === 'li' ? T('Arrastra sobre el campo, desde donde empieza hasta donde acaba.') : q === 'zo' ? T('Arrastra sobre el campo de una esquina a la otra.') : T('Toca el campo para colocarlo. Cada toque pone uno.'); };
  function pinta(todo) { if (!Z) return; guarda(() => { pintaB(todo); pintaH(); pintaE(); pintaF(); pintaP(); }); const p = $('piz'); p.dataset.tab = Z.tab; p.dataset.w = Z.d.w; p.querySelectorAll('[data-z=tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === Z.tab)); p.classList.toggle('con', !!Z.sel); ayuda(); }

  const nuevoId = () => Math.max(0, ...Z.d.o.map(o => o.i)) + 1;
  function coloca(q, x, y) {
    if (Z.d.o.length >= MAX) return Z.toast(T('No caben más cosas en este dibujo.')); foto(); const o = { i: nuevoId(), q, x, y, s: 1, ...INI[q], ...(Z.col[q] ? { c: Z.col[q] } : {}) };
    if (q === 'fi') o.t = String(Math.min(99, Math.max(0, ...Z.d.o.filter(o => o.q === 'fi').map(o => +o.t || 0)) + 1)); if (q === 'te') o.t = T('Texto'); if (q === 'gk' && Z.d.f === 'campo') delete o.b;
    Z.d.o.push(o); Z.sel = o.i; if (GENTE[q] || q === 'po' || q === 'te') { Z.tool = ''; Z.tab = 'edit'; } pinta(); if (q === 'te') { const t = $('pz-t'); t?.focus(); t?.select(); }
  }
  // Pasa el dibujo a otro campo o a otra vista. Al cambiar de campo cada cosa se queda donde se ve; al cambiar de vista, donde está
  function cambiaCampo(f, w) {
    foto(); const a = cam(), mismo = f === Z.d.f; Z.d.f = f; Z.d.w = w; const c = cam();
    const pasa = (x, y) => { if (mismo) { const q = c.p(x, y); if (q[0] > 4 && q[0] < W - 4 && q[1] > Math.max(4, c.hor) && q[1] < H - 4) return [x, y]; return dentro(q[0], q[1]); } const q = a.p(x, y); return dentro(q[0], q[1]); };
    for (const o of Z.d.o) { const e = o.m && Object.fromEntries(Object.keys(o.m).map(k => [k, en(o, +k)])); [o.x, o.y] = pasa(o.x, o.y); if (o.u != null) [o.u, o.v] = pasa(o.u, o.v); if (o.g) o.g = pasa(...o.g); if (o.m) for (const k in o.m) if (o.m[k].x != null) { const p = pasa(e[k].x, e[k].y); o.m[k].x = p[0]; o.m[k].y = p[1]; } }
    pinta(true);
  }
  function para() { const f = Z?.para; if (f) { Z.para = null; f(); } }
  const H_ = {
    sal: () => cierra(false), listo: () => cierra(true), tab: v => { Z.tab = v; pinta(); },
    tool: (v, ev) => { Z.tool = v === Z.tool ? '' : v; if (Z.tool) Z.sel = 0; const q = v.split(':')[0]; if (v && ev.detail === 0) { Z.tool = ''; const c = dentro(W / 2, H * .62), e = dentro(W / 2 + 130, H * .62 - 60); if (q === 'li' || q === 'zo') { foto(); const o = { i: nuevoId(), q, d: v.split(':')[1], c: Z.col[q] || INI[q].c, x: c[0], y: c[1], u: e[0], v: e[1], ...(q === 'li' ? { h: 0, n: Z.paso } : {}) }; Z.d.o.push(o); Z.sel = o.i; Z.tab = 'edit'; } else return coloca(q, ...c); } pinta(); },
    undo: () => { if (!Z.hist.length) return; Z.fut.push(JSON.stringify(Z.d)); vuelve(Z.hist.pop()); }, redo: () => { if (!Z.fut.length) return; Z.hist.push(JSON.stringify(Z.d)); vuelve(Z.fut.pop()); },
    dup: () => { const o = sel(); if (!o || Z.d.o.length >= MAX) return; foto(); const n = JSON.parse(JSON.stringify(o)), c = cam(), q = c.p(o.x, o.y), p = dentro(q[0] + 34, q[1] + 14), dx = p[0] - o.x, dy = p[1] - o.y; n.i = nuevoId(); for (const x of [n, ...Object.values(n.m || {})]) if (x.x != null) { x.x = r2(x.x + dx); x.y = r2(x.y + dy); } if (n.u != null) { n.u = r2(n.u + dx); n.v = r2(n.v + dy); } if (n.g) n.g = [r2(n.g[0] + dx), r2(n.g[1] + dy)]; if (n.q === 'fi' && +n.t) n.t = String(+n.t + 1); Z.d.o.push(n); Z.sel = n.i; pinta(); },
    del: () => { if (!sel()) return; foto(); Z.d.o = Z.d.o.filter(o => o.i !== Z.sel); Z.sel = 0; Z.tab = 'add'; pinta(); },
    pose: v => { foto(); pon(sel(), { p: v }); pinta(); }, flip: () => { const o = sel(); foto(); pon(o, { e: en(o, Z.paso).e ? 0 : 1 }); pinta(); }, back: () => { const o = sel(); foto(); pon(o, { b: en(o, Z.paso).b ? 0 : 1 }); pinta(); }, tail: () => { const o = sel(); foto(); o.l = o.l ? 0 : 1; pinta(); },
    color: v => { const o = sel(); foto(); o.c = v; Z.col[o.q] = v; pinta(); }, trazo: v => { const o = sel(); foto(); o.d = v; if (!/balon|tiro/.test(v)) o.h = 0; pinta(); }, forma: v => { foto(); sel().d = v; pinta(); },
    gira: () => { const o = sel(); foto(); [o.x, o.y, o.u, o.v] = [o.u, o.v, o.x, o.y]; pinta(); }, recta: () => { foto(); delete sel().g; pinta(); },
    campo: v => { if (v !== Z.d.f) cambiaCampo(v, Z.d.w); }, vista: v => { if (v !== Z.d.w) cambiaCampo(Z.d.f, v); }, vacia: () => { foto(); Z.d.o = []; Z.d.n = 1; Z.paso = Z.sel = 0; pinta(); },
    modelo: v => { const m = modelos()[v]; foto(); Z.d = JSON.parse(JSON.stringify(m.d)); Z.paso = Z.sel = 0; Z.tool = ''; const n = $('pz-n'); if (!n.value.trim() || Z.deModelo === n.value) n.value = Z.deModelo = m.n; pinta(true); },
    paso: v => { Z.paso = +v; pinta(); }, mas: () => { foto(); const n = conPaso(Z.d); Z.paso = Z.d.n - 1; Z.tool = ''; pinta(); if (n) Z.toast(T('Lo que tenía una flecha ya está en su punta. Mueve lo demás si hace falta.')); },
    menos: () => { foto(); const i = Z.paso; for (const o of Z.d.o) { if (o.m) { const m = {}; if (!i) { const b = o.m[1]; if (b) Object.assign(o, b); } for (const k in o.m) if (+k !== (i || 1)) m[+k > (i || 1) ? k - 1 : k] = o.m[k]; o.m = m; if (!Object.keys(m).length) delete o.m; } } Z.d.o = Z.d.o.filter(o => o.q !== 'li' || o.n !== i); for (const o of Z.d.o) if (o.q === 'li' && o.n > i) o.n--; Z.d.n--; Z.paso = Math.max(0, i - 1); if (!sel()) Z.sel = 0; pinta(); },
    play: () => { if (Z.para) return para(); Z.sel = 0; Z.tool = ''; pintaB(); const z = Z; Z.para = anima($('pz-b'), Z.d, () => { z.para = null; if (Z === z) pinta(); }); pinta(); $('pz-b').querySelector('.mandos').innerHTML = ''; }
  };
  function vuelve(t) { Z.d = JSON.parse(t); Z.paso = Math.min(Z.paso, Z.d.n - 1); if (!sel()) Z.sel = 0; pinta(true); }

  // Ratón, dedo o lápiz sobre el campo
  const punto = ev => { const m = $('pz-b').getScreenCTM().inverse(), p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); return [p.x, p.y, m.a]; };
  function cerca(X, Y, k) { const c = cam(); let r = null, d = 24 * k; for (const o of objs()) { if (o.q === 'zo' || o.q === 'li') continue; const q = c.p(o.x, o.y, o.h || 0), a = GENTE[o.q] ? 45 * q[2] * c.E * o.s / 100 : 0, e = Math.hypot(q[0] - X, q[1] - a - Y); if (e < d) { d = e; r = o; } } return r; }
  function baja(ev) {
    if (ev.button || Z.para || Z.arr) return; const [X, Y, k] = punto(ev), asa = ev.target.closest('[data-h]'), t = Z.tool, q = t.split(':')[0]; ev.preventDefault(); $('pz-b').setPointerCapture(ev.pointerId); if (document.activeElement?.id === 'pz-t' || document.activeElement?.id === 'pz-n') document.activeElement.blur();
    if (asa && !t) { Z.arr = { t: 'asa', h: asa.dataset.h, id: ev.pointerId }; return; }
    let o = ev.target.closest('[data-o]'); o = o && objs().find(x => x.i === +o.dataset.o); if (!o || (o.q === 'zo' && (t || cerca(X, Y, k)))) o = cerca(X, Y, k) || (t ? null : o); if (t && o?.q === 'li') o = null;
    if (q === 'li' || q === 'zo') { const c = cam(), s = o && q === 'li' ? c.p(o.x, o.y) : [X, Y], p = dentro(s[0], s[1]); Z.arr = { t: 'nueva', q, d: t.split(':')[1], p, X, Y, k, id: ev.pointerId }; return; }
    if (!o && t) return coloca(q, ...dentro(X, Y));
    if (!o) { if (Z.sel) { Z.sel = 0; if (Z.tab === 'edit') Z.tab = 'add'; pinta(); } return; }
    const c = cam(), A = c.p(o.x, o.y); Z.arr = { t: 'mueve', o: o.i, dx: A[0] - X, dy: A[1] - Y, X, Y, k, id: ev.pointerId }; if (Z.sel !== o.i) { Z.sel = o.i; Z.tool = ''; Z.tab = 'edit'; pinta(); }
  }
  let pend = 0; const luego = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; if (Z) pintaB(); }); };
  function sigue(ev) {
    const a = Z?.arr; if (!a || a.id !== ev.pointerId) return; const [X, Y] = punto(ev), lejos = Math.hypot(X - a.X, Y - a.Y) > 5 * a.k;
    if (a.t === 'asa') { const o = sel(); if (!a.ya) { foto(); a.ya = 1; } const p = dentro(X, Y); if (a.h === 'x') [o.x, o.y] = p; else if (a.h === 'u') [o.u, o.v] = p; else { const c = cam(), alto = o.h ? c.p(...mando(o))[1] - c.p(...mando(o), o.h)[1] : 0; o.g = dentro(X, Y + alto); } return luego(); }
    if (a.t === 'nueva') { if (!a.o) { if (!lejos) return; if (Z.d.o.length >= MAX) return; foto(); a.o = { i: nuevoId(), q: a.q, d: a.d, c: Z.col[a.q] || INI[a.q].c, x: a.p[0], y: a.p[1], ...(a.q === 'li' ? { h: 0, n: Z.paso } : {}) }; Z.d.o.push(a.o); Z.sel = a.o.i; } [a.o.u, a.o.v] = dentro(X, Y); return luego(); }
    if (!a.ya) { if (!lejos) return; foto(); a.ya = 1; } const o = Z.d.o.find(o => o.i === a.o), c = cam(), e = en(o, Z.paso), p = dentro(X + a.dx, Y + a.dy);
    if (o.u != null) { const A = c.p(o.x, o.y), D = [X + a.dx - A[0], Y + a.dy - A[1]], mv = q => { const s = c.p(...q); return dentro(s[0] + D[0], s[1] + D[1]); }, n = [mv([o.x, o.y]), mv([o.u, o.v]), o.g && mv(o.g)]; [o.x, o.y] = n[0];[o.u, o.v] = n[1]; if (o.g) o.g = n[2]; } else if (p[0] !== e.x || p[1] !== e.y) pon(o, { x: p[0], y: p[1] });
    luego();
  }
  function suelta(ev) { const a = Z?.arr; if (!a || a.id !== ev.pointerId) return; Z.arr = null; if (a.t === 'nueva' && !a.o) Z.toast(T('Arrastra sobre el campo para dibujarla.')); if (a.t === 'mueve' && !a.ya && Z.tab !== 'edit') Z.tab = 'edit'; pinta(); }

  function teclas(ev) {
    ev.stopPropagation(); const c = ev.target.closest('input:not([type=range],[type=checkbox])'), m = ev.metaKey || ev.ctrlKey, k = ev.key.toLowerCase(); if (m && k === 's') { ev.preventDefault(); return cierra(true); }
    if (ev.key === 'Escape') { ev.preventDefault(); if (Z.para) return para(); if (Z.tool) Z.tool = ''; else if (Z.sel) Z.sel = 0; else return cierra(false); return pinta(); } if (c) return ev.key === 'Enter' ? c.blur() : undefined;
    if (m && (k === 'z' || k === 'y')) { ev.preventDefault(); return H_[k === 'y' || ev.shiftKey ? 'redo' : 'undo'](); } if (m && k === 'd' && Z.sel) { ev.preventDefault(); return H_.dup(); }
    const o = sel(), g = ev.target.closest?.('[data-o]'); if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); Z.sel = +g.dataset.o; Z.tab = 'edit'; return pinta(); } if (!o || ev.target.type === 'range') return;
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); return H_.del(); }
    const v = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]; if (v && !ev.target.closest('.seg')) { ev.preventDefault(); foto(); const p = ev.shiftKey ? 26 : 6, c = cam(), mv = q => { const s = c.p(...q); return dentro(s[0] + v[0] * p, s[1] + v[1] * p); }; if (o.u != null) { [o.x, o.y] = mv([o.x, o.y]);[o.u, o.v] = mv([o.u, o.v]); if (o.g) o.g = mv(o.g); } else { const e = en(o, Z.paso), n = mv([e.x, e.y]); pon(o, { x: n[0], y: n[1] }); } pinta(); }
  }
  // Abre el editor a pantalla completa. listo(dibujo, nombre) recibe el resultado. Con «atrás» del móvil se cierra el editor, no la página
  function abrir({ dib, nombre: nom = '', club, toast, listo, estado }) {
    if (Z) return; const d = limpia(dib) || { v: 1, f: 'porteria', w: 'frente', b: 1, n: 1, o: [] }; Z = estado || { d, sel: 0, tool: '', paso: 0, hist: [], fut: [], tab: 'add', col: {}, ini: JSON.stringify(d), nom }; Object.assign(Z, { club: club || GK, toast, listo, vuelta: document.activeElement, arr: null, para: null, args: { dib, nombre: nom, club, toast, listo } });
    const el = Object.assign(document.createElement('div'), { id: 'piz', className: 'pz' }); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T('Pizarra'));
    const desh = `<span class="pzu">${bot('undo', ic('undo'), 'ico', `aria-label="${T('Deshacer')}" title="${T('Deshacer')}"`)}${bot('redo', ic('redo'), 'ico', `aria-label="${T('Rehacer')}" title="${T('Rehacer')}"`)}</span>`;
    el.innerHTML = `<header>${bot('sal', ic('x'), 'ico', `aria-label="${T('Salir de la pizarra')}"`)}<input id="pz-n" maxlength="100" autocomplete="off" placeholder="${T('Nombre del ejercicio')}" aria-label="${T('Nombre del ejercicio')}" value="${esc(Z.nom)}"><div class="row">${desh}${bot('listo', T('Guardar'), 'pri')}</div></header>
      <div class="pz-m"><div class="pz-c"><svg id="pz-b" class="cesped" viewBox="0 0 ${W} ${H}" font-family="'Instrument Sans',system-ui,sans-serif" role="group" aria-label="${T('Campo')}"><g class="fondo"></g><g class="capa"></g><g class="mandos"></g></svg><p id="pz-a" role="status"></p></div><div class="pz-p" id="pz-p"></div></div>
      <div class="pz-t"><div class="seg" role="group" aria-label="${T('Herramientas')}">${[['add', T('Añadir')], ['edit', T('Editar')], ['campo', T('Campo')]].map(([v, l]) => `<button type="button" data-z="tab" data-v="${v}">${l}</button>`).join('')}</div>${desh}</div><div class="pz-h" id="pz-h"></div><div class="pz-l"><div class="pz-e" id="pz-e"></div><div class="pz-f" id="pz-f"></div></div>`;
    document.body.append(el); $('app').inert = true; try { history.pushState({ ...history.state, piz: 1 }, ''); Z.hs = true; } catch { }
    el.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('[data-z]'); if (!b || b.disabled) return; if (Z.para && b.dataset.z !== 'play') para(); H_[b.dataset.z](b.dataset.v, ev); });
    el.addEventListener('input', ev => { ev.stopPropagation(); const t = ev.target, o = sel(); if (t.id === 'pz-n') { Z.nom = t.value; return; } if (t.id === 'pz-vallas') { foto(); Z.d.b = t.checked ? 1 : 0; return pinta(true); } if (!o) return; if (t.id === 'pz-t') { if (Z.edita !== o.i) { foto(); Z.edita = o.i; } o.t = t.value; return pintaB(); } if (t.dataset.r) { if (!Z.regla) { foto(); Z.regla = 1; } const v = +t.value, k = t.dataset.r; k === 's' ? o.s = v : pon(o, { [k]: v }); $('pz-v-' + k).textContent = FMT[k](v); luego(); } });
    el.addEventListener('change', ev => { ev.stopPropagation(); if (!Z) return; Z.regla = Z.edita = 0; if (ev.target.id !== 'pz-n') pinta(); }); el.addEventListener('keydown', teclas);
    const b = $('pz-b'); b.addEventListener('pointerdown', baja); b.addEventListener('pointermove', sigue); b.addEventListener('pointerup', suelta); b.addEventListener('pointercancel', suelta); b.addEventListener('focusin', ev => { const g = ev.target.closest('[data-o]'); if (g && !Z.arr && +g.dataset.o !== Z.sel && g.matches(':focus-visible')) { Z.sel = +g.dataset.o; Z.tab = 'edit'; pinta(); } });
    addEventListener('popstate', atras); pinta(true); (el.querySelector('[data-z=tool]') || el).focus({ preventScroll: true });
  }
  function atras() { if (Z) { Z.hs = false; cierra(false); } }
  function cierra(ok) {
    const z = Z; if (!z) return; const d = limpia(z.d), n = z.nom = $('pz-n').value.trim(); if (ok && !d.o.length) return z.toast(T('Pon algo en el campo antes de guardar.')); para();
    removeEventListener('popstate', atras); Z = null; $('piz').remove(); $('app').inert = false; if (z.vuelta?.isConnected) z.vuelta.focus({ preventScroll: true });
    const sigue = () => { if (ok) return z.listo(d, n, z.deModelo && z.deModelo === n ? modelos().find(m => m.n === n) : null); if (JSON.stringify(d) !== JSON.stringify(limpia(JSON.parse(z.ini)))) z.toast(T('Dibujo sin guardar'), T('Recuperar'), () => abrir({ ...z.args, estado: z })); };
    if (!z.hs) return sigue(); let ya = 0; const una = () => { if (!ya) { ya = 1; removeEventListener('popstate', una); sigue(); } }; addEventListener('popstate', una); setTimeout(una, 300); history.back();
  }

  // ───────── Modelos para empezar. Son ejercicios inventados para la app
  const L = (d, x, y, u, v, k = {}) => ({ q: 'li', d, x, y, u, v, c: d === 'carrera' || d === 'salto' ? '#ffd21f' : '#ffffff', ...k });
  const modelos = () => [
    { n: T('Centro lateral y blocaje alto'), t: ['Juego aéreo'], x: T('El entrenador centra desde la banda. Hay que decidir, avisar y blocar en el punto más alto, por delante de los maniquíes.'), d: limpia({ f: 'area', w: 'frente', b: 1, n: 2, o: [{ q: 'gk', x: .8, y: 1.4, p: 'base', m: { 1: { x: -1.6, y: 4.6, p: 'alto' } } }, { q: 'en', x: -13.6, y: 8.4, p: 'pie', b: 1 }, { q: 'ba', x: -12, y: 7.9, m: { 1: { x: -1.6, y: 4.7, h: 3 } } }, { q: 'ma', x: -4.6, y: 7.4 }, { q: 'ma', x: 3, y: 9 }, { q: 'ma', x: 7, y: 7 }, L('balon', -12, 7.9, -1.6, 4.7, { h: 3.5, g: [-7, 5] }), L('carrera', .8, 1.4, -1.6, 4.6)] }) },
    { n: T('Desplazamiento lateral y estirada'), t: ['Caída', 'Reacción'], x: T('Pasos laterales por detrás de los conos sin cruzar los pies. Al salir del último, tiro raso al palo largo y estirada.'), d: limpia({ f: 'porteria', w: 'frente', b: 1, n: 3, o: [{ q: 'gk', x: -2.6, y: 1.5, p: 'base', m: { 1: { x: .7, y: 1.5 }, 2: { x: 1.7, y: 1, p: 'estirada' } } }, { q: 'co', x: -2, y: 2.7 }, { q: 'co', x: -1, y: 2.7 }, { q: 'co', x: 0, y: 2.7 }, { q: 'en', x: -1.1, y: 7.7, p: 'pie', b: 1 }, { q: 'ba', x: -.4, y: 7.3, m: { 2: { x: 3, y: .9, h: .7 } } }, L('carrera', -2.6, 1.5, .7, 1.5), L('tiro', -.4, 7.3, 3, .9, { n: 1 })] }) },
    { n: T('Achique en el uno contra uno'), t: ['Uno contra uno'], x: T('El atacante conduce hacia la portería. Achique en carrera, freno antes del golpeo y bloqueo en cruz.'), d: limpia({ f: 'porteria', w: 'lado', b: 1, n: 3, o: [{ q: 'gk', x: 0, y: .8, p: 'base', m: { 1: { x: .4, y: 3.2 }, 2: { x: .7, y: 4.4, p: 'cruz' } } }, { q: 'ju', x: 2.6, y: 10, p: 'corre', b: 1, m: { 1: { x: 1.8, y: 7 }, 2: { p: 'pie' } } }, { q: 'ba', x: 2.3, y: 9.2, m: { 1: { x: 1.4, y: 6.4 }, 2: { x: .8, y: 4.9 } } }, L('conduccion', 2.6, 10, 1.8, 7), L('carrera', 0, .8, .4, 3.2), L('tiro', 1.4, 6.4, .8, 4.9, { n: 1 })] }) },
    { n: T('Juego de pies y cambio de orientación'), t: ['Juego de pies', 'Distribución'], x: T('Control orientado y pase a una portería pequeña. El balón vuelve por el otro lado y se busca la contraria.'), d: limpia({ f: 'area', w: 'planta', b: 1, n: 3, o: [{ q: 'gk', x: 0, y: 5.5, p: 'pie', c: '#ffd21f' }, { q: 'en', x: 0, y: 15, p: 'pie', b: 1, m: { 1: { p: 'parado' } } }, { q: 'ba', x: .6, y: 14, m: { 1: { x: .8, y: 6 }, 2: { x: -14, y: 13.6 } } }, { q: 'mi', x: -14, y: 14.5, a: 180 }, { q: 'mi', x: 14, y: 14.5, a: 180 }, { q: 'ju', x: 5, y: 9, p: 'corre', m: { 1: { x: 2, y: 7 } } }, L('balon', .6, 14, .8, 6), L('balon', .8, 6, -14, 13.6, { n: 1 }), L('carrera', 5, 9, 2, 7, { n: 0 })] }) }
  ];
  return { limpia, vista, ver, png, abrir, modelos, nuevas: () => { puestos = []; }, abierta: () => !!Z, camara, marco, quieto, objeto, seMueve, conPaso, escena, CAMPOS, VISTAS, POSTURAS, GK, INI };
})();
