// Ean, la nevera de la app en la web (14/12, Lander: "que funcione exactamente igual que en la app, para que trasteen").
// Es el mismo dibujo (nevera_cuerpo.svg y sus dos puertas) con las medidas de ShelfCoordinates, recortado a dos baldas
// de nevera y una de congelador, igual que la app parte el cuerpo cuando crece (BODY_CUT_Y). Las reglas son las de la
// app (ShelfSlots, DragJiggle, ShelfSlotGrid, ShelfDrawerCard):
//   - una balda tiene seis casillas, tres por dos; soltar encima de otro los intercambia;
//   - al coger algo, todo lo demás tiembla y salen los huecos de las baldas abiertas;
//   - quedarse quieto encima de otro (600 ms) los mete en un CAJÓN, que ocupa la fila entera; un cajón de uno
//     se deshace y una balda siempre guarda una casilla libre;
//   - una puerta cerrada se abre sola si te quedas medio segundo encima con algo en la mano;
//   - lo que entra en el congelador aguanta meses y lo que sale, dos días; la lechuga y los huevos no se congelan.
// Con el dedo, mantener pulsado, como en la app. Debajo, los dos escenarios (escaneo y casa compartida).
(() => {
  const EN = document.documentElement.lang === 'en';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = (es, en) => EN ? en : es;

  // ---------- el aviso negro de abajo (EanSnackbar)
  let aviso = null, avisoT = 0;
  function avisar(texto, deshacer) {
    if (!aviso) {
      aviso = document.createElement('div');
      aviso.className = 'nv-aviso'; aviso.setAttribute('role', 'status');
      aviso.innerHTML = '<span></span><button type="button"></button>';
      document.body.appendChild(aviso);
    }
    aviso.firstChild.textContent = texto;
    const b = aviso.lastChild;
    b.textContent = N('Deshacer', 'Undo');
    b.hidden = !deshacer;
    b.onclick = () => { aviso.classList.remove('visible'); deshacer && deshacer(); };
    aviso.classList.add('visible');
    clearTimeout(avisoT); avisoT = setTimeout(() => aviso.classList.remove('visible'), deshacer ? 5000 : 3200);
  }

  const raiz = document.querySelector('[data-nevera]');
  if (raiz) nevera(raiz);
  document.querySelectorAll('[data-demo]').forEach(demo);

  function nevera(raiz) {
    const mueble = raiz.querySelector('.nv-mueble');
    const IMG = raiz.querySelector('.nv-puerta-img').getAttribute('src').replace(/nevera\/[^/]+$/, '');
    const reiniciar = document.querySelector('.nv-reiniciar');
    const LAPIZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>';

    // el cuerpo en tres trozos: arriba hasta la segunda balda, el congelador con su primera balda y el pie
    [[0, 1252.31, 0], [1252.31, 1079.38, 5183.68], [2331.69, 287.16, 6754.29]].reverse().forEach(([t, h, s]) => {
      const d = document.createElement('div');
      d.className = 'nv-trozo'; d.style.cssText = `--t:${t};--h:${h};--s:${s}`;
      d.innerHTML = `<img src="${IMG}nevera/cuerpo.svg" alt="" draggable="false">`;
      mueble.prepend(d);
    });

    const BALDAS = [
      { y: 269.85, zona: 'grande', nombre: N('Frutas y verduras', 'Fruit and veg') },
      { y: 761.08, zona: 'grande', nombre: N('Lácteos', 'Dairy') },
      { y: 1840.45, zona: 'congelador', nombre: N('Helados', 'Ice cream') },
      // la balda de arriba del congelador (la del hielo): va la última para no mover los índices de los alimentos
      { y: 1349.22, zona: 'congelador', nombre: N('Congelados', 'Frozen') },
    ];
    const huecos = [];
    const primeraPuerta = mueble.querySelector('.nv-puerta');
    const capasBalda = BALDAS.map((b, i) => {
      const el = document.createElement('div');
      el.className = 'nv-balda'; el.style.setProperty('--y', b.y);
      huecos[i] = [];
      for (let k = 0; k < 6; k++) {
        const h = document.createElement('div');
        h.className = 'nv-hueco'; h.style.cssText = `--c:${k % 3};--f:${Math.floor(k / 3)}`;
        h.dataset.balda = i; h.dataset.hueco = k;
        el.appendChild(h); huecos[i][k] = h;
      }
      // el nombre en el canto, como en la app: en minúscula, centrado y con su lápiz; tocarlo lo cambia
      const n = document.createElement('button');
      n.type = 'button'; n.className = 'nv-nombre'; n.style.setProperty('--y', b.y);
      n.innerHTML = `<span></span>${LAPIZ}`; n.firstChild.textContent = b.nombre;
      n.setAttribute('aria-label', N(`Cambiar el nombre de la balda ${b.nombre}`, `Rename the ${b.nombre} shelf`));
      n.addEventListener('click', () => renombra(n, b));
      mueble.insertBefore(el, primeraPuerta); mueble.insertBefore(n, primeraPuerta);
      b.etiqueta = n; b.capa = el;
      return el;
    });
    function renombra(n, b) {
      const input = document.createElement('input');
      input.className = 'nv-nombre-campo'; input.value = b.nombre; input.maxLength = 24; input.style.setProperty('--y', b.y);
      input.setAttribute('aria-label', N('Nombre de la balda', 'Shelf name'));
      n.replaceWith(input); input.focus(); input.select();
      let hecho = false;
      const fin = guarda => {
        if (hecho) return; hecho = true;
        const v = input.value.trim();
        if (guarda && v) { b.nombre = v; n.firstChild.textContent = v; }
        input.replaceWith(n); n.focus();
      };
      input.addEventListener('keydown', e => { if (e.key === 'Enter') fin(true); if (e.key === 'Escape') fin(false); });
      input.addEventListener('blur', () => fin(true));
    }
    const mano = document.createElement('div'); mano.className = 'nv-mano'; raiz.appendChild(mano);
    const ficha = document.createElement('div'); ficha.className = 'nv-ficha'; ficha.hidden = true; raiz.appendChild(ficha);

    // los alimentos: días hasta que caducan (fresco), meses que aguantan congelados y su tipo (para nombrar cajones)
    const G = { fruta: N('Frutas y verduras', 'Fruit and veg'), lacteo: N('Lácteos', 'Dairy'), huevo: N('Huevos', 'Eggs'), helado: N('Helados', 'Ice cream'), verdura: N('Verduras congeladas', 'Frozen veg'), plato: N('Platos preparados', 'Ready meals') };
    const INICIAL = [
      { id: 'tomate', nombre: N('Tomates', 'Tomatoes'), g: 'fruta', dias: 5, meses: 2, ok: true, b: 0, h: 0, leida: true },
      { id: 'lechuga', nombre: N('Lechuga', 'Lettuce'), g: 'fruta', dias: 2, meses: 0, ok: false, b: 0, h: 1 },
      { id: 'manzana', nombre: N('Manzanas', 'Apples'), g: 'fruta', dias: 9, meses: 6, ok: true, b: 0, h: 2 },
      { id: 'leche', nombre: N('Leche', 'Milk'), g: 'lacteo', dias: 8, meses: 3, ok: true, b: 1, h: 0, leida: true },
      { id: 'yogur', nombre: N('Yogur griego', 'Greek yoghurt'), g: 'lacteo', dias: 1, meses: 2, ok: true, b: 1, h: 1, leida: true },
      { id: 'queso', nombre: N('Queso', 'Cheese'), g: 'lacteo', dias: 12, meses: 4, ok: true, b: 1, h: 2, leida: true },
      { id: 'huevos', nombre: N('Huevos', 'Eggs'), g: 'huevo', dias: 15, meses: 0, ok: false, b: 1, h: 4 },
      { id: 'helado', nombre: N('Helado', 'Ice cream'), g: 'helado', dias: 1, meses: 6, ok: true, b: 2, h: 0, frio: true },
      { id: 'guisantes', nombre: N('Guisantes', 'Peas'), g: 'verdura', dias: 2, meses: 8, ok: true, b: 2, h: 1, frio: true },
      { id: 'pizza', nombre: N('Pizza', 'Pizza'), g: 'plato', dias: 2, meses: 3, ok: true, b: 2, h: 2, frio: true },
    ];
    let estado = INICIAL.map(p => ({ ...p }));
    const copia = () => estado.map(q => ({ ...q }));
    const tarjetas = new Map(), cajonesEl = new Map();
    const COPO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 3 3-3M9 20l3-3 3 3"/></svg>';
    const fase = id => ([...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7) / 997).toFixed(3);

    const nivel = p => p.frio ? 0 : p.dias <= 2 ? 2 : p.dias <= 7 ? 1 : 0;
    const color = p => ['verde', 'ambar', 'rojo'][nivel(p)];
    const chip = p => p.frio ? `${COPO}${p.meses}m` : p.dias === 0 ? N('Hoy', 'Today') : `${p.dias}d`;
    const cuando = p => p.frio ? N(`Congelado: aguanta ${p.meses} meses`, `Frozen: keeps for ${p.meses} months`)
      : p.dias === 0 ? N('Caduca hoy', 'Expires today') : p.dias === 1 ? N('Caduca mañana', 'Expires tomorrow')
      : N(`Caduca en ${p.dias} días`, `Expires in ${p.dias} days`);
    const zonaDe = b => BALDAS[b].zona;

    // --- las casillas de cada balda, como ShelfSlots.layout: los cajones ocupan su fila entera
    const cajonesDe = b => {
      const m = new Map();
      estado.forEach(p => { if (p.b === b && p.cajon) { if (!m.has(p.cajon)) m.set(p.cajon, []); m.get(p.cajon).push(p); } });
      return m;
    };
    const filaCajon = b => { for (const [, items] of cajonesDe(b)) return Math.floor(items[0].h / 3); return -1; };
    const ocupante = (b, h) => {
      const f = filaCajon(b);
      if (f >= 0 && Math.floor(h / 3) === f) { const [nombre, items] = [...cajonesDe(b)][0]; return { cajon: nombre, items }; }
      const p = estado.find(q => q.b === b && q.h === h && !q.cajon);
      return p ? { p } : null;
    };
    const libres = (b, sin = []) => {
      const f = filaCajon(b), r = [];
      for (let k = 0; k < 6; k++) {
        if (f >= 0 && Math.floor(k / 3) === f) continue;
        if (!estado.some(q => q.b === b && q.h === k && !q.cajon && !sin.includes(q))) r.push(k);
      }
      return r;
    };
    // un cajón con uno solo no es un cajón: lo que queda vuelve suelto a la primera casilla de su fila
    function limpiaCajones() {
      for (let b = 0; b < BALDAS.length; b++) cajonesDe(b).forEach(items => { if (items.length < 2) items.forEach(q => { q.cajon = null; }); });
    }

    function pintaTarjeta(p) {
      let t = tarjetas.get(p.id);
      if (!t) {
        t = document.createElement('div');
        t.className = 'nv-card'; t.tabIndex = 0; t.setAttribute('role', 'button'); t.dataset.id = p.id;
        t.style.setProperty('--fase', fase(p.id));
        t.innerHTML = `<img src="${IMG}productos/${p.id}.webp" alt="" draggable="false"><span class="nv-chip"></span><span class="nv-nom"></span>`;
        tarjetas.set(p.id, t);
        engancha(t, () => ({ p: estado.find(q => q.id === p.id) }));
      }
      const c = color(p);
      t.classList.toggle('rojo', c === 'rojo');
      const ch = t.querySelector('.nv-chip'); ch.className = 'nv-chip ' + c; ch.innerHTML = chip(p);
      t.querySelector('.nv-nom').textContent = p.nombre;
      t.setAttribute('aria-label', `${p.nombre}. ${cuando(p)}`);
      return t;
    }
    // el cajón de cristal (ShelfDrawerCard): su nombre abajo y cuántos lleva arriba, con el color de lo peor que tiene
    function pintaCajon(b, nombre, items) {
      const clave = b + '|' + nombre;
      let el = cajonesEl.get(clave);
      if (!el) {
        el = document.createElement('div');
        el.className = 'nv-cajon'; el.tabIndex = 0; el.setAttribute('role', 'button');
        el.style.setProperty('--fase', fase(nombre));
        el.innerHTML = '<i class="nv-cajon-tirador"></i><span class="nv-cajon-cuenta"></span><span class="nv-cajon-nombre"></span>';
        el.dataset.clave = clave;
        cajonesEl.set(clave, el);
        el.addEventListener('click', () => abreCajon(el.dataset.clave));
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abreCajon(el.dataset.clave); } });
      }
      const peor = Math.max(...items.map(nivel));
      const cuenta = el.querySelector('.nv-cajon-cuenta');
      cuenta.textContent = items.length; cuenta.className = 'nv-cajon-cuenta' + (peor ? ' ' + ['', 'ambar', 'rojo'][peor] : '');
      el.querySelector('.nv-cajon-nombre').textContent = nombre;
      el.setAttribute('aria-label', N(`Cajón ${nombre}, con ${items.length} cosas`, `${nombre} drawer, ${items.length} items`));
      return el;
    }

    // coloca todo; lo que cambia de sitio se desliza desde donde estaba (FLIP)
    function pinta(desde) {
      limpiaCajones();
      const antes = new Map();
      if (!quieto) {
        tarjetas.forEach((t, id) => { if (t.isConnected) antes.set(id, t.getBoundingClientRect()); });
        cajonesEl.forEach((el, k) => { if (el.isConnected) antes.set('c:' + k, el.getBoundingClientRect()); });
      }
      if (desde) antes.set(desde.id, desde.rect);
      const sueltos = new Set(estado.filter(p => !p.cajon).map(p => p.id));
      tarjetas.forEach((t, id) => { if (!sueltos.has(id)) { t.remove(); tarjetas.delete(id); } });
      const vivos = new Set();
      for (let b = 0; b < BALDAS.length; b++) cajonesDe(b).forEach((items, nombre) => {
        const el = pintaCajon(b, nombre, items); vivos.add(b + '|' + nombre);
        const h = huecos[b][Math.floor(items[0].h / 3) * 3];
        if (el.parentNode !== h) h.appendChild(el);
      });
      cajonesEl.forEach((el, k) => { if (!vivos.has(k)) { el.remove(); cajonesEl.delete(k); } });
      estado.filter(p => !p.cajon).forEach(p => { const t = pintaTarjeta(p); const h = huecos[p.b][p.h]; if (t.parentNode !== h) h.appendChild(t); t.style.cssText = ''; t.style.setProperty('--fase', fase(p.id)); });
      if (quieto) return;
      const desliza = (el, a) => {
        if (!a) return;
        const r = el.getBoundingClientRect(), dx = a.left - r.left, dy = a.top - r.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
      };
      tarjetas.forEach((t, id) => desliza(t, antes.get(id)));
      cajonesEl.forEach((el, k) => desliza(el, antes.get('c:' + k)));
    }
    const cambiado = () => { if (reiniciar) reiniciar.hidden = false; };
    pinta();

    // ---------- puertas
    const abiertas = { grande: false, congelador: false };
    function puerta(cual, abrir) {
      abiertas[cual] = abrir;
      raiz.classList.toggle('abierta-' + cual, abrir);
      const btn = raiz.querySelector(`[data-puerta="${cual}"]`);
      btn.setAttribute('aria-expanded', abrir);
      BALDAS.forEach(b => { if (b.zona === cual) { b.capa.inert = !abrir; b.etiqueta.inert = !abrir; } });
      if (abrir) btn.blur();
      cierraFicha();
    }
    BALDAS.forEach(b => { b.capa.inert = true; b.etiqueta.inert = true; });
    raiz.querySelectorAll('[data-puerta]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.movido) { delete b.dataset.movido; return; }
      puerta(b.dataset.puerta, true);
    }));
    raiz.querySelectorAll('[data-cierra]').forEach(b => b.addEventListener('click', () => puerta(b.dataset.cierra, false)));

    // ---------- los imanes de la puerta: con ratón se mueven (como el editor de imanes); con el dedo, la puerta se abre
    raiz.querySelectorAll('.nv-grande [data-iman]').forEach(iman => {
      const puertaEl = iman.closest('.nv-puerta');
      let ini = null;
      iman.addEventListener('pointerdown', e => {
        if (e.pointerType === 'touch' || e.button !== 0) return;
        const r = puertaEl.getBoundingClientRect();
        ini = { px: e.clientX, py: e.clientY, x: parseFloat(iman.style.getPropertyValue('--x')), y: parseFloat(iman.style.getPropertyValue('--y')), w: r.width, h: r.height, movido: false };
        iman.setPointerCapture(e.pointerId); e.preventDefault();
      });
      iman.addEventListener('pointermove', e => {
        if (!ini) return;
        const dx = e.clientX - ini.px, dy = e.clientY - ini.py;
        if (!ini.movido && Math.hypot(dx, dy) < 4) return;
        if (!ini.movido) { ini.movido = true; iman.classList.add('cogido'); }
        iman.style.setProperty('--x', Math.min(94, Math.max(6, ini.x + dx / ini.w * 100)).toFixed(2) + '%');
        iman.style.setProperty('--y', Math.min(95, Math.max(5, ini.y + dy / ini.h * 100)).toFixed(2) + '%');
      });
      const suelta = () => { if (!ini) return; if (ini.movido) puertaEl.dataset.movido = '1'; ini = null; iman.classList.remove('cogido'); };
      iman.addEventListener('pointerup', suelta); iman.addEventListener('pointercancel', suelta);
    });

    // ---------- arrastrar. Al coger la tarjeta se mueve a la capa de la mano y pierde la captura del puntero:
    // por eso el movimiento y la suelta se escuchan en la ventana.
    let arr = null;
    function engancha(t, que) {
      t.addEventListener('pointerdown', e => {
        if (arr || (e.button !== 0 && e.pointerType === 'mouse')) return;
        const { p } = que(); if (!p) return;
        const r = t.getBoundingClientRect();
        arr = { p, t, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, armado: false, toque: e.pointerType === 'touch', pid: e.pointerId };
        if (arr.toque) arr.temp = setTimeout(() => arr && arma(arr.x, arr.y), 320);
        else e.preventDefault();
      });
      t.addEventListener('touchmove', e => { if (arr && arr.armado && arr.t === t) e.preventDefault(); }, { passive: false });
      t.addEventListener('contextmenu', e => { if (arr) e.preventDefault(); });
      t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abreFicha(que().p); } });
    }
    addEventListener('pointermove', e => {
      if (!arr || e.pointerId !== arr.pid) return;
      arr.x = e.clientX; arr.y = e.clientY;
      if (!arr.armado) {
        const d = Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0);
        if (arr.toque) { if (d > 10) cancela(); return; }   // con el dedo, moverse antes de tiempo es hacer scroll
        if (d > 5) arma(e.clientX, e.clientY); else return;
      }
      mueve(e.clientX, e.clientY);
    });
    addEventListener('pointerup', e => {
      if (!arr || e.pointerId !== arr.pid) return;
      if (!arr.armado) { const p = arr.p; cancela(); abreFicha(p); return; }
      suelta();
    });
    addEventListener('pointercancel', e => { if (arr && e.pointerId === arr.pid) { if (arr.armado) suelta(true); else cancela(); } });
    addEventListener('blur', () => { if (arr) { if (arr.armado) suelta(true); else cancela(); } });
    function cancela() { if (arr) clearTimeout(arr.temp); arr = null; }
    function arma(x, y) {
      if (!arr) return;
      arr.armado = true;
      cierraFicha(); cierraCajon();
      if (navigator.vibrate && arr.toque) navigator.vibrate(12);
      const rr = raiz.getBoundingClientRect();
      arr.t.style.cssText = `width:${arr.w}px;height:${arr.h}px;left:${x - arr.dx - rr.left}px;top:${y - arr.dy - rr.top}px`;
      mano.appendChild(arr.t);
      document.body.classList.add('nv-arrastrando');
      raiz.classList.add('temblando');
      mueve(x, y);
    }
    function marca(nuevo, ancho) {
      if (arr.marca === nuevo) return;
      if (arr.marca) arr.marca.classList.remove('objetivo', 'ancho', 'junta');
      arr.marca = nuevo;
      clearTimeout(arr.tJunta); arr.junta = false;
      if (!nuevo) return;
      nuevo.classList.add('objetivo'); nuevo.classList.toggle('ancho', !!ancho);
      // encima de otro alimento o de un cajón: quieto 600 ms y se juntan (DRAWER_HOVER_MILLIS)
      if (arr.destino && (arr.destino.cajon || (arr.destino.p && arr.destino.p.id !== arr.p.id))) {
        arr.tJunta = setTimeout(() => { if (arr && arr.marca === nuevo) { arr.junta = true; nuevo.classList.add('junta'); } }, 600);
      }
    }
    function mueve(x, y) {
      const rr = raiz.getBoundingClientRect();
      arr.t.style.left = (x - arr.dx - rr.left) + 'px';
      arr.t.style.top = (y - arr.dy - rr.top) + 'px';
      let mejor = null;
      huecos.forEach((fila, i) => {
        if (!abiertas[zonaDe(i)]) return;
        fila.forEach(h => {
          const r = h.getBoundingClientRect();
          if (x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 10 && y <= r.bottom + 10) mejor = h;
        });
      });
      if (mejor) {
        const b = Number(mejor.dataset.balda), k = Number(mejor.dataset.hueco);
        const oc = ocupante(b, k);
        const clave = oc && oc.cajon ? 'c' + b : b + ':' + k;
        if (arr.clave !== clave) {
          arr.clave = clave; arr.destino = { b, h: k, ...(oc || {}) };
          marca(oc && oc.cajon ? huecos[b][Math.floor(k / 3) * 3] : mejor, oc && oc.cajon);
        }
      } else if (arr.clave) { arr.clave = null; arr.destino = null; marca(null); }
      let sobre = null;
      raiz.querySelectorAll('[data-puerta]').forEach(b => {
        if (abiertas[b.dataset.puerta]) return;
        const r = b.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) sobre = b.dataset.puerta;
      });
      if (sobre !== arr.sobrePuerta) {
        clearTimeout(arr.tPuerta); arr.sobrePuerta = sobre;
        if (sobre) arr.tPuerta = setTimeout(() => puerta(sobre, true), 500);
      }
    }
    function suelta(cancelado) {
      const a = arr;
      const destino = cancelado ? null : a.destino, junta = a.junta;
      marca(null);
      clearTimeout(a.tPuerta); clearTimeout(a.tJunta);
      arr = null;
      document.body.classList.remove('nv-arrastrando');
      raiz.classList.remove('temblando');
      const desde = { id: a.p.id, rect: a.t.getBoundingClientRect() };
      if (!destino) return pinta(desde);
      if (destino.cajon) return meteEnCajon(a.p, destino.b, destino.cajon, desde);
      if (destino.p && destino.p.id !== a.p.id && junta) return haceCajon(a.p, destino.p, desde);
      colocar(a.p, destino.b, destino.h, desde);
    }

    // entrar o salir del congelador cambia la fecha; lo que no se congela se queda donde estaba
    function enfria(p, frio) {
      if (frio && !p.frio) { p.frio = true; return 'congela'; }
      if (!frio && p.frio) { p.frio = false; p.dias = 2; return 'descongela'; }
      return null;
    }
    const noSeCongela = p => avisar(N(`${p.nombre}: no se congela bien. Se queda donde estaba.`, `${p.nombre} doesn't freeze well. It stays where it was.`));
    function cuentaFrio(p, cambio, antes) {
      if (cambio === 'congela') avisar(N(`${p.nombre}, al congelador. Ahora aguanta ${p.meses} meses.`, `${p.nombre} is in the freezer. It now keeps for ${p.meses} months.`), () => { estado = antes; pinta(); });
      else if (cambio === 'descongela') avisar(N(`${p.nombre}, fuera del congelador: gástalo en ${p.dias} días.`, `${p.nombre} is out of the freezer: use it within ${p.dias} days.`), () => { estado = antes; pinta(); });
      return !!cambio;
    }

    // mover a una casilla: si está ocupada se intercambian
    function colocar(p, b, h, desde) {
      const antes = copia();
      const otro = estado.find(q => q.b === b && q.h === h && !q.cajon && q.id !== p.id);
      const vaFrio = zonaDe(b) === 'congelador';
      if (vaFrio && !p.ok) { pinta(desde); noSeCongela(p); return; }
      if (otro) {
        if (p.cajon) { pinta(desde); return; }
        const otroVaFrio = zonaDe(p.b) === 'congelador';
        if (otroVaFrio && !otro.ok) { pinta(desde); avisar(N(`${otro.nombre}: no se congela bien. No los cambio de sitio.`, `${otro.nombre} doesn't freeze well. I won't swap them.`)); return; }
        [otro.b, otro.h] = [p.b, p.h];
        enfria(otro, otroVaFrio);
      }
      p.b = b; p.h = h; p.cajon = null;
      const cambio = enfria(p, vaFrio);
      pinta(desde); cambiado();
      cuentaFrio(p, cambio, antes);
    }

    // juntar dos sueltos en un cajón: ocupa la fila del que estaba quieto; lo demás de esa fila se aparta
    function haceCajon(p, q, desde) {
      const b = q.b, fila = Math.floor(q.h / 3);
      if (zonaDe(b) === 'congelador' && !p.ok) { pinta(desde); noSeCongela(p); return; }
      if (filaCajon(b) >= 0) { pinta(desde); avisar(N('En esta balda ya hay un cajón. Suéltalo encima para meterlo dentro.', 'This shelf already has a drawer. Drop it on top to put it inside.')); return; }
      const resto = estado.filter(r => r.b === b && !r.cajon && r !== p && r !== q);
      const fuera = resto.filter(r => Math.floor(r.h / 3) === fila);
      const otraFila = [0, 1, 2].map(c => (1 - fila) * 3 + c).filter(k => !resto.some(r => r.h === k));
      // siempre queda una casilla libre en la balda
      if (resto.length > 2 || fuera.length > otraFila.length) { pinta(desde); avisar(N('Esta balda está demasiado llena para un cajón.', 'This shelf is too full for a drawer.')); return; }
      const antes = copia();
      fuera.forEach((r, i) => { r.h = otraFila[i]; });
      const nombre = p.g === q.g ? G[p.g] : N('Cajón', 'Drawer');
      [p, q].forEach(r => { r.b = b; r.h = fila * 3; r.cajon = nombre; });
      const cambio = enfria(p, zonaDe(b) === 'congelador');
      pinta(desde); cambiado();
      if (!cuentaFrio(p, cambio, antes)) avisar(N(`Cajón ${nombre}: ${p.nombre} y ${q.nombre} juntos.`, `${nombre} drawer: ${p.nombre} and ${q.nombre} together.`), () => { estado = antes; pinta(); });
    }
    function meteEnCajon(p, b, nombre, desde) {
      if (p.cajon === nombre && p.b === b) { pinta(desde); return; }
      if (zonaDe(b) === 'congelador' && !p.ok) { pinta(desde); noSeCongela(p); return; }
      const antes = copia();
      const fila = filaCajon(b);
      p.b = b; p.h = fila * 3; p.cajon = nombre;
      const cambio = enfria(p, zonaDe(b) === 'congelador');
      pinta(desde); cambiado();
      if (!cuentaFrio(p, cambio, antes)) avisar(N(`${p.nombre}, al cajón ${nombre}.`, `${p.nombre} is in the ${nombre} drawer.`), () => { estado = antes; pinta(); });
    }
    function sacaDeCajon(p) {
      const b = p.b, fila = Math.floor(p.h / 3);
      const antes = copia();
      p.cajon = null;
      const quedan = estado.filter(q => q.b === b && q.cajon);
      if (quedan.length < 2) quedan.forEach(q => { q.cajon = null; q.h = fila * 3; });
      // a la primera casilla libre de su balda; si no hay, a otra balda de la misma puerta
      let sitio = libres(b, [p]).filter(k => !estado.some(q => q !== p && q.b === b && q.h === k && !q.cajon))[0];
      let bb = b;
      if (sitio === undefined) {
        for (let i = 0; i < BALDAS.length && sitio === undefined; i++) if (i !== b && zonaDe(i) === zonaDe(b)) { const l = libres(i, [p]); if (l.length > 1) { bb = i; sitio = l[0]; } }
      }
      if (sitio === undefined) { estado = antes; avisar(N('No queda sitio libre para sacarlo.', 'There is no free space to take it out.')); return; }
      p.b = bb; p.h = sitio;
      cierraCajon(); pinta(); cambiado();
      avisar(N(`${p.nombre}, fuera del cajón.`, `${p.nombre} is out of the drawer.`), () => { estado = antes; pinta(); });
    }

    // ---------- el cajón abierto: sale un poco hacia ti y debajo enseña lo que lleva
    let cajonAbierto = null;
    function abreCajon(clave) {
      if (cajonAbierto === clave) { cierraCajon(); return; }
      cierraFicha(); cierraCajon();
      const el = cajonesEl.get(clave); if (!el) return;
      const [b, nombre] = [Number(clave.split('|')[0]), clave.split('|').slice(1).join('|')];
      const items = cajonesDe(b).get(nombre) || [];
      cajonAbierto = clave; el.classList.add('abierto');
      ficha.classList.add('de-cajon');
      ficha.innerHTML = `<div class="nv-ficha-titulo"><b>${nombre}</b><button class="nv-ficha-x" type="button" aria-label="${N('Cerrar', 'Close')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <ul class="nv-cajon-lista">${items.map(q => `<li><img src="${IMG}productos/${q.id}.webp" alt=""><span><b>${q.nombre}</b><small class="${color(q)}-t">${cuando(q)}</small></span><button type="button" data-saca="${q.id}">${N('Sacar', 'Take out')}</button></li>`).join('')}</ul>`;
      ficha.hidden = false;
      colocaFicha(el);
      ficha.querySelector('.nv-ficha-x').onclick = cierraCajon;
      ficha.querySelectorAll('[data-saca]').forEach(btn => btn.onclick = () => sacaDeCajon(estado.find(q => q.id === btn.dataset.saca)));
    }
    function cierraCajon() {
      if (!cajonAbierto) return;
      const el = cajonesEl.get(cajonAbierto); if (el) el.classList.remove('abierto');
      cajonAbierto = null; ficha.hidden = true; ficha.classList.remove('de-cajon');
    }

    // ---------- la ficha del alimento
    let fichaDe = null;
    function colocaFicha(el) {
      const rr = raiz.getBoundingClientRect(), r = el.getBoundingClientRect();
      const w = ficha.offsetWidth, hgt = ficha.offsetHeight;
      let left = Math.max(0, Math.min(rr.width - w, r.left - rr.left + r.width / 2 - w / 2));
      let top = r.bottom - rr.top + 10;
      if (top + hgt > rr.height) top = r.top - rr.top - hgt - 10;
      ficha.style.left = left + 'px'; ficha.style.top = top + 'px';
    }
    function abreFicha(p) {
      if (!p) return;
      if (fichaDe === p.id) { cierraFicha(); return; }
      cierraCajon();
      fichaDe = p.id;
      const c = color(p);
      const origen = p.frio ? '' : p.leida ? N('Fecha leída del envase', 'Date read from the pack') : N('Fecha estimada', 'Estimated date');
      ficha.innerHTML = `<div class="nv-ficha-cabeza"><img src="${IMG}productos/${p.id}.webp" alt=""><div><b>${p.nombre}</b><span class="${c}-t">${cuando(p)}</span>${origen ? `<small>${origen}</small>` : ''}</div><button class="nv-ficha-x" type="button" aria-label="${N('Cerrar', 'Close')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <div class="nv-ficha-acciones"><button type="button" data-f="usar">${N('Lo he usado', "I've used it")}</button>${p.ok ? `<button type="button" data-f="frio">${p.frio ? N('Sacar del congelador', 'Take out of freezer') : N('Congelar', 'Freeze')}</button>` : ''}</div>`;
      ficha.hidden = false;
      colocaFicha(tarjetas.get(p.id));
      ficha.querySelector('.nv-ficha-x').onclick = cierraFicha;
      ficha.querySelector('[data-f="usar"]').onclick = () => {
        const antes = copia();
        estado = estado.filter(q => q.id !== p.id);
        cierraFicha(); pinta(); cambiado();
        avisar(N(`${p.nombre}: bien aprovechado.`, `${p.nombre}: nothing wasted.`), () => { estado = antes; pinta(); });
      };
      const f = ficha.querySelector('[data-f="frio"]');
      if (f) f.onclick = () => {
        const zona = p.frio ? 'grande' : 'congelador';
        let sitio = null;
        for (let i = 0; i < BALDAS.length && !sitio; i++) if (zonaDe(i) === zona) { const l = libres(i); if (l.length > 1) sitio = [i, l[0]]; }
        cierraFicha();
        if (!sitio) { avisar(N('No queda sitio libre ahí.', 'There is no free space there.')); return; }
        if (!abiertas[zona]) puerta(zona, true);
        colocar(p, sitio[0], sitio[1]);
      };
    }
    function cierraFicha() { if (fichaDe) { ficha.hidden = true; fichaDe = null; } }
    document.addEventListener('pointerdown', e => {
      if (ficha.hidden || ficha.contains(e.target) || e.target.closest('.nv-card, .nv-cajon')) return;
      cierraFicha(); cierraCajon();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { cierraFicha(); cierraCajon(); } });

    if (reiniciar) reiniciar.addEventListener('click', () => { estado = INICIAL.map(p => ({ ...p })); cierraFicha(); cierraCajon(); pinta(); reiniciar.hidden = true; });
  }

  // ---------- Los dos escenarios: pasos a la izquierda y la escena a la derecha.
  // El del escaneo avanza solo mientras se ve (con la barrita del paso llenándose); el de la casa espera a que toques.
  function demo(caja) {
    const ops = [...caja.querySelectorAll('.demo-op')];
    const vistas = [...caja.querySelectorAll('.ev')];
    const escena = caja.querySelector('.demo-escena');
    const solo = caja.dataset.demo === 'escaneo';
    const DURA = 3600;
    let actual = 0, t = 0, visible = false;
    function ver(i, porToque) {
      actual = i;
      ops.forEach((o, k) => { o.setAttribute('aria-selected', k === i); o.classList.toggle('visto', k < i); });
      vistas.forEach((v, k) => v.classList.toggle('activa', k === i));
      const pista = caja.querySelector('.cs-pista');
      if (pista) pista.textContent = vistas[i].dataset.pista || '';
      // reinicia las animaciones de la escena
      vistas[i].classList.remove('corre'); void vistas[i].offsetWidth; vistas[i].classList.add('corre');
      if (porToque && matchMedia('(max-width: 900px)').matches) { const r = escena.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) escena.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' }); }
      if (solo) sigue();
    }
    function sigue() {
      clearTimeout(t);
      caja.style.setProperty('--dura', DURA + 'ms');
      if (!visible || quieto) { caja.classList.add('parado'); return; }
      caja.classList.remove('parado');
      t = setTimeout(() => ver((actual + 1) % ops.length), DURA);
    }
    ops.forEach((o, i) => o.addEventListener('click', () => ver(i, true)));
    caja.addEventListener('keydown', e => {
      if (!e.target.classList.contains('demo-op')) return;
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); const i = (actual + d + ops.length) % ops.length; ver(i); ops[i].focus(); }
    });
    if (solo) new IntersectionObserver(([en]) => { const antes = visible; visible = en.isIntersecting; if (visible && !antes) ver(0); else sigue(); }, { threshold: .35 }).observe(caja);
    else caja.classList.add('parado');
    ver(0);
    if (!solo) casa(caja, ver);
  }

  function casa(caja, ver) {
    const avisoEl = caja.querySelector('.cs-aviso');
    let tA = 0;
    const dice = txt => { avisoEl.textContent = txt; avisoEl.classList.add('visible'); clearTimeout(tA); tA = setTimeout(() => avisoEl.classList.remove('visible'), 3200); };
    const llama = el => el && el.classList.add('llama');
    const apaga = el => el && el.classList.remove('llama');

    // invitar: la hoja de compartir y, al mandarlo, Nora entra
    const vi = caja.querySelector('.cs-invitar');
    const hoja = vi.querySelector('.cs-hoja'), btnInv = vi.querySelector('[data-accion="invitar"]');
    llama(btnInv);
    btnInv.addEventListener('click', () => { apaga(btnInv); hoja.hidden = false; vi.classList.add('con-capa'); });
    vi.addEventListener('click', e => { if (!hoja.hidden && !hoja.contains(e.target) && !btnInv.contains(e.target)) { hoja.hidden = true; vi.classList.remove('con-capa'); } });
    hoja.querySelectorAll('[data-accion="enviar"]').forEach(b => b.addEventListener('click', () => {
      hoja.hidden = true; vi.classList.remove('con-capa');
      const nora = vi.querySelector('.cs-nora');
      if (!nora.hidden) { dice(N('Enviado.', 'Sent.')); return; }
      dice(N('Enviado. Nora abre el enlace en su móvil.', 'Sent. Nora opens the link on her phone.'));
      setTimeout(() => { nora.hidden = false; dice(N('Nora ha entrado en tu casa. Ya veis la misma nevera.', 'Nora has joined your home. You now share the same fridge.')); }, 1500);
    }));

    // su balda
    const vb = caja.querySelector('.cs-balda');
    const marco = vb.querySelector('.cs-espacio'), btnR = vb.querySelector('[data-accion="reservar"]');
    llama(btnR);
    btnR.addEventListener('click', () => {
      apaga(btnR);
      marco.hidden = !marco.hidden;
      btnR.textContent = marco.hidden ? N('Reservármela', 'Keep it for me') : N('Soltar mi balda', 'Release my shelf');
      dice(marco.hidden ? N('Has soltado tu balda.', 'You have released your shelf.') : N('La balda de lácteos es tuya. Ane y Mikel la ven con tu color.', 'The dairy shelf is yours. Ane and Mikel see it in your colour.'));
    });

    // notas
    const vn = caja.querySelector('.cs-nota');
    const notas = { ane: vn.querySelector('[data-nota="ane"]'), mia: vn.querySelector('[data-nota="mia"]') };
    const leer = vn.querySelector('[data-accion="leer"]'), mia = vn.querySelector('.cs-postit-mia'), pegar = vn.querySelector('[data-accion="pegar"]');
    const cierra = () => { notas.ane.hidden = true; notas.mia.hidden = true; vn.classList.remove('con-capa'); };
    const abre = n => { cierra(); notas[n].hidden = false; vn.classList.add('con-capa'); };
    llama(leer);
    leer.addEventListener('click', () => { apaga(leer); abre('ane'); });
    mia.addEventListener('click', () => abre('mia'));
    pegar.addEventListener('click', () => {
      if (mia.hidden) { mia.hidden = false; pegar.textContent = N('Leer tu nota', 'Read your note'); dice(N('Nota pegada al yogur. Toda la casa la ve.', 'Note stuck on the yoghurt. Everyone at home sees it.')); }
      else abre('mia');
    });
    Object.values(notas).forEach(n => n.addEventListener('click', cierra));
    vn.addEventListener('click', e => { if (vn.classList.contains('con-capa') && !e.target.closest('.cs-nota-abierta, .cs-postit, [data-accion]')) cierra(); });

    // listas
    const vl = caja.querySelector('.cs-lista');
    let dicho = false;
    const lineas = vl.querySelectorAll('button[aria-pressed]');
    llama(lineas[0]);
    lineas.forEach(b => b.addEventListener('click', () => {
      lineas.forEach(apaga);
      const si = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', si);
      if (si && !dicho) { dicho = true; dice(N('Ane y Mikel lo ven tachado en su móvil.', 'Ane and Mikel see it ticked off on their phones.')); }
    }));
  }
})();
