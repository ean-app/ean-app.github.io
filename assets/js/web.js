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

// ===== Entradas como en mathi.jp (Lander, 14/12): tres efectos con sus mismos tiempos. Se probó a cambiarlas por
// títulos que suben e imágenes que cargan en persiana y Lander volvió a estas: la persiana parecía un error.
//  · baraja: cada letra aparece por turno (22 ms entre letras) y durante 280 ms enseña letras al azar del
//    propio texto, cambiando 30 veces por segundo, hasta quedarse con la suya. Desde el 15/12 solo al pasar el
//    ratón por enlaces y botones: los títulos entran con el bloque verde de la app (función bloque, más abajo).
//  · parpadeo: cada bloque se enciende y se apaga al azar 320 ms antes de quedarse (60 ms entre bloques).
//    Para párrafos, listas y preguntas.
//  · destello: las imágenes entran con cuatro golpes de opacidad (0,55 · 0,1 · 0,8 · 0,3) y un fundido.
// La letra falsa se pinta encima con ::before y la de verdad sigue debajo en transparente, así que nada
// cambia de ancho. Al terminar se devuelve el texto original tal cual. Sin animaciones del sistema, no hay
// ninguna: todo aparece quieto.
(() => {
  const raiz = document.documentElement;
  const bloques = [...document.querySelectorAll('.aparece, .entrada')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { bloques.forEach(b => b.classList.add('visto')); return; }
  raiz.classList.add('anima');
  const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const ruido = (i, t) => { const e = Math.sin(i * 127.1 + t * 311.7) * 43758.5453; return e - Math.floor(e); };
  const reloj = (dur, alPaso, alFin, retraso = 0) => {
    let t0 = null;
    const paso = ahora => {
      if (t0 === null) t0 = ahora + retraso * 1000;
      const t = (ahora - t0) / 1000;
      if (t >= 0) alPaso(t);
      if (t < dur) requestAnimationFrame(paso); else alFin();
    };
    requestAnimationFrame(paso);
  };

  function baraja(el, { retraso = 0, oculta = true } = {}) {
    if (el._baraja) return;
    el._baraja = true;
    const original = el.innerHTML, letras = [];
    const textos = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) textos.push(w.currentNode);
    textos.forEach(n => {
      if (!n.textContent.trim()) return;
      const f = document.createDocumentFragment();
      [...n.textContent].forEach(c => {
        if (/\s/.test(c)) { f.appendChild(document.createTextNode(c)); return; }
        const s = document.createElement('span');
        s.className = 'letra'; s.textContent = c; s._semilla = Math.random() * 1000;
        if (oculta) s.style.opacity = '0';
        f.appendChild(s); letras.push(s);
      });
      n.replaceWith(f);
    });
    const unicas = [...new Set(letras.map(s => s.textContent))].join('');
    const fuente = unicas.length > 3 ? unicas : unicas + ALFABETO;
    const PASO = 0.022, TIEMPO = 0.28;
    let fotograma = -1;
    el.style.opacity = '';
    el.classList.add('visto');
    reloj((letras.length - 1) * PASO + TIEMPO, t => {
      const f = Math.floor(t * 30), nuevo = f !== fotograma; fotograma = f;
      letras.forEach((s, m) => {
        const v = t - m * PASO, estado = v < 0 ? 0 : v < TIEMPO ? 1 : 2;
        s.style.opacity = estado === 0 && oculta ? '0' : '';
        s.classList.toggle('barajando', estado === 1);
        if (estado === 1 && nuevo) s.dataset.g = fuente[Math.floor(ruido(s._semilla + m, f) * fuente.length)];
      });
    }, () => { el.innerHTML = original; el._baraja = false; }, retraso);
  }

  function parpadeo(els, retraso = 0) {
    if (!els.length) return;
    const PASO = 0.06, TIEMPO = 0.32;
    els.forEach(e => { e.style.opacity = '0'; });
    let fotograma = -1;
    reloj((els.length - 1) * PASO + TIEMPO, t => {
      const f = Math.floor(t * 30); if (f === fotograma) return; fotograma = f;
      els.forEach((e, d) => {
        const u = t - d * PASO, encendido = u < 0 ? false : u > TIEMPO ? true : ruido(d + 50, f) < 0.55;
        e.style.opacity = encendido ? '' : '0';
      });
    }, () => els.forEach(e => { e.style.opacity = ''; }), retraso);
  }

  function destello(els, retraso = 0) {
    els.forEach((e, i) => { e.style.animationDelay = (retraso + i * 0.08) + 's'; e.classList.add('destello'); e.addEventListener('animationend', () => e.classList.remove('destello'), { once: true }); });
  }

  // Títulos (Lander, 15/12): entran con la animación de textos de la app y de los vídeos, el bloque verde que sube,
  // destapa y baja (ver .bloque en ean.css). Para que no canse, no todos igual: los títulos grandes van palabra a
  // palabra, en cadena (3 fotogramas entre palabras, como en los vídeos); los pequeños (pasos, fichas, rótulos)
  // con un solo bloque para todo el título, que pasa de una vez. Al terminar se devuelve el HTML original.
  function bloque(el, { retraso = 0 } = {}) {
    if (el._bloque) return;
    el._bloque = true;
    const original = el.innerHTML, partes = [];
    const grande = parseFloat(getComputedStyle(el).fontSize) >= 30;
    const textos = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) textos.push(w.currentNode);
    textos.forEach(n => {
      if (!n.textContent.trim()) return;
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(trozo => {
        if (!trozo) return;
        if (/^\s+$/.test(trozo)) { f.appendChild(document.createTextNode(trozo)); return; }
        const s = document.createElement('span'), t = document.createElement('span');
        s.className = 'bloque'; t.className = 'tinta'; t.textContent = trozo; s.appendChild(t);
        f.appendChild(s); partes.push(s);
      });
      n.replaceWith(f);
    });
    // grandes: en cadena; pequeños: todas las palabras a la vez, como un solo bloque que pasa
    const PASO = !grande ? 0 : partes.length > 8 ? 0.06 : 0.1;
    partes.forEach((s, i) => { s.style.setProperty('--d', (retraso + i * PASO) + 's'); });
    el.style.opacity = '';
    el.classList.add('visto');
    const ultimo = partes[partes.length - 1];
    if (!ultimo) { el._bloque = false; return; }
    ultimo.firstChild.addEventListener('animationend', () => { el.innerHTML = original; el._bloque = false; }, { once: true });
  }

  const TITULOS = 'h1, h2, h3, h4';
  function entra(b) {
    const titulos = b.matches(TITULOS) ? [b] : [...b.querySelectorAll(TITULOS)];
    const medios = [...b.querySelectorAll('img, video, .insignia, .qr, .calendarios > *, .demo')]
      .filter(m => !m.closest('.insignia, .qr, .demo') || m.matches('.insignia, .qr, .demo'))
      .filter(m => m.getBoundingClientRect().width >= 48 || m.matches('.insignia, .qr'));
    const textos = [...b.querySelectorAll('p, li, details')].filter(t => !t.closest('.qr, .insignia, details > p') && !t.querySelector('p, li'));
    b.classList.add('visto');
    titulos.forEach((t, i) => bloque(t, { retraso: i * 0.12 }));
    parpadeo(textos, titulos.length ? 0.3 : 0);
    destello(medios, titulos.length ? 0.25 : 0);
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { io.unobserve(e.target); entra(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  bloques.forEach(b => io.observe(b));

  // Al pasar el ratón barajan sus letras, sin esconderlas: los enlaces de la barra y del pie, y los botones de
  // texto (los de borde y el del escaparate). Dura un tercio de segundo y el ancho no se mueve.
  document.querySelectorAll('.barra nav a, .pie a').forEach(a => a.addEventListener('mouseenter', () => baraja(a, { oculta: false })));
  document.querySelectorAll('.btn-borde, .esc-boton').forEach(a => a.addEventListener('mouseenter', () => baraja(a.querySelector('span') || a, { oculta: false })));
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

// ===== Guiños (14/12). Pequeños, para quien se fija; ninguno estorba ni tapa nada importante.
//  · en la consola, un "bip bip" para quien mire el código;
//  · al cambiar de pestaña, el título avisa de que algo caduca;
//  · escribir "barri" en cualquier sitio (o abrir "¿Quién es Barri?") hace que Barri asome por la esquina y salude
//    con su bocadillo, la animación de la app;
//  · sin conexión, el Barri electrocutado de la app lo dice, y se va solo cuando vuelve la red.
(() => {
  const EN = document.documentElement.lang === 'en';
  const raiz = new URL('../', document.currentScript ? document.currentScript.src : location.href);   // assets/
  const img = n => new URL('img/' + n, raiz).href;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  console.log('%c bip bip ', 'background:#00B56B;color:#0C2D27;font:600 14px sans-serif;padding:4px 8px',
    EN ? 'Peeking at the code? Ean is a final degree project by Lander Martínez. Say hi: eanapp.hola@gmail.com'
       : '¿Curioseando el código? Ean es un Trabajo de Fin de Estudios de Lander Martínez. Escribe a eanapp.hola@gmail.com');

  const titulo = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? (EN ? 'Bip bip… something is about to expire' : 'Bip bip… algo está a punto de caducar') : titulo;
  });

  // Barri asoma por la esquina de abajo
  let asoma = null, fuera = 0;
  function saluda() {
    if (!asoma) {
      asoma = document.createElement('div');
      asoma.className = 'barri-asoma'; asoma.setAttribute('aria-hidden', 'true');
      asoma.innerHTML = '<img alt="" width="85" height="155">';
      document.body.appendChild(asoma);
    }
    const i = asoma.querySelector('img');
    i.src = img(quieto ? 'barri_bip.png' : 'barri_bip.webp') + (quieto ? '' : '?' + Date.now());   // empieza de cero cada vez
    requestAnimationFrame(() => asoma.classList.add('ve'));
    clearTimeout(fuera); fuera = setTimeout(() => asoma.classList.remove('ve'), 4200);
  }
  let tecleado = '';
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
    if (e.key.length !== 1) return;
    tecleado = (tecleado + e.key.toLowerCase()).slice(-5);
    if (tecleado === 'barri') saluda();
  });
  document.querySelectorAll('details').forEach(d => {
    if (/Barri\?/.test(d.querySelector('summary')?.textContent || '')) d.addEventListener('toggle', () => { if (d.open) saluda(); });
  });

  // Sin conexión
  const sinRed = new Image(); sinRed.src = img('barri_electrocutado.png');   // se trae ya: sin red no se podría
  let aviso = null;
  addEventListener('offline', () => {
    if (!aviso) {
      aviso = document.createElement('div');
      aviso.className = 'sin-red'; aviso.setAttribute('role', 'status');
      aviso.innerHTML = '<img alt="" width="30" height="50"><p></p>';
      aviso.querySelector('img').src = sinRed.src;
      aviso.querySelector('p').textContent = EN ? "No connection. What you've already seen is still here." : 'Sin conexión. Lo que ya has visto sigue aquí.';
      document.body.appendChild(aviso);
    }
    requestAnimationFrame(() => aviso.classList.add('ve'));
  });
  addEventListener('online', () => { if (aviso) aviso.classList.remove('ve'); });
})();

