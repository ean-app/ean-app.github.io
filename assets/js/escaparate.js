// ===== Ean · escaparate.js — la portada que se recorre con el scroll (estudiada de arcord.studio)
//
// La escena se queda fija (sticky) mientras se baja unas cinco pantallas. Todo sale de UNA cifra, x: cuántas
// pantallas llevas bajadas dentro de la sección, suavizada para que el movimiento no vaya a saltos.
//   · Apertura (0 → O): la cámara se acerca al patrón del QR por la pieza que hay detrás del móvil hasta que
//     un módulo llena la pantalla (se estrecha el viewBox, así que el borde siempre sale nítido), el fondo pasa
//     a verde liso, el titular se va y el móvil, un poco girado, se pone de frente.
//   · Capítulos (O + k·D): el vídeo nuevo sube dentro del móvil, el fondo se funde con el color siguiente de la
//     app y el nombre gigante cruza por detrás, de derecha a izquierda; abajo, su pie y la barra de avance.
// El patrón es el de la marca (patron_qr.py, 24/11): trazos, esquinas, escalones, ojos y visores de un módulo
// de grueso, nunca un cuadrado suelto y siempre un módulo de aire entre piezas. Con semilla fija: sale igual
// en cada visita. No pisa el titular, la insignia ni el QR. Al llegar, sus piezas cargan desde el móvil hacia fuera.
// Solo transform, opacity y el viewBox. Solo se reproduce el vídeo que se ve; fuera de pantalla no se calcula nada.
(() => {
  const sec = document.getElementById('escaparate');
  if (!sec) return;
  const $ = s => sec.querySelector(s), $$ = s => [...sec.querySelectorAll(s)];
  const escena = $('.esc-escena'), fondos = $$('.esc-fondos i'), patron = $('.esc-patron');
  const nombres = $$('.esc-nombres span'), movil = $('.esc-movil'), giro = $('.esc-giro'), canto = $('.esc-canto');
  const brillo = $('.esc-brillo'), sombra = $('.esc-sombra'), pantallas = $$('.esc-p');
  const videos = pantallas.map(p => p.querySelector('video'));
  // Las grabaciones empiezan con un segundo y pico de pantalla quieta antes de que pase nada (medido fotograma a
  // fotograma): se arrancan justo antes de la acción y van un poco más deprisa. Al final se quedan quietas más de
  // dos segundos: se deja algo más de uno para leer el resultado y se vuelve a la acción, no al 0.
  const INICIO = [0, 1.5, 0, 1.2, 1.0], FIN = [0, 4.6, 0, 10.2, 9.4], RITMO = 1.15;
  function arranca(j) {
    const vd = videos[j];
    vd.playbackRate = j ? RITMO : 1;
    try { vd.currentTime = INICIO[j]; } catch (e) {}
    vd.play().catch(() => {});
  }
  videos.forEach((vd, j) => {
    if (!j || j === 2) return;                                     // la portada no repite; el escáner va aparte
    vd.loop = false;
    vd.addEventListener('ended', () => { if (activo === j && visible) arranca(j); });
    vd.addEventListener('timeupdate', () => { if (vd.currentTime >= FIN[j] && !vd.paused) arranca(j); });
    vd.addEventListener('loadedmetadata', () => { if (vd.paused && vd.currentTime < INICIO[j]) vd.currentTime = INICIO[j]; });
  });
  const capaNombres = $('.esc-nombres');
  const portada = $('.esc-portada'), pies = $$('.esc-pie'), piesCaja = $('.esc-pies');
  const botones = [$('.esc-salta'), $('.esc-descarga')], barra = $('.esc-barra'), barraI = barra.firstElementChild;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const O = 1.1, D = 1.0, N = 4;                       // pantallas de scroll: apertura y cada capítulo
  const TINTAS = ['#0C2D27', '#FFFFFF', '#171718', '#171718'];   // color del pie y la barra en cada capítulo
  const FONDOS = ['#00B56B', '#0C2D27', '#F1F1F2', '#FFFFFF'];   // el fondo de cada capítulo (el botón lo toma al pasar)
  const cabecera = document.querySelector('.cabecera');
  const estado = $('.esc-estado');

  // ---- el escáner, como en el capítulo 1 del vídeo (cap1_escaner.jsx, escaneo_b + tracking.json): el vídeo empieza
  // solo al llegar al capítulo (Lander: que no avance con el scroll) y la app lee el código a los 6,1 s y la fecha a los
  // 10,2 s (segundos del vídeo original). El marco verde sigue lo leído un momento. Al acabar el vídeo entra Mi carrito
  // por la derecha. Cada vez que se vuelve al capítulo, empieza de nuevo.
  const ESCANER = 2, T0V = 2.0, TV = 10;               // la pantalla, y el trozo del vídeo original que lleva
  const LEE = { codigo: 6.1, fecha: 10.2 };
  const PISTA = {
    codigo: { w: .714, h: .19, hasta: 6.75, p: [[5.958,0.496,0.539],[6.000,0.485,0.542],[6.042,0.481,0.544],[6.083,0.477,0.544],[6.125,0.475,0.544],[6.167,0.472,0.542],[6.208,0.470,0.540],[6.250,0.470,0.539],[6.292,0.470,0.540],[6.333,0.472,0.539],[6.375,0.472,0.540],[6.417,0.472,0.540],[6.458,0.472,0.541],[6.500,0.468,0.544],[6.542,0.466,0.543],[6.583,0.466,0.540],[6.625,0.466,0.537],[6.667,0.462,0.533],[6.708,0.462,0.533],[6.750,0.460,0.532],[6.792,0.460,0.532],[6.833,0.458,0.531]] },
    fecha: { w: .57, h: .104, hasta: 10.95, p: [[10.083,0.652,0.438],[10.125,0.650,0.439],[10.167,0.648,0.435],[10.208,0.642,0.433],[10.250,0.634,0.432],[10.292,0.627,0.432],[10.333,0.619,0.437],[10.375,0.619,0.438],[10.417,0.617,0.437],[10.458,0.617,0.435],[10.500,0.627,0.435],[10.542,0.627,0.438],[10.583,0.625,0.441],[10.625,0.629,0.443],[10.667,0.636,0.443],[10.708,0.631,0.442],[10.750,0.627,0.442],[10.792,0.625,0.442],[10.833,0.617,0.439],[10.875,0.612,0.438],[10.917,0.612,0.438],[10.958,0.610,0.439],[11.000,0.610,0.437],[11.042,0.610,0.437]] },
  };
  const esc = $('.esc-esc'), raspa = $('.esc-raspa'), caza = $('.esc-caza'), velo = $('.esc-velo'), luz = $('.esc-luz');
  const p1 = $('.paso.p1'), p2 = $('.paso.p2'), carro = $('.esc-carro'), carrito = $('.esc-carrito');
  let tPrevio = 0;
  // el vídeo se carga entero en memoria: así se puede mover a cualquier fotograma aunque el servidor no sirva por trozos
  // (se pide al llegar al primer capítulo, no al abrir la página: en el móvil la portada tiene que cargar ya)
  let raspaPedido = false;
  const pideRaspa = () => { if (raspaPedido) return; raspaPedido = true;
    fetch(raspa.currentSrc || raspa.src).then(r => r.ok ? r.blob() : null).then(b => { if (b && raspa.paused) raspa.src = URL.createObjectURL(b); }).catch(() => {}); };
  const enPista = (pista, t) => { const p = pista.p; let i = 0; while (i < p.length - 2 && p[i + 1][0] < t) i++; const a = p[i], b = p[i + 1], f = clamp((t - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
  const repite = (el, cl) => { el.classList.remove(cl); void el.offsetWidth; el.classList.add(cl); };
  let escFin = 0, escCorre = false;
  function escaner() {
    const t = T0V + clamp(raspa.currentTime || 0, 0, TV);  // segundo del vídeo original
    const codigo = t >= LEE.codigo, fecha = t >= LEE.fecha;
    if (codigo && tPrevio < LEE.codigo) { repite(velo, 'golpe'); repite(luz, 'golpe'); repite(caza, 'golpe'); repite(p1, 'pop'); repite(p2, 'pop'); }
    if (fecha && tPrevio < LEE.fecha) { repite(velo, 'golpe'); repite(luz, 'golpe'); repite(caza, 'golpe'); repite(p2, 'pop'); }
    tPrevio = t;
    p1.classList.toggle('activo', !codigo); p1.classList.toggle('hecho', codigo);
    p2.classList.toggle('activo', codigo && !fecha); p2.classList.toggle('hecho', fecha);
    velo.classList.toggle('leido', codigo);
    esc.classList.toggle('fecha-paso', codigo);
    carro.classList.toggle('ve', codigo);
    const pista = fecha ? (t < PISTA.fecha.hasta ? PISTA.fecha : null) : codigo && t < PISTA.codigo.hasta ? PISTA.codigo : null;
    caza.classList.toggle('ve', !!pista);
    if (pista) {
      const [cx, cy] = enPista(pista, t);
      pon(caza, 'left', (cx * 100).toFixed(2) + '%'); pon(caza, 'top', (cy * 100).toFixed(2) + '%');
      pon(caza, 'width', (pista.w * 100) + '%'); pon(caza, 'height', (pista.h * 100) + '%');
    }
    // al acabar el vídeo, un respiro y entra el carrito
    if (!escFin && (raspa.ended || t >= T0V + TV - 0.06)) escFin = performance.now();
    const panel = escFin ? suave(clamp(((performance.now() - escFin) / 1000 - 0.3) / 0.5)) : 0;
    pon(carrito, 'transform', `translate3d(${(105 * (1 - panel)).toFixed(2)}%, 0, 0)`);
    return panel < 1;
  }
  function pasoEscaner() { if (escCorre && escaner()) requestAnimationFrame(pasoEscaner); else escCorre = false; }
  function arrancaEscaner() {
    tPrevio = 0; escFin = 0;
    if (quieto) {                                        // sin animaciones: el final, quieto, con el carrito
      if (raspa.duration) raspa.currentTime = raspa.duration - 0.05;
      escFin = performance.now() - 5000; escaner(); return;
    }
    try { raspa.currentTime = 0; } catch (e) {}
    raspa.play().catch(() => {});
    escaner();
    if (!escCorre) { escCorre = true; requestAnimationFrame(pasoEscaner); }
  }
  function paraEscaner() { raspa.pause(); escCorre = false; }

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const suave = t => t * t * (3 - 2 * t);

  // ---- el canto del móvil: capas finas apiladas hacia atrás (4 % del alto: un canto fino, que no pese).
  // El tono de cada capa dibuja el aluminio redondeado: oscuro en los bordes, una luz en el centro del grosor.
  const CAPAS = 16;
  for (let i = 0; i < CAPAS; i++) {
    const c = document.createElement('i'), f = i / (CAPAS - 1);
    const luz = Math.sin(f * Math.PI);
    const g = Math.round(52 + 72 * Math.pow(luz, 1.4));   // grafito claro: se lee el volumen
    c.style.setProperty('--c', `rgb(${g},${g},${g + 3})`);
    c.style.setProperty('--z', `calc(var(--mh) * ${(-0.04 * f).toFixed(4)})`);
    if (i > 2 && i < CAPAS - 3) c.className = 'boton';
    canto.appendChild(c);
  }

  // ---- el patrón del QR (las mismas piezas y reglas que patron_qr.py)
  const semilla = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const orientar = (cs, g) => { for (let k = 0; k < g % 4; k++) cs = cs.map(([x, y]) => [-y, x]); const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(([x, y]) => [x - mx, y - my]); };
  const trazo = (n, v) => Array.from({ length: n }, (_, i) => v ? [0, i] : [i, 0]);
  const ele = (a, b, g) => orientar([...Array.from({ length: a }, (_, i) => [i, 0]), ...Array.from({ length: b - 1 }, (_, j) => [0, j + 1])], g);
  const escalon = (a, b, c, g) => { const cs = []; for (let i = 0; i < a; i++) cs.push([i, 0]); for (let j = 1; j < b; j++) cs.push([a - 1, j]); for (let i = 1; i < c; i++) cs.push([a - 1 + i, b - 1]); return orientar(cs, g); };
  const ojo = () => { const cs = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) if (!(x === 1 && y === 1)) cs.push([x, y]); return cs; };
  // piezas grandes primero (trazos largos, eles y escalones que se salen de la pantalla): con el módulo grande, si se
  // rellena con lo que quepa, solo caben trazos cortos y el patrón deja de parecerse al del cartel
  function piezaGrande(r, ent) {
    const v = r();
    if (v < 0.3) return trazo(ent(6, 12), r() < 0.35);
    if (v < 0.68) return ele(ent(4, 8), ent(3, 6), ent(0, 3));
    return escalon(ent(3, 6), ent(3, 5), ent(4, 7), ent(0, 3));
  }
  function pieza(r, ent) {
    const v = r();
    if (v < 0.40) return trazo(ent(3, 9), r() < 0.5);
    if (v < 0.70) return ele(ent(3, 7), ent(3, 6), ent(0, 3));
    if (v < 0.90) return escalon(ent(3, 6), ent(3, 5), ent(3, 6), ent(0, 3));
    if (v < 0.95) return ojo();
    const n = ent(4, 6); return ele(n, n, ent(0, 3));
  }

  const T0 = performance.now();
  let W = 0, H = 0, M = 32, origen = [0, 0], zMax = 40;
  // A los lados del móvil, el titular (izquierda) y la insignia con el QR (derecha) ocupan solo el hueco que
  // de verdad queda, medido: el contenedor va centrado y el móvil cambia de tamaño con la pantalla.
  const texto = portada.querySelector('.esc-texto'), acciones = portada.querySelector('.hero-acciones');
  function encajar() {
    texto.style.maxWidth = acciones.style.maxWidth = '';
    if (getComputedStyle(portada).flexDirection === 'column' || innerWidth <= 1100) return;
    const prev = portada.style.transform; portada.style.transform = 'none';
    const mr = movil.getBoundingClientRect(), pr = portada.getBoundingClientRect(), aire = 56;
    const izq = mr.left - mr.width * 0.06 - pr.left - aire, der = pr.right - (mr.right + mr.width * 0.06) - aire;
    texto.style.maxWidth = Math.max(260, Math.min(540, izq)) + 'px';
    if (der < acciones.offsetWidth) acciones.style.maxWidth = Math.max(220, der) + 'px';
    portada.style.transform = prev;
  }

  // En el móvil (pantalla estrecha) la portada lleva el titular debajo del móvil; cuando se va, el móvil baja al
  // centro del hueco que queda (entre arriba, donde la cabecera ya se ha escondido, y los textos de cada capítulo)
  // y crece un poco. Se mide sin transformación y se aplica con transform: nada de recalcular el diseño al bajar.
  const estrecho = matchMedia('(max-width: 760px)');
  let llegada = { dy: 0, s: 1 };
  function medirLlegada() {
    llegada = { dy: 0, s: 1 };
    if (!estrecho.matches) return;
    const mr = movil.getBoundingClientRect(), r0 = escena.getBoundingClientRect();
    const prevP = pies.map(e => e.style.transform); pies.forEach(e => { e.style.transform = 'none'; });
    const techo = pies.map(e => e.getBoundingClientRect().top).filter(t => t > 0);
    pies.forEach((e, k) => { e.style.transform = prevP[k]; });
    const arriba = r0.top + 24, abajo = (techo.length ? Math.min(...techo) : r0.bottom) - 32;
    const s = clamp((abajo - arriba) / mr.height, 1, 1.18);
    // apoyado sobre los textos: baja todo lo que puede y lo que crece, crece hacia arriba
    llegada = { dy: abajo - mr.height * s / 2 - (mr.top + mr.height / 2), s };
  }

  function dibujarPatron() {
    const prevM = movil.style.transform; movil.style.transform = 'none';
    medirLlegada();
    encajar();
    const r0 = escena.getBoundingClientRect();
    W = r0.width; H = r0.height;
    M = Math.round(clamp(Math.min(W, H) / 5.2, 90, 200));   // módulo grande: el patrón acompaña, no compite
    const cols = Math.ceil(W / M) + 1, filas = Math.ceil(H / M) + 1;
    // lo que hay que leer y pulsar queda libre, con un módulo de margen
    const prev = portada.style.transform; portada.style.transform = 'none';
    const libres = [...portada.querySelectorAll('.esc-texto, .insignia, .qr'), cabecera].map(e => e.getBoundingClientRect())
      .filter(b => b.width).map(b => [Math.floor((b.left - r0.left - 16) / M), Math.floor((b.top - r0.top - 16) / M), Math.floor((b.right - r0.left + 16) / M), Math.floor((b.bottom - r0.top + 16) / M)]);
    portada.style.transform = prev;
    // fuera de la pantalla todo vale (las piezas largas se salen por los bordes)
    const prohibido = (x, y) => x >= 0 && y >= 0 && x * M < W && y * M < H && libres.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
    // la pieza de detrás del móvil: un trazo horizontal. Es la que la cámara agranda hasta llenar la pantalla.
    const mr = movil.getBoundingClientRect();
    // dos módulos centrados en el móvil: queda escondida detrás hasta que la cámara se acerca
    const cx = Math.round((mr.left + mr.width / 2 - r0.left) / M), cy = Math.floor((mr.top + mr.height * 0.42 - r0.top) / M);
    origen = [cx * M, (cy + 0.5) * M];
    zMax = 1.5 * Math.hypot(W, H) / M;
    const r = semilla(7), ent = (a, b) => a + Math.floor(r() * (b - a + 1));
    const ocupado = new Set(), reservado = new Set(), piezas = [];
    // la densidad se cuenta sobre lo que se VE y se puede pintar (fuera de pantalla y bajo los textos no cuenta)
    let dentro = 0, libresN = 0;
    const tras = [Math.floor((mr.left - r0.left) / M), Math.floor((mr.top - r0.top) / M), Math.floor((mr.right - r0.left) / M), Math.floor((mr.bottom - r0.top) / M)];
    const enPantalla = (x, y) => x >= 0 && y >= 0 && x * M < W - M * 0.3 && y * M < H - M * 0.3;   // al menos un buen trozo a la vista
    // lo que queda detrás del móvil no cuenta para la densidad: no se ve
    const seVe = (x, y) => enPantalla(x, y) && !(x > tras[0] && x < tras[2] && y >= tras[1] && y <= tras[3]);
    for (let x = 0; x < cols; x++) for (let y = 0; y < filas; y++) if (seVe(x, y) && !prohibido(x, y)) libresN++;
    const poner = cs => { piezas.push(cs); cs.forEach(([x, y]) => { ocupado.add(x + ',' + y); if (seVe(x, y)) dentro++; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) reservado.add((x + dx) + ',' + (y + dy)); }); };
    poner(trazo(2, false).map(([x, y]) => [cx - 1 + x, cy + y]));
    const meta = 0.42 * libresN;
    for (let k = 0; k < 60000 && dentro < meta; k++) {
      const grande = k < 4000 && dentro < meta * 0.7;
      const p = grande ? piezaGrande(r, ent) : pieza(r, ent), ox = ent(-7, cols), oy = ent(-6, filas);
      const cs = p.map(([x, y]) => [ox + x, oy + y]);
      if (cs.some(([x, y]) => reservado.has(x + ',' + y) || prohibido(x, y))) continue;
      if (cs.filter(([x, y]) => enPantalla(x, y)).length < Math.max(2, cs.length * 0.5)) continue;   // que no se vaya casi entera fuera
      poner(cs);
    }
    // un cuadrado por módulo, y la primera vez cargan módulo a módulo, cada pieza dibujándose desde su principio
    // y las piezas desde el móvil hacia fuera (la carga de antes, con el módulo grande)
    const anima = !quieto && performance.now() - T0 < 2500;
    let svg = '';
    piezas.forEach((cs, n) => {
      const d = Math.hypot(cs[0][0] - cx, cs[0][1] - cy) / Math.hypot(cols, filas);
      cs.forEach(([x, y], i) => {
        if (x < -1 || y < -1 || x * M > W || y * M > H) return;
        const espera = n === 0 ? 0 : 0.2 + d * 0.9 + i * 0.045;
        const estilo = (n === 0 ? ' class="eje"' : '') + (anima ? ` style="animation-delay:${espera.toFixed(3)}s"` : ' style="animation:none"');
        svg += `<rect x="${x * M - 0.5}" y="${y * M - 0.5}" width="${M + 1}" height="${M + 1}"${estilo}/>`;
      });
    });
    patron.innerHTML = svg;
    cache.delete(patron);
      movil.style.transform = prevM;
  }

  // Lo que se escribe en el DOM solo se escribe si cambia (sin trabajo de estilo en fotogramas quietos)
  const cache = new WeakMap();
  const pon = (el, prop, val) => {
    let c = cache.get(el); if (!c) cache.set(el, c = {});
    if (c[prop] === val) return; c[prop] = val;
    if (prop === 'vb') el.setAttribute('viewBox', val);
    else if (prop === 'className') el.className = val;
    else if (prop.startsWith('--')) el.style.setProperty(prop, val);
    else el.style[prop] = val;
  };

  let alto = innerHeight, objetivo = 0, actual = 0, ratonX = 0, ratonY = 0, rx = 0, ry = 0;
  let ultimo = 0, corriendo = false, visible = true, activo = -1;

  function pinta() {
    const x = actual;
    // ---- apertura: la cámara entra en el patrón por la pieza de detrás del móvil
    const u = clamp(x / O);
    const z = Math.pow(zMax, Math.pow(clamp(u / 0.9), 2.4));
    const [ox, oy] = origen;
    pon(patron, 'vb', `${(ox - ox / z).toFixed(2)} ${(oy - oy / z).toFixed(2)} ${(W / z).toFixed(2)} ${(H / z).toFixed(2)}`);
    // en cuanto el módulo agrandado tapa la pantalla entera, el fondo pasa a verde liso de golpe (no se nota:
    // ya era todo verde) y el patrón se deja de pintar. Sin fundidos: un verde a media opacidad sería lavado.
    const media = z * M / 2, tapa = media >= Math.max(ox, W - ox) && media >= Math.max(oy, H - oy);
    pon(fondos[0], 'opacity', tapa ? '1' : '0');
    pon(patron, 'visibility', tapa ? 'hidden' : 'visible');
    // la pieza de detrás del móvil es gris como las demás y se vuelve verde según la cámara se acerca
    const verde = suave(clamp((u - 0.04) / 0.5));
    pon(patron, '--eje', `rgb(${Math.round(lerp(239, 0, verde))},${Math.round(lerp(239, 181, verde))},${Math.round(lerp(240, 107, verde))})`);

    const fuera = clamp(u / 0.32);
    pon(portada, 'opacity', (1 - fuera).toFixed(3));
    pon(portada, 'transform', `translate3d(0, ${(-fuera * 48).toFixed(1)}px, 0)`);
    pon(portada, 'visibility', fuera >= 1 ? 'hidden' : 'visible');

    // ---- el móvil: girado lo justo para que se vea el canto, y de frente al bajar. El ratón lo mueve un poco.
    const g = 1 - suave(clamp(u / 0.8));                 // 1 = portada, 0 = de frente
    const rotY = -11 * g + rx * 5, rotX = 3.5 * g - ry * 3, rotZ = 1.2 * g;
    pon(giro, 'transform', `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`);
    const lleg = suave(clamp(u / 0.5));
    // ---- la salida: después del último capítulo el móvil se va hacia arriba y los textos se apagan antes,
    // así no se quedan colgados mientras la página sigue (el fondo del último capítulo ya es el blanco de abajo)
    const salida = suave(clamp((x - (O + N * D) + 0.02) / 0.6)), quedan = 1 - clamp(salida * 2.5);
    const subeY = llegada.dy * lleg - salida * alto * 1.1;
    pon(movil, 'transform', subeY || llegada.s !== 1
      ? `translate3d(0, ${subeY.toFixed(1)}px, 0) scale(${lerp(1, llegada.s, lleg).toFixed(4)})` : 'none');
    pon(capaNombres, 'opacity', quedan.toFixed(3));
    pon(piesCaja, 'opacity', quedan.toFixed(3));
    // la franja de luz cruza la pantalla SOLO mientras el móvil pasa de girado a de frente, y discreta
    const barrido = clamp(u / 0.8), fuerza = Math.sin(Math.PI * barrido) * 0.7;
    pon(brillo, '--bx', `${(150 - 260 * barrido + rx * 12).toFixed(1)}%`);
    pon(brillo, '--bo', fuerza.toFixed(3));
    pon(sombra, '--sx', `${(-rotY * 1.6).toFixed(1)}px`);
    pon(sombra, '--ss', (1 - Math.abs(rotY) / 90).toFixed(3));

    // ---- capítulos
    let cap = -1;
    for (let k = 0; k < N; k++) {
      const s = O + k * D, v = x - s, ultimoCap = k === N - 1;
      const entra = clamp((v + 0.05) / 0.2), sale = ultimoCap ? 1 : clamp((D - v - 0.05) / 0.2);
      pon(nombres[k], 'opacity', (entra * sale).toFixed(3));
      const recorrido = clamp((v + 0.3) / (D + 0.6));
      pon(nombres[k], 'transform', `translate(calc(-50% + ${lerp(40, -40, recorrido).toFixed(2)}vw), calc(-50% + ${(llegada.dy * lleg).toFixed(1)}px))`);   // detrás del móvil, también cuando baja
      if (k > 0) pon(fondos[k], 'opacity', clamp((v + 0.15) / 0.3).toFixed(3));
      const pe = clamp((v + 0.02) / 0.18), ps = ultimoCap ? 1 : clamp((D - v - 0.04) / 0.18);
      pon(pies[k], 'opacity', (pe * ps).toFixed(3));
      pon(pies[k], 'transform', `translate3d(0, ${((1 - pe) * 14).toFixed(1)}px, 0)`);
      if (v >= -0.1) cap = k;
    }
    let arriba = 0;                                      // la pantalla que ocupa la barra de estado
    for (let j = 1; j < pantallas.length; j++) {
      const b = O + (j - 1) * D;
      const y = 102 * (1 - suave(clamp((x - b + 0.32) / 0.45)));
      pon(pantallas[j], 'transform', `translate3d(0, ${y.toFixed(2)}%, 0)`);
      if (y < 3) arriba = j;
    }
    pon(estado, 'className', arriba === ESCANER ? 'esc-estado oscura' : 'esc-estado');
    const conPie = clamp((x - O + 0.1) / 0.2);
    pon(piesCaja, 'color', TINTAS[Math.max(0, cap)]);
    // "Ver el proyecto" mientras hay capítulos; en el último, después de ver los cuatro pasos, "Descargar gratis"
    const alFinal = clamp((x - (O + (N - 1) * D) + 0.05) / 0.2);
    [conPie * (1 - alFinal) * quedan, conPie * alFinal * quedan].forEach((o, j) => {
      const b = botones[j];
      pon(b, '--fondo', FONDOS[Math.max(0, cap)]);
      pon(b, 'opacity', o.toFixed(3));
      b.classList.toggle('activo', o > 0.5);
      b.tabIndex = o > 0.5 ? 0 : -1;
    });
    pon(barra, 'opacity', (conPie * quedan).toFixed(3));
    pon(barraI, 'transform', `scaleX(${clamp((x - O) / (N * D)).toFixed(4)})`);

    // ---- solo se reproduce el vídeo que se ve
    // arranca en cuanto la pantalla empieza a subir, no a mitad: cuando termina de entrar ya está pasando algo
    let ve = 0;
    for (let j = 1; j < pantallas.length; j++) if (x - (O + (j - 1) * D) + 0.32 > 0.02) ve = j;
    if (ve !== activo) {
      activo = ve;
      if (ve >= 1) pideRaspa();
      const sig = videos[ve + 1]; if (sig && ve + 1 !== ESCANER && sig.preload !== 'auto') { sig.preload = 'auto'; sig.load(); }
      videos.forEach((vd, j) => { if (j === ESCANER) return; if (j === ve && visible) arranca(j); else vd.pause(); });
      if (ve === ESCANER && visible) arrancaEscaner(); else paraEscaner();
    }
  }

  function leer() {
    alto = escena.clientHeight || innerHeight;
    objetivo = clamp((scrollY - sec.offsetTop) / alto, 0, (sec.offsetHeight - alto) / alto + 1);   // +1: la salida sigue mientras la escena se va
  }
  function bucle(t) {
    const dt = Math.min(0.05, ultimo ? (t - ultimo) / 1000 : 0.016); ultimo = t;
    const f = quieto ? 1 : 1 - Math.exp(-dt / 0.09);
    actual += (objetivo - actual) * f;
    rx += (ratonX - rx) * f * 0.6; ry += (ratonY - ry) * f * 0.6;
    if (Math.abs(objetivo - actual) < 0.0004) actual = objetivo;
    pinta();
    if (actual !== objetivo || Math.abs(ratonX - rx) > 0.002 || Math.abs(ratonY - ry) > 0.002) requestAnimationFrame(bucle);
    else { corriendo = false; ultimo = 0; }
  }
  const despierta = () => { if (!corriendo && visible) { corriendo = true; requestAnimationFrame(bucle); } };

  // la cabecera se aparta en cuanto se entra en el escaparate y vuelve cuando la escena se suelta
  function cabeceraSegun() {
    const y = scrollY - sec.offsetTop;
    if (cabecera) cabecera.classList.toggle('fuera', y > alto * 0.04 && y < sec.offsetHeight - alto * 1.02);
  }
  addEventListener('scroll', () => { leer(); cabeceraSegun(); despierta(); }, { passive: true });
  let espera = 0, anchoPrevio = innerWidth;
  addEventListener('resize', () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      // en el móvil la barra del navegador cambia el alto al hacer scroll: solo se rehace si cambia de verdad
      if (innerWidth !== anchoPrevio || Math.abs(escena.clientHeight - H) > 120) { anchoPrevio = innerWidth; dibujarPatron(); }
      leer(); pinta();
    }, 150);
  });
  if (!quieto && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', e => {
      ratonX = e.clientX / innerWidth * 2 - 1; ratonY = e.clientY / innerHeight * 2 - 1; despierta();
    }, { passive: true });
  }
  new IntersectionObserver(es => es.forEach(e => {
    visible = e.isIntersecting;
    if (!visible) { videos.forEach(v => v.pause()); paraEscaner(); }
    else { activo = -1; leer(); despierta(); }
  })).observe(sec);

  // ---- en el móvil, cada capítulo es una parada: con el dedo, un tirón largo atravesaba las cinco pantallas de
  // golpe y no se veía nada. Mientras el escaparate está en pantalla, el scroll encaja (scroll-snap) en la portada,
  // en cada capítulo ya entrado y en la sección siguiente, y scroll-snap-stop hace que un tirón avance UNA parada.
  // Fuera del escaparate el scroll es libre. En el ordenador (rueda, ratón) no hace falta y no se toca.
  const tactil = matchMedia('(hover: none) and (pointer: coarse)');
  const PARADAS = [0, ...Array.from({ length: N }, (_, k) => O + k * D + 0.16)];
  const anclas = [];
  function ponAnclas() {
    anclas.forEach(a => a.remove()); anclas.length = 0;
    if (!tactil.matches || quieto) return;
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const h = escena.clientHeight || innerHeight;
    PARADAS.map(p => p * h).forEach(y => {
      const a = document.createElement('i');
      a.className = 'esc-parada'; a.style.top = (y + pad) + 'px';
      sec.appendChild(a); anclas.push(a);
    });
  }
  // encaja solo hasta el último capítulo: ahí se suelta y se sale del escaparate con el scroll de siempre
  // (con una parada al final, un tirón no llega a ella y te devolvería al capítulo)
  // y nunca durante un salto (menú, "Ver el proyecto", volver arriba): las paradas lo atraparían a medio camino
  let saltaHasta = 0;
  const encaja = () => document.documentElement.classList.toggle('encaja',
    anclas.length > 0 && objetivo < PARADAS[N] - 0.08 && performance.now() > saltaHasta);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.pathname !== location.pathname) return;
    saltaHasta = performance.now() + 1800;
    document.documentElement.classList.remove('encaja');
    clearTimeout(encaja.t); encaja.t = setTimeout(encaja, 1850);
  }, true);
  addEventListener('scroll', encaja, { passive: true });
  ponAnclas();
  addEventListener('resize', () => { clearTimeout(ponAnclas.t); ponAnclas.t = setTimeout(() => { ponAnclas(); encaja(); }, 200); });
  encaja();

  // ---- carga ligera: arriba solo se pide la portada y el primer capítulo; cada vídeo se pide cuando se está
  // viendo el anterior (el póster cubre mientras tanto)

  dibujarPatron(); leer(); actual = objetivo; escaner(); pinta(); cabeceraSegun();
  if (document.fonts) document.fonts.ready.then(() => { dibujarPatron(); pinta(); });   // el titular ya mide lo que mide
  estrecho.addEventListener('change', () => { dibujarPatron(); pinta(); });   // al girar una tableta o estrechar la ventana
  sec.pintarYa = () => { leer(); actual = objetivo; pinta(); };   // pinta el fotograma del scroll actual sin esperar (para revisarlo)
})();
