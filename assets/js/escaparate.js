// ===== Ean · escaparate.js — la portada que se recorre con el scroll (estudiada de arcord.studio)
//
// La escena se queda fija (sticky) mientras se baja unas cinco pantallas. Todo sale de UNA cifra, x: cuántas
// pantallas llevas bajadas dentro de la sección, suavizada para que el movimiento no vaya a saltos.
//   · Apertura (0 → O): el trazo verde del QR crece desde detrás del móvil hasta llenar la pantalla (se amplía
//     el viewBox alrededor de un punto que está debajo del móvil, así que el borde sale nítido a cualquier
//     tamaño), el fondo pasa a verde liso, el titular se va y el móvil, que estaba girado, se pone de frente.
//   · Capítulos (O + k·D): el vídeo nuevo sube dentro del móvil, el fondo se funde con el color siguiente de la
//     app y el nombre gigante cruza por detrás, de derecha a izquierda; abajo, su pie y la barra de avance.
// Solo transform, opacity y el viewBox: nada que obligue a recolocar la página. Solo suena (se reproduce) el
// vídeo que se ve; con la sección fuera de pantalla no se calcula nada y los vídeos se paran.
(() => {
  const sec = document.getElementById('escaparate');
  if (!sec) return;
  const $ = s => sec.querySelector(s), $$ = s => [...sec.querySelectorAll(s)];
  const escena = $('.esc-escena'), fondos = $$('.esc-fondos i'), trazo = $('.esc-trazo'), svgs = $$('.esc-trazo svg');
  const nombres = $$('.esc-nombres span'), giro = $('.esc-giro'), pantallas = $$('.esc-p');
  const videos = pantallas.map(p => p.querySelector('video'));
  const portada = $('.esc-portada'), pies = $$('.esc-pie'), piesCaja = $('.esc-pies');
  const boton = $('.esc-boton'), barra = $('.esc-barra'), barraI = barra.firstElementChild;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const O = 1.1, D = 1.0, N = 4;                       // pantallas de scroll: apertura y cada capítulo
  const TINTAS = ['#0C2D27', '#FFFFFF', '#171718', '#171718'];   // color del pie y la barra en cada capítulo
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const suave = t => t * t * (3 - 2 * t);
  const enEntrada = t => t * t * t;

  // Lo que se escribe en el DOM solo se escribe si cambia (sin trabajo de estilo en fotogramas quietos)
  const cache = new WeakMap();
  const pon = (el, prop, val) => {
    let c = cache.get(el); if (!c) cache.set(el, c = {});
    if (c[prop] === val) return; c[prop] = val;
    if (prop === 'vb') el.setAttribute('viewBox', val); else el.style[prop] = val;
  };

  let alto = innerHeight, svgActivo = null, base = null, origen = null, zMax = 40;
  function medir() {
    alto = escena.clientHeight || innerHeight;
    svgActivo = svgs.find(s => getComputedStyle(s).display !== 'none') || svgs[0];
    base = svgActivo.dataset.vb.split(' ').map(Number);
    origen = svgActivo.dataset.o.split(' ').map(Number);
    const r = escena.getBoundingClientRect();
    const k = Math.max(r.width / base[2], r.height / base[3]);          // px por unidad (preserveAspectRatio slice)
    zMax = Math.max(8, 1.7 * Math.hypot(r.width, r.height) / (170 * k)); // el trazo, más ancho que la diagonal
    svgs.forEach(s => cache.delete(s));
  }

  let objetivo = 0, actual = 0, ratonX = 0, ratonY = 0, rx = 0, ry = 0, ultimo = 0, corriendo = false, visible = true, activo = -1;

  function pinta() {
    const x = actual;
    // ---- apertura
    const u = clamp(x / O);
    const z = Math.pow(zMax, enEntrada(clamp(u / 0.92)));
    const [bx, by, bw, bh] = base, [ox, oy] = origen;
    pon(svgActivo, 'vb', `${(ox - (ox - bx) / z).toFixed(3)} ${(oy - (oy - by) / z).toFixed(3)} ${(bw / z).toFixed(3)} ${(bh / z).toFixed(3)}`);
    const verde = clamp((u - 0.55) / 0.3);
    pon(fondos[0], 'opacity', verde.toFixed(3));
    pon(trazo, 'visibility', verde >= 1 ? 'hidden' : 'visible');

    const fuera = clamp(u / 0.3);
    pon(portada, 'opacity', (1 - fuera).toFixed(3));
    pon(portada, 'transform', `translate3d(0, ${(-fuera * 70).toFixed(1)}px, 0)`);
    pon(portada, 'visibility', fuera >= 1 ? 'hidden' : 'visible');

    const g = 1 - suave(clamp(u / 0.85));                // 1 = girado (portada), 0 = de frente
    const tx = 14 * g - ry * 5 * g, ty = -30 * g + rx * 7 * g, tz = 9 * g;
    pon(giro, 'transform', `rotateX(${tx.toFixed(2)}deg) rotateY(${ty.toFixed(2)}deg) rotateZ(${tz.toFixed(2)}deg)`);

    // ---- capítulos
    let cap = -1;
    for (let k = 0; k < N; k++) {
      const s = O + k * D, v = x - s, ultimoCap = k === N - 1;
      const entra = clamp((v + 0.05) / 0.2), sale = ultimoCap ? 1 : clamp((D - v - 0.05) / 0.2);
      pon(nombres[k], 'opacity', (entra * sale).toFixed(3));
      const recorrido = clamp((v + 0.3) / (D + 0.6));
      pon(nombres[k], 'transform', `translate(calc(-50% + ${lerp(48, -48, recorrido).toFixed(2)}vw), -50%)`);
      if (k > 0) pon(fondos[k], 'opacity', clamp((v + 0.15) / 0.3).toFixed(3));
      const pe = clamp((v + 0.02) / 0.18), ps = ultimoCap ? 1 : clamp((D - v - 0.04) / 0.18);
      pon(pies[k], 'opacity', (pe * ps).toFixed(3));
      pon(pies[k], 'transform', `translate3d(0, ${((1 - pe) * 16).toFixed(1)}px, 0)`);
      if (v >= -0.1) cap = k;
    }
    for (let j = 1; j < pantallas.length; j++) {
      const b = O + (j - 1) * D;
      const y = 102 * (1 - suave(clamp((x - b + 0.32) / 0.45)));
      pon(pantallas[j], 'transform', `translate3d(0, ${y.toFixed(2)}%, 0)`);
    }
    const conPie = clamp((x - O + 0.1) / 0.2);
    pon(piesCaja, 'color', TINTAS[Math.max(0, cap)]);
    pon(boton, 'opacity', conPie.toFixed(3));
    pon(barra, 'opacity', conPie.toFixed(3));
    boton.classList.toggle('activo', conPie > 0.5);
    boton.tabIndex = conPie > 0.5 ? 0 : -1;
    pon(barraI, 'transform', `scaleX(${clamp((x - O) / (N * D)).toFixed(4)})`);

    // ---- solo se reproduce el vídeo que se ve
    let ve = 0;
    for (let j = 1; j < pantallas.length; j++) if (x - (O + (j - 1) * D) + 0.32 > 0.25) ve = j;
    if (ve !== activo) {
      activo = ve;
      videos.forEach((vd, j) => { if (j === ve && visible) { vd.play().catch(() => {}); } else vd.pause(); });
    }
  }

  function leer() {
    const y = scrollY - sec.offsetTop;
    objetivo = clamp(y / alto, 0, (sec.offsetHeight - alto) / alto);
  }
  function bucle(t) {
    const dt = Math.min(0.05, ultimo ? (t - ultimo) / 1000 : 0.016); ultimo = t;
    const f = quieto ? 1 : 1 - Math.exp(-dt / 0.085);
    actual += (objetivo - actual) * f;
    rx += (ratonX - rx) * f; ry += (ratonY - ry) * f;
    if (Math.abs(objetivo - actual) < 0.0004) actual = objetivo;
    pinta();
    if (actual !== objetivo || Math.abs(ratonX - rx) > 0.001 || Math.abs(ratonY - ry) > 0.001) requestAnimationFrame(bucle);
    else { corriendo = false; ultimo = 0; }
  }
  const despierta = () => { if (!corriendo && visible) { corriendo = true; requestAnimationFrame(bucle); } };

  addEventListener('scroll', () => { leer(); despierta(); }, { passive: true });
  addEventListener('resize', () => { medir(); leer(); pinta(); });
  if (!quieto && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', e => {
      ratonX = e.clientX / innerWidth * 2 - 1; ratonY = e.clientY / innerHeight * 2 - 1; despierta();
    }, { passive: true });
  }
  new IntersectionObserver(es => es.forEach(e => {
    visible = e.isIntersecting;
    if (!visible) videos.forEach(v => v.pause());
    else { activo = -1; leer(); despierta(); }
  })).observe(sec);

  medir(); leer(); actual = objetivo; pinta();
  sec.pintarYa = () => { leer(); actual = objetivo; pinta(); };   // pinta el fotograma del scroll actual sin esperar (para revisarlo)
})();
