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
