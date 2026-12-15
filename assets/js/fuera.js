// ===== Ean · fuera.js — el mural de aplicaciones gráficas
// Los mockups (debajo) se descubren al llegar, se desplazan dentro de su marco y se abren en grande al tocarlos.
// Las tarjetas se giran al tocarlas (por delante y por detrás, como en la mano) y, con ratón, se inclinan
// hacia donde está el puntero. Al entrar en pantalla la tarjeta nevera se asoma un poco una vez, para que se vea
// que gira. Las fotos se desplazan dentro de su marco un poco más despacio que la página (solo transform, un
// requestAnimationFrame y solo mientras la sección se ve). Sin animaciones del sistema, nada se mueve solo.
(() => {
  const sec = document.getElementById('fuera');
  if (!sec) return;
  const ancho = () => document.documentElement.style.setProperty('--vw', document.documentElement.clientWidth / 100 + 'px');
  ancho(); addEventListener('resize', ancho);
  if (/[?&]huecos\b/.test(location.search)) { const m = sec.querySelector('.mockups'); if (m) m.classList.add('ver-huecos'); }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raton = matchMedia('(hover: hover) and (pointer: fine)').matches;

  sec.querySelectorAll('.tg-carta').forEach(b => {
    const giro = b.querySelector('.tg-giro');
    b.addEventListener('click', () => {
      b.classList.remove('asoma');
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
    if (!raton || quieto) return;
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      giro.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
      giro.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
    });
    b.addEventListener('pointerleave', () => { giro.style.removeProperty('--ry'); giro.style.removeProperty('--rx'); });
  });

  // los mockups: tocar uno con foto lo abre en grande; Esc, la × o tocar fuera lo cierran
  const ver = sec.querySelector('.mk-ver');
  if (ver && ver.showModal) {
    const grande = ver.querySelector('img');
    sec.querySelectorAll('.mk').forEach(m => m.addEventListener('click', () => {
      const img = m.querySelector('img');
      if (!img) return;
      grande.src = img.currentSrc || img.src; grande.alt = img.alt;
      ver.showModal();
    }));
    ver.addEventListener('click', e => { if (e.target !== grande) ver.close(); });
  }
  // se descubren al entrar en pantalla
  const marcos = [...sec.querySelectorAll('.mk')];
  if (quieto || !('IntersectionObserver' in window)) marcos.forEach(m => m.classList.add('visto'));
  else {
    const vo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); vo.unobserve(e.target); } }), { threshold: .25 });
    marcos.forEach(m => vo.observe(m));
  }

  if (quieto) return;
  const primera = sec.querySelector('.tg-carta');
  const mesa = primera && primera.closest('.mu');
  if (primera && mesa) {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      setTimeout(() => { if (primera.getAttribute('aria-pressed') === 'false') primera.classList.add('asoma'); }, 700);
    }, { threshold: .6 });
    o.observe(mesa);
    primera.addEventListener('animationend', () => primera.classList.remove('asoma'));
  }

  const fotos = [...sec.querySelectorAll('.mu-foto, .mk')].map(m => ({ m, img: m.querySelector('img') })).filter(f => f.img);
  let visible = false, pedido = false;
  function pinta() {
    pedido = false;
    const vh = innerHeight;
    fotos.forEach(({ m, img }) => {
      const r = m.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);   // -1 arriba, 1 abajo
      img.style.setProperty('--py', (Math.max(-1, Math.min(1, p)) * r.height * .06).toFixed(1) + 'px');
    });
  }
  const pide = () => { if (visible && !pedido) { pedido = true; requestAnimationFrame(pinta); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; pide(); }, { rootMargin: '100px 0px' }).observe(sec);
  addEventListener('scroll', pide, { passive: true });
  addEventListener('resize', pide);
})();
