// Ean, lo común de todas las páginas: el menú de idioma se cierra al tocar fuera o con Escape.
document.querySelectorAll('details.idioma').forEach(menu => {
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
});

// Al pasar por el logotipo de la barra se reproduce la animación ORIGINAL del logo (la entrada de la app,
// aep/EAN_logo.aep, renderizada sin fondo con logo_ean_web.jsx): 105 fotogramas a 30 fps en una hoja de
// 15 columnas que se pinta en un lienzo. El último fotograma es el logotipo quieto, así que el relevo no se nota.
(() => {
  const logo = document.querySelector('.barra .logo');
  if (!logo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const FW = 216, FH = 156, COLS = 15, N = 105, FPS = 30;
  const lienzo = document.createElement('canvas');
  lienzo.className = 'logo-anim'; lienzo.width = FW; lienzo.height = FH; lienzo.setAttribute('aria-hidden', 'true');
  logo.appendChild(lienzo);
  const ctx = lienzo.getContext('2d'), hoja = new Image();
  let lista = false, inicio = 0, ultimo = -1;
  hoja.onload = () => { lista = true; };
  hoja.src = new URL('../img/logo-animado.webp', document.currentScript ? document.currentScript.src : location.href).href;
  function pinta(n) { ctx.clearRect(0, 0, FW, FH); ctx.drawImage(hoja, (n % COLS) * FW, Math.floor(n / COLS) * FH, FW, FH, 0, 0, FW, FH); }
  function paso(t) {
    const n = Math.min(N - 1, Math.floor((t - inicio) * FPS / 1000));
    if (n !== ultimo) { pinta(n); ultimo = n; }
    if (n < N - 1) requestAnimationFrame(paso); else logo.classList.remove('animando');
  }
  logo.addEventListener('mouseenter', () => {
    if (!lista || (logo.classList.contains('animando') && ultimo < 60)) return;   // a medias no vuelve a empezar
    pinta(0); ultimo = 0; logo.classList.add('animando');
    requestAnimationFrame(t => { inicio = t; requestAnimationFrame(paso); });
  });
})();

// ===== Entradas (Lander, 14/12): "me gusta cómo cargan las cosas, pero abruma; tienen que parecer cargas,
// no errores". Un ritmo fijo, nada al azar:
//  · títulos: cada palabra sube desde detrás de su línea (35 ms entre palabras);
//  · textos: un fundido corto que sube 10 px (60 ms entre bloques);
//  · imágenes, insignia y QR: cargan de arriba abajo en cinco tramos, como una imagen que llega por la red.
// La letra barajada (mathi.jp) se queda solo para pasar el ratón por los enlaces de la barra y del pie.
// Sin animaciones del sistema, todo aparece quieto.
(() => {
  const raiz = document.documentElement;
  const bloques = [...document.querySelectorAll('.aparece, .entrada')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { bloques.forEach(b => b.classList.add('visto')); return; }
  raiz.classList.add('anima');
  const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const ruido = (i, t) => { const e = Math.sin(i * 127.1 + t * 311.7) * 43758.5453; return e - Math.floor(e); };

  function palabras(el, retraso) {
    const textos = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) textos.push(w.currentNode);
    let n = 0;
    textos.forEach(t => {
      if (!t.textContent.trim()) return;
      const f = document.createDocumentFragment();
      t.textContent.split(/(\s+)/).forEach(trozo => {
        if (!trozo) return;
        if (/^\s+$/.test(trozo)) { f.appendChild(document.createTextNode(trozo)); return; }
        const caja = document.createElement('span'), dentro = document.createElement('span');
        caja.className = 'palabra'; dentro.textContent = trozo;
        dentro.style.animationDelay = (retraso + n++ * 0.035).toFixed(3) + 's';
        caja.appendChild(dentro); f.appendChild(caja);
      });
      t.replaceWith(f);
    });
    return n;
  }

  const TITULOS = 'h1, h2, h3, h4';
  function entra(b) {
    const titulos = b.matches(TITULOS) ? [b] : [...b.querySelectorAll(TITULOS)];
    const medios = [...b.querySelectorAll('img, video, .insignia, .qr, .calendarios > *')]
      .filter(m => !m.closest('.insignia, .qr, .esc-movil') || m.matches('.insignia, .qr'))
      .filter(m => m.getBoundingClientRect().width >= 48 || m.matches('.insignia, .qr'));
    const textos = [...b.querySelectorAll('p, li, details')].filter(t => !t.closest('.qr, .insignia, details > p') && !t.querySelector('p, li'));
    let t = 0;
    titulos.forEach(h => { t = Math.max(t, 0.035 * palabras(h, t ? t * 0.5 : 0)); });
    const base = titulos.length ? Math.min(0.35, t * 0.6 + 0.1) : 0;
    textos.forEach((e, i) => { e.style.animationDelay = (base + i * 0.06).toFixed(3) + 's'; e.classList.add('aparece-texto'); });
    medios.forEach((e, i) => { e.style.animationDelay = (base + 0.1 + i * 0.08).toFixed(3) + 's'; e.classList.add('carga'); });
    b.classList.add('visto');
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { io.unobserve(e.target); entra(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  bloques.forEach(b => io.observe(b));

  // Al pasar el ratón, los enlaces de la barra y del pie barajan sus letras (sin esconderlas), como mathi.jp
  function baraja(el) {
    if (el._baraja) return;
    el._baraja = true;
    const original = el.innerHTML, letras = [];
    const textos = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) textos.push(w.currentNode);
    textos.forEach(n => {
      if (!n.textContent.trim()) return;
      const f = document.createDocumentFragment();
      [...n.textContent].forEach(ch => {
        if (/\s/.test(ch)) { f.appendChild(document.createTextNode(ch)); return; }
        const s = document.createElement('span'); s.className = 'letra'; s.textContent = ch; s._semilla = Math.random() * 1000;
        f.appendChild(s); letras.push(s);
      });
      n.replaceWith(f);
    });
    const unicas = [...new Set(letras.map(s => s.textContent))].join('');
    const fuente = unicas.length > 3 ? unicas : unicas + ALFABETO;
    const PASO = 0.022, TIEMPO = 0.28, dur = (letras.length - 1) * PASO + TIEMPO;
    let t0 = null, fotograma = -1;
    const paso = ahora => {
      if (t0 === null) t0 = ahora;
      const t = (ahora - t0) / 1000, f = Math.floor(t * 30), nuevo = f !== fotograma; fotograma = f;
      letras.forEach((s, m) => {
        const v = t - m * PASO, activa = v >= 0 && v < TIEMPO;
        s.classList.toggle('barajando', activa);
        if (activa && nuevo) s.dataset.g = fuente[Math.floor(ruido(s._semilla + m, f) * fuente.length)];
      });
      if (t < dur) requestAnimationFrame(paso); else { el.innerHTML = original; el._baraja = false; }
    };
    requestAnimationFrame(paso);
  }
  document.querySelectorAll('.barra nav a, .pie a').forEach(a => a.addEventListener('mouseenter', () => baraja(a)));
})();

// ===== Descargar en el ordenador (14/12): desde un PC no se puede instalar nada, así que "Descargar" abre una
// ventana con el QR grande para escanearlo con el móvil, y Google Play como segunda opción. En el móvil el
// botón va directo a Google Play, que es lo que se espera.
(() => {
  const ventana = document.getElementById('ventana-descarga');
  if (!ventana || typeof ventana.showModal !== 'function') return;
  const enOrdenador = () => matchMedia('(hover: hover) and (pointer: fine)').matches && innerWidth > 760;
  let desde = null;
  document.querySelectorAll('[data-descargar]').forEach(b => b.addEventListener('click', e => {
    if (!enOrdenador()) return;
    e.preventDefault(); desde = b; ventana.showModal();
  }));
  ventana.querySelector('.vd-cerrar').addEventListener('click', () => ventana.close());
  ventana.addEventListener('click', e => { const r = ventana.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) ventana.close(); });   // fuera de la caja
  ventana.addEventListener('close', () => { if (desde) desde.focus(); });
})();