// ===== Secciones nuevas (14/12)
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EN = document.documentElement.lang === 'en';

  // Los móviles de verdad: el canto se hace con capas finas apiladas hacia atrás, como el del escaparate
  document.querySelectorAll('[data-movil] .movil-canto').forEach(canto => {
    const CAPAS = 14;
    for (let i = 0; i < CAPAS; i++) {
      const c = document.createElement('i'), f = i / (CAPAS - 1), luz = Math.sin(f * Math.PI);
      const g = Math.round(52 + 72 * Math.pow(luz, 1.4));
      c.style.setProperty('--c', `rgb(${g},${g},${g + 3})`);
      c.style.setProperty('--z', `calc(var(--mh) * ${(-0.04 * f).toFixed(4)})`);
      if (i > 2 && i < CAPAS - 3) c.className = 'boton';
      canto.appendChild(c);
    }
  });

  // El imán de calendario dice la fecha de HOY, como el de la app
  const hoy = new Date();
  const MESES = EN ? ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'] : ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
  const DIAS = EN ? ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'] : ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  document.querySelectorAll('.cal-hoja').forEach(h => {
    h.querySelector('.cal-mes').textContent = MESES[hoy.getMonth()];
    h.querySelector('.cal-dia').textContent = hoy.getDate();
    h.querySelector('.cal-sem').textContent = DIAS[hoy.getDay()];
  });

  // Las preguntas se abren y se cierran con su altura, no de golpe
  document.querySelectorAll('.preguntas details').forEach(d => {
    const s = d.querySelector('summary'), cuerpo = d.querySelector(':scope > p');
    if (!s || !cuerpo) return;
    let anim = null;
    s.addEventListener('click', e => {
      if (quieto) return;
      e.preventDefault();
      if (anim) anim.cancel();
      const abrir = !d.open;
      if (abrir) d.open = true;
      const alto = cuerpo.scrollHeight;
      const mb = getComputedStyle(cuerpo).marginTop;
      anim = cuerpo.animate(abrir
        ? [{ height: '0px', opacity: 0, marginTop: '0px' }, { height: alto + 'px', opacity: 1, marginTop: mb }]
        : [{ height: alto + 'px', opacity: 1, marginTop: mb }, { height: '0px', opacity: 0, marginTop: '0px' }],
        { duration: 260, easing: 'cubic-bezier(.4,0,.2,1)' });
      anim.onfinish = () => { anim = null; if (!abrir) d.open = false; };
    });
  });
})();
