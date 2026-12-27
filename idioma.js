// Idioma de la app. El español está en el propio código; el inglés y el francés, en idiomas/xx.json, con el texto español como clave.
// T('Hola {0}', x) devuelve el texto en el idioma elegido. Lo que va detrás de # distingue dos sentidos de una misma palabra y no se ve.
const Idioma = {
  list: { es: ['Español', 'es-ES'], en: ['English', 'en-GB'], fr: ['Français', 'fr-FR'] }, id: 'es', loc: 'es-ES', words: {}, falta: new Set(),
  saved() { try { const l = localStorage.getItem('gk-idioma'); return this.list[l] ? l : ''; } catch { return ''; } },
  async set(l) {
    if (!this.list[l]) l = 'es'; const n = this.n = (this.n || 0) + 1, w = l === 'es' ? {} : await fetch(`idiomas/${l}.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(new Error('idioma')));
    if (n !== this.n) return; // ya se ha pedido otro
    Object.assign(this, { id: l, loc: this.list[l][1], words: w }); document.documentElement.lang = l; try { localStorage.setItem('gk-idioma', l); } catch { }
  },
  // Ordinal de una posición: 1.º, 1st, 1er. Con f, en femenino
  ord(n, f) { if (this.id === 'es') return n + (f ? '.ª' : '.º'); if (this.id === 'fr') return n === 1 ? f ? '1re' : '1er' : n + 'e'; const t = n % 100; return n + (t > 10 && t < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); },
  one(n) { return this.id === 'fr' ? n < 2 : n === 1; }
};
function T(s, ...a) {
  if (s == null || s === '') return ''; s = String(s); let w = Idioma.words[s];
  if (w == null) { const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); w = Idioma.words[m[2]]; if (w == null) { if (Idioma.id !== 'es') Idioma.falta.add(m[2]); w = s.replace(/#.*$/, ''); } else w = m[1] + w + m[3]; }
  return a.length ? w.replace(/\{(\d)\}/g, (_, i) => a[i] ?? '') : w;
}
