// ===== Ean · escaparate.js — la portada que se recorre con el scroll (estudiada de arcord.studio)
//
// La escena se queda fija (sticky) mientras se baja unas cinco pantallas. Todo sale de UNA cifra, x: cuántas
// pantallas llevas bajadas dentro de la sección, suavizada para que el movimiento no vaya a saltos.
//   · Apertura (0 → O): la cámara se acerca al patrón del QR por la pieza que hay detrás del móvil hasta que
//     un módulo llena la pantalla (se estrecha el viewBox, así que el borde siempre sale nítido), el fondo pasa
//     a verde liso, el titular se va y el móvil, un poco girado, se pone de frente.
//   · Capítulos (O + k·D): el vídeo nuevo sube dentro del móvil, el fondo se funde con el color siguiente de la
//     app y el nombre gigante cruza por detrás, de derecha a izquierda; abajo, su pie y la barra de avance.
// El patrón es de PÍXELES (Lander, 27/12): grupos de cuadrados, rectángulos y eles que se tocan por un lado o por
// una esquina, asimétricos, como la máscara de los carteles. Nada de trazos largos ni de escaleras de cuadrados
// sueltos en diagonal ("4 ahí seguidas en diagonal es muy raro"). Con semilla fija: sale igual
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
  // Cada vídeo es UNA cosa de la app (15/12): Apunta es la lista tachándose, Guarda va del carrito a la nevera llena
  // y Cocina de la receta a "¡Que aproveche!". Desde el 16/12 NO se reproducen solos: los mueve el scroll, fotograma a
  // fotograma (la hermana de Lander creía que lo que movía al bajar era lo de dentro del móvil; ahora lo es). Por eso
  // van con un fotograma clave en cada fotograma (15 fps) y se cargan enteros en memoria antes de tocarlos.
  const pedidos = new Set();
  function pide(j) {
    const vd = videos[j];
    if (!vd || !j || pedidos.has(j)) return; pedidos.add(j);
    fetch(vd.currentSrc || vd.src).then(r => r.ok ? r.blob() : null).then(b => {
      if (!b) return;
      const t = vd.currentTime; vd.src = URL.createObjectURL(b);
      vd.addEventListener('loadeddata', () => { vd.currentTime = vd.quiere ?? t; }, { once: true });
    }).catch(() => {});
  }
  // un vídeo solo busca un fotograma cuando ha terminado de pintar el anterior: con el dedo deprisa no se atasca
  function busca(vd, t) {
    vd.quiere = t;
    if (vd.seeking || vd.readyState < 1) return;
    if (Math.abs(vd.currentTime - t) > 0.03) vd.currentTime = t;
  }
  videos.forEach((vd, j) => {
    if (!j) return;                                                // la portada se reproduce una vez, sola
    vd.loop = false; vd.autoplay = false; vd.removeAttribute('loop');
    vd.addEventListener('seeked', () => { if (vd.quiere != null && Math.abs(vd.currentTime - vd.quiere) > 0.03) vd.currentTime = vd.quiere; });
    vd.addEventListener('loadedmetadata', () => { if (vd.quiere != null) vd.currentTime = vd.quiere; });
  });
  const capaNombres = $('.esc-nombres');
  const portada = $('.esc-portada'), pies = $$('.esc-pie'), piesCaja = $('.esc-pies');
  const botones = [$('.esc-salta'), $('.esc-descarga')], barra = $('.esc-barra'), barraI = barra.firstElementChild;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const O = 1.1, D = 1.2, N = 4;                       // pantallas de scroll: apertura y cada capítulo
  const TINTAS = ['#0C2D27', '#FFFFFF', '#171718', '#171718'];   // color del pie y la barra en cada capítulo
  const FONDOS = ['#00B56B', '#0C2D27', '#F1F1F2', '#FFFFFF'];   // el fondo de cada capítulo (el botón lo toma al pasar)
  const cabecera = document.querySelector('.cabecera');
  const estado = $('.esc-estado');

  // ---- el escáner, como en el capítulo 1 del vídeo (cap1_escaner.jsx, escaneo_b + tracking.json): la app lee el
  // código a los 6,1 s y la fecha a los 10,2 s (segundos del vídeo original). El marco verde sigue lo leído un momento.
  // Desde el 16/12 avanza con el scroll como los demás, y al final del capítulo entra Mi carrito por la derecha.
  const ESCANER = 2, T0V = 2.0, TV = 10;               // la pantalla, y el trozo del vídeo original que lleva
  const LEE = { codigo: 6.1, fecha: 10.2 };
  const PISTA = {
    codigo: { w: .714, h: .19, hasta: 6.75, p: [[5.958,0.496,0.539],[6.000,0.485,0.542],[6.042,0.481,0.544],[6.083,0.477,0.544],[6.125,0.475,0.544],[6.167,0.472,0.542],[6.208,0.470,0.540],[6.250,0.470,0.539],[6.292,0.470,0.540],[6.333,0.472,0.539],[6.375,0.472,0.540],[6.417,0.472,0.540],[6.458,0.472,0.541],[6.500,0.468,0.544],[6.542,0.466,0.543],[6.583,0.466,0.540],[6.625,0.466,0.537],[6.667,0.462,0.533],[6.708,0.462,0.533],[6.750,0.460,0.532],[6.792,0.460,0.532],[6.833,0.458,0.531]] },
    fecha: { w: .57, h: .104, hasta: 10.95, p: [[10.083,0.652,0.438],[10.125,0.650,0.439],[10.167,0.648,0.435],[10.208,0.642,0.433],[10.250,0.634,0.432],[10.292,0.627,0.432],[10.333,0.619,0.437],[10.375,0.619,0.438],[10.417,0.617,0.437],[10.458,0.617,0.435],[10.500,0.627,0.435],[10.542,0.627,0.438],[10.583,0.625,0.441],[10.625,0.629,0.443],[10.667,0.636,0.443],[10.708,0.631,0.442],[10.750,0.627,0.442],[10.792,0.625,0.442],[10.833,0.617,0.439],[10.875,0.612,0.438],[10.917,0.612,0.438],[10.958,0.610,0.439],[11.000,0.610,0.437],[11.042,0.610,0.437]] },
  };
  const esc = $('.esc-esc'), raspa = $('.esc-raspa'), caza = $('.esc-caza'), velo = $('.esc-velo'), luz = $('.esc-luz');
  const p1 = $('.paso.p1'), p2 = $('.paso.p2'), carro = $('.esc-carro'), carrito = $('.esc-carrito');
  let tPrevio = 0;
  const enPista = (pista, t) => { const p = pista.p; let i = 0; while (i < p.length - 2 && p[i + 1][0] < t) i++; const a = p[i], b = p[i + 1], f = clamp((t - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
  const repite = (el, cl) => { el.classList.remove(cl); void el.offsetWidth; el.classList.add(cl); };
  // el fogonazo de leer solo salta bajando; subiendo el scroll el estado vuelve atrás sin fogonazo
  function escaner(tv, panel) {
    const t = T0V + clamp(tv, 0, TV);                    // segundo del vídeo original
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
    // al final del capítulo entra el carrito
    pon(carrito, 'transform', `translate3d(${(105 * (1 - suave(panel))).toFixed(2)}%, 0, 0)`);
  }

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

  // ---- el patrón de píxeles
  const semilla = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const azar = (x, y, s) => semilla((x * 73856093 ^ y * 19349663 ^ s * 83492791) | 0)();
  const BLOQUES = [[1, 1], [2, 1], [2, 1], [1, 2], [3, 1], [2, 2, 1], [2, 2, 1]];   // ancho, alto y, si lleva un 1, le falta una esquina (ele)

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
    M = Math.round(clamp(Math.min(W, H) / 7, 56, 164));   // el lado del píxel
    const cols = Math.ceil(W / M) + 1, filas = Math.ceil(H / M) + 1;
    // lo que hay que leer y pulsar queda libre, con un módulo de margen
    const prev = portada.style.transform; portada.style.transform = 'none';
    const libres = [...portada.querySelectorAll('.esc-texto, .insignia, .qr'), cabecera].map(e => e.getBoundingClientRect())
      .filter(b => b.width).map(b => [Math.floor((b.left - r0.left - 16) / M), Math.floor((b.top - r0.top - 16) / M), Math.floor((b.right - r0.left + 16) / M), Math.floor((b.bottom - r0.top + 16) / M)]);
    portada.style.transform = prev;
    // fuera de la pantalla todo vale (las piezas largas se salen por los bordes)
    const prohibido = (x, y) => x >= 0 && y >= 0 && x * M < W && y * M < H && libres.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
    // los píxeles de detrás del móvil: los que la cámara agranda hasta llenar la pantalla
    const mr = movil.getBoundingClientRect();
    // un bloque de dos, escondido detrás hasta que la cámara se acerca
    const cx = Math.round((mr.left + mr.width / 2 - r0.left) / M), cy = Math.floor((mr.top + mr.height * 0.42 - r0.top) / M);
    origen = [cx * M, (cy + 0.5) * M];
    zMax = 1.5 * Math.hypot(W, H) / M;
    const clave = (x, y) => x + ',' + y, eje = [[cx - 1, cy], [cx, cy]], ejes = new Set(eje.map(c => clave(...c)));
    const izqM = (mr.left - r0.left) / M, derM = (mr.right - r0.left) / M, arrM = (mr.top - r0.top) / M, abaM = (mr.bottom - r0.top) / M;
    const seVe = (x, y) => (x + 0.7) * M < W && x >= 0 && (y + 0.6) * M < H && y >= 0 && !(x + 0.6 > izqM && x + 0.4 < derM && y + 1 > arrM && y < abaM);
    const vale = (x, y) => x >= -1 && y >= -1 && x <= cols && y <= filas && !prohibido(x, y) && !eje.some(([a, b]) => Math.abs(a - x) <= 1 && Math.abs(b - y) <= 1);
    const lados = [[], []];                                          // lo que se ve a la izquierda y a la derecha del móvil
    for (let x = 0; x < cols; x++) for (let y = 0; y < filas; y++) if (seVe(x, y) && vale(x, y)) lados[x + 0.5 < (izqM + derM) / 2 ? 0 : 1].push([x, y]);
    // un reparto: grupos de 2 o 3 bloques encadenados, con aire entre un grupo y otro
    function reparto(s) {
      const r = semilla(s), ent = (a, b) => a + Math.floor(r() * (b - a + 1)), lleno = new Set();
      const bloque = () => {
        const [w, h, ele] = BLOQUES[ent(0, BLOQUES.length - 1)], fx = ent(0, 1), fy = ent(0, 1), cs = [];
        for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (!(ele && i === fx && j === fy)) cs.push([i, j]);
        return cs;
      };
      for (let g = 0; g < 26; g++) {
        const grupo = new Set(), toca = (x, y) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (lleno.has(clave(x + a, y + b))) return true; return false; };
        let px = ent(-1, cols), py = ent(-1, filas);
        for (let n = ent(2, 3); n > 0; n--) {
          const cs = bloque().map(([i, j]) => [px + i, py + j]);
          if (cs.every(([x, y]) => vale(x, y) && !toca(x, y) && !grupo.has(clave(x, y)))) cs.forEach(c => grupo.add(clave(...c)));
          else if (!grupo.size) break;
          const [bx, by] = cs[ent(0, cs.length - 1)]; px = bx + ent(-1, 1); py = by + ent(-1, 1);
        }
        if (grupo.size > 1) grupo.forEach(c => lleno.add(c));
      }
      return lleno;
    }
    // y se queda el mejor de muchos: bien repartido a los dos lados, sin escaleras de cuadrados sueltos ni bloques macizos
    function nota(lleno) {
      const hay = (x, y) => lleno.has(clave(x, y)); let mal = 0;
      lados.forEach(cs => {
        if (!cs.length) return;
        const pone = cs.filter(([x, y]) => hay(x, y)); let diag = 0, rect = 0;
        mal += Math.abs(pone.length / cs.length - 0.4) * 14;
        pone.forEach(([x, y]) => {
          if (hay(x + 1, y) || hay(x, y + 1)) rect++;
          if (hay(x + 1, y) && hay(x, y + 1) && hay(x + 1, y + 1)) mal += 1.6;   // un cuadrado grande pesa demasiado
          const solo = (a, b) => hay(a, b) && !hay(a - 1, b) && !hay(a + 1, b) && !hay(a, b - 1) && !hay(a, b + 1);
          for (const d of [-1, 1]) if (hay(x + d, y + 1) && !hay(x + d, y) && !hay(x, y + 1)) { diag++; if (solo(x, y) && solo(x + d, y + 1)) mal += 2.5; if (hay(x + 2 * d, y + 2) && !hay(x + 2 * d, y + 1) && !hay(x + d, y + 2)) mal += 3; }
          if (hay(x + 1, y) && hay(x + 2, y) && hay(x, y + 1) && hay(x + 1, y + 1) && hay(x + 2, y + 1)) mal += 2;
          if (hay(x, y + 1) && hay(x, y + 2) && hay(x + 1, y) && hay(x + 1, y + 1) && hay(x + 1, y + 2)) mal += 2;
          if ((hay(x + 1, y) && hay(x + 2, y) && hay(x + 3, y)) || (hay(x, y + 1) && hay(x, y + 2) && hay(x, y + 3))) mal += 3;
        });
        if (!diag) mal += 5; if (diag > 3) mal += diag - 3; if (rect < 2) mal += 2;
      });
      return mal;
    }
    // lo parecidos que son los dos lados (0 a 1) probando los 8 giros y espejos en todas las posiciones: si la derecha
    // es la izquierda volteada se nota enseguida (Lander, 27/12)
    function gemelos(lleno) {
      const [a, b] = lados.map(cs => cs.filter(([x, y]) => lleno.has(clave(x, y))));
      if (!a.length || !b.length) return 0;
      const en = new Set(a.map(c => clave(...c))); let tope = 0;
      for (let g = 0; g < 8; g++) {
        const v = b.map(([x, y]) => { if (g & 4) x = -x; for (let k = 0; k < (g & 3); k++) [x, y] = [-y, x]; return [x, y]; });
        for (const [ax, ay] of a) for (const [vx, vy] of v) {
          let n = 0; for (const [x, y] of v) if (en.has(clave(x - vx + ax, y - vy + ay))) n++;
          tope = Math.max(tope, 2 * n / (a.length + b.length));
        }
      }
      return tope;
    }
    // tampoco a la misma altura ni con los mismos cuadrados a un lado y al otro
    const parejos = lleno => {
      const [a, b] = lados.map(cs => cs.filter(([x, y]) => lleno.has(clave(x, y)))); if (!a.length || !b.length) return 0;
      const medio = cs => cs.reduce((n, p) => n + p[1], 0) / cs.length, alto = cs => Math.min(...cs.map(p => p[1]));
      return (Math.abs(medio(a) - medio(b)) < 0.8 ? 2 : 0) + (alto(a) === alto(b) ? 1.5 : 0) + (a.length === b.length ? 1.5 : 0);
    };
    let mejor = null, menos = Infinity;
    for (let s = 1; s <= 600; s++) { const l = reparto(s * 7919); let n = nota(l); if (n < menos) n += 24 * Math.max(0, gemelos(l) - 0.5) + parejos(l); if (n < menos) { menos = n; mejor = l; } }
    const celdas = [...eje, ...[...mejor].map(c => c.split(',').map(Number))];
    // la primera vez cargan cuadrado a cuadrado, desde el móvil hacia fuera y con un poco de desorden
    const anima = !quieto && performance.now() - T0 < 2500;
    let svg = '';
    celdas.forEach(([x, y]) => {
      if (x < -1 || y < -1 || x * M > W || y * M > H) return;
      const esEje = ejes.has(clave(x, y)), d = Math.hypot(x - cx, y - cy) / Math.hypot(cols, filas);
      const espera = esEje ? 0 : 0.2 + d * 1.3 + azar(x, y, 33) * 0.35;
      const estilo = (esEje ? ' class="eje"' : '') + (anima ? ` style="animation-delay:${espera.toFixed(3)}s"` : ' style="animation:none"');
      svg += `<rect x="${x * M - 0.5}" y="${y * M - 0.5}" width="${M + 1}" height="${M + 1}"${estilo}/>`;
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

    // ---- lo de dentro del móvil avanza con el scroll: cada vídeo va de su primer fotograma (cuando su pantalla
    // ha terminado de subir) al último (justo antes de que suba la siguiente). Solo se mueven los que se ven.
    let ve = 0;
    for (let j = 1; j < pantallas.length; j++) if (x - (O + (j - 1) * D) + 0.32 > 0.02) ve = j;
    if (ve !== activo) {
      activo = ve; pide(ve); pide(ve + 1);
      const v0 = videos[0];                              // la portada: Ean formándose, una vez cada vez que se vuelve
      if (ve === 0 && visible) { try { v0.currentTime = 0; } catch (e) {} v0.play().catch(() => {}); } else v0.pause();
    }
    for (let j = Math.max(1, ve - 1); j <= ve; j++) {
      const b = O + (j - 1) * D, p = clamp((x - b - 0.05) / (D - 0.42));
      const vd = videos[j], dur = vd.duration || 0;
      if (j === ESCANER) {
        const pv = clamp(p / 0.82);
        escaner(pv * TV, clamp((p - 0.86) / 0.14));
        if (dur) busca(vd, Math.min(dur - 0.04, pv * TV));
      } else if (dur) busca(vd, Math.min(dur - 0.04, p * dur));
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
    if (visible) { activo = -1; leer(); despierta(); }
  })).observe(sec);

  // ---- hasta el 16/12, en el móvil cada capítulo era una parada (scroll-snap). Se quitó: con lo de dentro del móvil
  // pegado al dedo, una parada saltaba de golpe el vídeo entero, que era justo lo que había que ver.

  // ---- carga ligera: arriba solo se pide la portada y el primer capítulo; cada vídeo se pide cuando se está
  // viendo el anterior (el póster cubre mientras tanto)

  dibujarPatron(); leer(); actual = objetivo; escaner(0, 0); pide(1); pinta(); cabeceraSegun();
  if (document.fonts) document.fonts.ready.then(() => { dibujarPatron(); pinta(); });   // el titular ya mide lo que mide
  estrecho.addEventListener('change', () => { dibujarPatron(); pinta(); });   // al girar una tableta o estrechar la ventana
  sec.pintarYa = () => { leer(); actual = objetivo; pinta(); };   // pinta el fotograma del scroll actual sin esperar (para revisarlo)
})();
