// Ean, la nevera de la app en la web (14/12, Lander: "que funcione exactamente igual que en la app, para que trasteen").
// Es el mismo dibujo (nevera_cuerpo.svg y sus dos puertas) con las medidas de ShelfCoordinates, recortado a dos baldas
// de nevera y una de congelador, igual que la app parte el cuerpo cuando crece (BODY_CUT_Y). Las puertas se deslizan
// como HingedDoor; los alimentos son ShelfMiniCard (foto, chip del semáforo, nombre) en casillas de tres por dos; se
// arrastran a otra casilla (si está ocupada se intercambian), al congelador (y entonces aguantan meses) o se sacan; la
// ficha dice cuándo caducan y deja gastarlos o congelarlos. Con el dedo, mantener pulsado, como en la app.
// Debajo, la parte de compartir casa: cuatro demos sobre las pantallas de verdad de la app.
(() => {
  const EN = document.documentElement.lang === 'en';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- el aviso negro de abajo (EanSnackbar), compartido por la nevera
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
    b.textContent = EN ? 'Undo' : 'Deshacer';
    b.hidden = !deshacer;
    b.onclick = () => { aviso.classList.remove('visible'); deshacer && deshacer(); };
    aviso.classList.add('visible');
    clearTimeout(avisoT); avisoT = setTimeout(() => aviso.classList.remove('visible'), deshacer ? 5000 : 3200);
  }

  const raiz = document.querySelector('[data-nevera]');
  if (raiz) nevera(raiz);
  const cc = document.querySelector('.compartir-wrap');
  if (cc) compartir(cc);

  function nevera(raiz) {
    const mueble = raiz.querySelector('.nv-mueble');
    const IMG = raiz.querySelector('.nv-puerta-img').getAttribute('src').replace(/nevera\/[^/]+$/, '');
    const reiniciar = document.querySelector('.nv-reiniciar');

    // el cuerpo en tres trozos: arriba hasta la segunda balda, el congelador con su primera balda y el pie
    const TROZOS = [[0, 1252.31, 0], [1252.31, 1079.38, 5183.68], [2331.69, 287.16, 6754.29]];
    TROZOS.reverse().forEach(([t, h, s]) => {
      const d = document.createElement('div');
      d.className = 'nv-trozo'; d.style.cssText = `--t:${t};--h:${h};--s:${s}`;
      d.innerHTML = `<img src="${IMG}nevera/cuerpo.svg" alt="" draggable="false">`;
      mueble.prepend(d);
    });

    const BALDAS = [
      { y: 269.85, zona: 'grande', nombre: EN ? 'Fruit and veg' : 'Frutas y verduras' },
      { y: 761.08, zona: 'grande', nombre: EN ? 'Dairy' : 'Lácteos' },
      { y: 1840.45, zona: 'congelador', nombre: EN ? 'Ice cream' : 'Helados' },
    ];
    const huecos = [];   // [balda][casilla] -> elemento
    const capasBalda = BALDAS.map((b, i) => {
      const el = document.createElement('div');
      el.className = 'nv-balda'; el.style.setProperty('--y', b.y); el.dataset.zona = b.zona;
      huecos[i] = [];
      for (let k = 0; k < 6; k++) {
        const h = document.createElement('div');
        h.className = 'nv-hueco'; h.style.cssText = `--c:${k % 3};--f:${Math.floor(k / 3)}`;
        h.dataset.balda = i; h.dataset.hueco = k;
        el.appendChild(h); huecos[i][k] = h;
      }
      const n = document.createElement('span');
      n.className = 'nv-nombre'; n.style.setProperty('--y', b.y); n.textContent = b.nombre;
      const primeraPuerta = mueble.querySelector('.nv-puerta');
      mueble.insertBefore(el, primeraPuerta); mueble.insertBefore(n, primeraPuerta);
      return el;
    });
    const mano = document.createElement('div'); mano.className = 'nv-mano'; raiz.appendChild(mano);
    const ficha = document.createElement('div'); ficha.className = 'nv-ficha'; ficha.hidden = true; raiz.appendChild(ficha);

    // los alimentos: días hasta que caducan (fresco) y meses que aguantan congelados
    const N = (es, en) => EN ? en : es;
    const INICIAL = [
      { id: 'tomate', nombre: N('Tomates', 'Tomatoes'), dias: 5, meses: 2, ok: true, b: 0, h: 0, leida: true },
      { id: 'lechuga', nombre: N('Lechuga', 'Lettuce'), dias: 2, meses: 0, ok: false, b: 0, h: 1 },
      { id: 'manzana', nombre: N('Manzanas', 'Apples'), dias: 9, meses: 6, ok: true, b: 0, h: 2 },
      { id: 'leche', nombre: N('Leche', 'Milk'), dias: 8, meses: 3, ok: true, b: 1, h: 0, leida: true },
      { id: 'yogur', nombre: N('Yogur griego', 'Greek yoghurt'), dias: 1, meses: 2, ok: true, b: 1, h: 1, leida: true },
      { id: 'queso', nombre: N('Queso', 'Cheese'), dias: 12, meses: 4, ok: true, b: 1, h: 2, leida: true },
      { id: 'huevos', nombre: N('Huevos', 'Eggs'), dias: 15, meses: 0, ok: false, b: 1, h: 4 },
      { id: 'helado', nombre: N('Helado', 'Ice cream'), dias: 1, meses: 6, ok: true, b: 2, h: 0, frio: true },
      { id: 'guisantes', nombre: N('Guisantes', 'Peas'), dias: 2, meses: 8, ok: true, b: 2, h: 1, frio: true },
      { id: 'pizza', nombre: N('Pizza', 'Pizza'), dias: 2, meses: 3, ok: true, b: 2, h: 2, frio: true },
    ];
    let estado = INICIAL.map(p => ({ ...p }));
    const tarjetas = new Map();
    const COPO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 3 3-3M9 20l3-3 3 3"/></svg>';

    const color = p => p.frio ? 'verde' : p.dias <= 2 ? 'rojo' : p.dias <= 7 ? 'ambar' : 'verde';
    const chip = p => p.frio ? `${COPO}${p.meses}m` : p.dias === 0 ? N('Hoy', 'Today') : `${p.dias}d`;
    const cuando = p => p.frio ? N(`Congelado: aguanta ${p.meses} meses`, `Frozen: keeps for ${p.meses} months`)
      : p.dias === 0 ? N('Caduca hoy', 'Expires today') : p.dias === 1 ? N('Caduca mañana', 'Expires tomorrow')
      : N(`Caduca en ${p.dias} días`, `Expires in ${p.dias} days`);

    function pintaTarjeta(p) {
      let t = tarjetas.get(p.id);
      if (!t) {
        t = document.createElement('div');
        t.className = 'nv-card'; t.tabIndex = 0; t.setAttribute('role', 'button'); t.dataset.id = p.id;
        t.innerHTML = `<img src="${IMG}productos/${p.id}.webp" alt="" draggable="false"><span class="nv-chip"></span><span class="nv-nom"></span>`;
        tarjetas.set(p.id, t);
        engancha(t);
      }
      const c = color(p);
      t.classList.toggle('rojo', c === 'rojo');
      const ch = t.querySelector('.nv-chip'); ch.className = 'nv-chip ' + c; ch.innerHTML = chip(p);
      t.querySelector('.nv-nom').textContent = p.nombre;
      t.setAttribute('aria-label', `${p.nombre}. ${cuando(p)}`);
      return t;
    }

    // coloca todo; las que cambian de sitio se deslizan desde donde estaban (FLIP)
    function pinta(desde) {
      const antes = new Map();
      if (!quieto) tarjetas.forEach((t, id) => { if (t.isConnected) antes.set(id, t.getBoundingClientRect()); });
      if (desde) antes.set(desde.id, desde.rect);
      const vivos = new Set(estado.map(p => p.id));
      tarjetas.forEach((t, id) => { if (!vivos.has(id)) { t.remove(); tarjetas.delete(id); } });
      estado.forEach(p => { const t = pintaTarjeta(p); const h = huecos[p.b][p.h]; if (t.parentNode !== h) h.appendChild(t); t.style.cssText = ''; });
      if (quieto) return;
      tarjetas.forEach((t, id) => {
        const a = antes.get(id); if (!a) return;
        const r = t.getBoundingClientRect(), dx = a.left - r.left, dy = a.top - r.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        t.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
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
      capasBalda.forEach((el, i) => { if (BALDAS[i].zona === cual) el.inert = !abrir; });
      if (abrir) btn.blur();
      cierraFicha();
    }
    capasBalda.forEach((el, i) => { el.inert = true; });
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

    // ---------- arrastrar alimentos
    let arr = null;   // { p, t, dx, dy, w, h, objetivo, armado, pointerId, sobrePuerta, tPuerta }
    // Al coger la tarjeta se mueve a la capa de la mano, y eso le quita la captura del puntero: por eso el
    // movimiento y la suelta se escuchan en la ventana y no en la tarjeta.
    function engancha(t) {
      t.addEventListener('pointerdown', e => {
        if (arr || (e.button !== 0 && e.pointerType === 'mouse')) return;
        const p = estado.find(q => q.id === t.dataset.id); if (!p) return;
        const r = t.getBoundingClientRect();
        arr = { p, t, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, armado: false, toque: e.pointerType === 'touch', objetivo: null, pid: e.pointerId };
        if (arr.toque) arr.temp = setTimeout(() => arr && arma(arr.x, arr.y), 320);
        else e.preventDefault();
      });
      t.addEventListener('touchmove', e => { if (arr && arr.armado && arr.t === t) e.preventDefault(); }, { passive: false });
      t.addEventListener('contextmenu', e => { if (arr) e.preventDefault(); });
      t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abreFicha(estado.find(q => q.id === t.dataset.id)); } });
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
      cierraFicha();
      if (navigator.vibrate && arr.toque) navigator.vibrate(12);
      const rr = raiz.getBoundingClientRect();
      arr.rr = rr;
      arr.t.style.cssText = `width:${arr.w}px;height:${arr.h}px;left:${x - arr.dx - rr.left}px;top:${y - arr.dy - rr.top}px`;
      mano.appendChild(arr.t);
      document.body.classList.add('nv-arrastrando');
      mueve(x, y);
    }
    function mueve(x, y) {
      const rr = raiz.getBoundingClientRect();
      arr.t.style.left = (x - arr.dx - rr.left) + 'px';
      arr.t.style.top = (y - arr.dy - rr.top) + 'px';
      // ¿encima de qué casilla? solo cuentan las de puertas abiertas
      let mejor = null;
      huecos.forEach((fila, i) => {
        if (!abiertas[BALDAS[i].zona]) return;
        fila.forEach(h => {
          const r = h.getBoundingClientRect();
          if (x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 10 && y <= r.bottom + 10) mejor = h;
        });
      });
      if (arr.objetivo !== mejor) { arr.objetivo && arr.objetivo.classList.remove('objetivo'); mejor && mejor.classList.add('objetivo'); arr.objetivo = mejor; }
      // una puerta cerrada se abre sola si te quedas medio segundo encima con algo en la mano (DOOR_HOVER_OPEN_MILLIS)
      let sobre = null;
      raiz.querySelectorAll('[data-puerta]').forEach(b => {
        if (abiertas[b.dataset.puerta]) return;
        const r = b.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) sobre = b.dataset.puerta;
      });
      if (sobre !== arr.sobrePuerta) {
        clearTimeout(arr.tPuerta); arr.sobrePuerta = sobre;
        if (sobre) arr.tPuerta = setTimeout(() => { puerta(sobre, true); }, 500);
      }
    }
    function suelta(cancelado) {
      const a = arr; arr = null;
      clearTimeout(a.tPuerta);
      document.body.classList.remove('nv-arrastrando');
      a.objetivo && a.objetivo.classList.remove('objetivo');
      const rect = a.t.getBoundingClientRect();
      const destino = cancelado ? null : a.objetivo;
      if (destino) colocar(a.p, Number(destino.dataset.balda), Number(destino.dataset.hueco), { id: a.p.id, rect });
      else pinta({ id: a.p.id, rect });
    }

    // mover un alimento a una casilla: si está ocupada se intercambian; entrar o salir del congelador cambia su fecha
    function colocar(p, b, h, desde) {
      const antes = estado.map(q => ({ ...q }));
      const otro = estado.find(q => q.b === b && q.h === h && q.id !== p.id);
      const vaFrio = BALDAS[b].zona === 'congelador';
      if (vaFrio && !p.ok) { pinta(desde); avisar(N(`${p.nombre}: no se congela bien. Se queda donde estaba.`, `${p.nombre} doesn't freeze well. It stays where it was.`)); return; }
      if (otro) {
        const otroVaFrio = BALDAS[p.b].zona === 'congelador';
        if (otroVaFrio && !otro.ok) { pinta(desde); avisar(N(`${otro.nombre}: no se congela bien. No cambio el sitio.`, `${otro.nombre} doesn't freeze well. I won't swap them.`)); return; }
        [otro.b, otro.h] = [p.b, p.h];
        enfria(otro, otroVaFrio);
      }
      p.b = b; p.h = h;
      const cambio = enfria(p, vaFrio);
      pinta(desde); cambiado();
      if (cambio === 'congela') avisar(N(`${p.nombre}, al congelador. Ahora aguanta ${p.meses} meses.`, `${p.nombre} is in the freezer. It now keeps for ${p.meses} months.`), () => { estado = antes; pinta(); });
      else if (cambio === 'descongela') avisar(N(`${p.nombre}, fuera del congelador: gástalo en ${p.dias} días.`, `${p.nombre} is out of the freezer: use it within ${p.dias} days.`), () => { estado = antes; pinta(); });
    }
    function enfria(p, frio) {
      if (frio && !p.frio) { p.frio = true; return 'congela'; }
      if (!frio && p.frio) { p.frio = false; p.dias = 2; return 'descongela'; }
      return null;
    }
    function libre(zona) {
      for (let i = 0; i < BALDAS.length; i++) {
        if (BALDAS[i].zona !== zona) continue;
        for (let k = 0; k < 6; k++) if (!estado.some(q => q.b === i && q.h === k)) return [i, k];
      }
      return null;
    }

    // ---------- la ficha
    let fichaDe = null;
    function abreFicha(p) {
      if (!p) return;
      if (fichaDe === p.id) { cierraFicha(); return; }
      fichaDe = p.id;
      const c = color(p);
      const origen = p.frio ? '' : p.leida ? N('Fecha leída del envase', 'Date read from the pack') : N('Fecha estimada', 'Estimated date');
      ficha.innerHTML = `<div class="nv-ficha-cabeza"><img src="${IMG}productos/${p.id}.webp" alt=""><div><b>${p.nombre}</b><span class="${c === 'rojo' ? 'rojo-t' : c === 'ambar' ? 'ambar-t' : ''}">${cuando(p)}</span>${origen ? `<small>${origen}</small>` : ''}</div><button class="nv-ficha-x" type="button" aria-label="${N('Cerrar', 'Close')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <div class="nv-ficha-acciones"><button type="button" data-f="usar">${N('Lo he usado', "I've used it")}</button>${p.ok ? `<button type="button" data-f="frio">${p.frio ? N('Sacar del congelador', 'Take out of freezer') : N('Congelar', 'Freeze')}</button>` : ''}</div>`;
      ficha.hidden = false;
      const t = tarjetas.get(p.id), rr = raiz.getBoundingClientRect(), r = t.getBoundingClientRect();
      const w = ficha.offsetWidth, hgt = ficha.offsetHeight;
      let left = r.left - rr.left + r.width / 2 - w / 2;
      left = Math.max(0, Math.min(rr.width - w, left));
      let top = r.bottom - rr.top + 10;
      if (top + hgt > rr.height) top = r.top - rr.top - hgt - 10;
      ficha.style.left = left + 'px'; ficha.style.top = top + 'px';
      ficha.querySelector('.nv-ficha-x').onclick = cierraFicha;
      ficha.querySelector('[data-f="usar"]').onclick = () => {
        const antes = estado.map(q => ({ ...q }));
        estado = estado.filter(q => q.id !== p.id);
        cierraFicha(); pinta(); cambiado();
        avisar(N(`${p.nombre}: bien aprovechado.`, `${p.nombre}: nothing wasted.`), () => { estado = antes; pinta(); });
      };
      const f = ficha.querySelector('[data-f="frio"]');
      if (f) f.onclick = () => {
        const sitio = libre(p.frio ? 'grande' : 'congelador');
        cierraFicha();
        if (!sitio) { avisar(N('No queda sitio libre ahí.', 'There is no free space there.')); return; }
        if (!abiertas[BALDAS[sitio[0]].zona]) puerta(BALDAS[sitio[0]].zona, true);
        colocar(p, sitio[0], sitio[1]);
      };
    }
    function cierraFicha() { ficha.hidden = true; fichaDe = null; }
    document.addEventListener('pointerdown', e => { if (!ficha.hidden && !ficha.contains(e.target) && !e.target.closest('.nv-card')) cierraFicha(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cierraFicha(); });

    if (reiniciar) reiniciar.addEventListener('click', () => { estado = INICIAL.map(p => ({ ...p })); cierraFicha(); pinta(); reiniciar.hidden = true; });
  }

  // ---------- Compartir casa: cuatro demos sobre las pantallas de la app
  function compartir(cc) {
    const ops = [...cc.querySelectorAll('.cc-op')];
    const vistas = [...cc.querySelectorAll('.cc-vista')];
    const avisoTel = cc.querySelector('.cc-aviso');
    let tAviso = 0;
    const dice = txt => { avisoTel.textContent = txt; avisoTel.classList.add('visible'); clearTimeout(tAviso); tAviso = setTimeout(() => avisoTel.classList.remove('visible'), 3000); };
    const N = (es, en) => EN ? en : es;
    function ver(nombre) {
      ops.forEach(o => o.setAttribute('aria-selected', o.dataset.vista === nombre));
      vistas.forEach(v => v.hidden = v.dataset.vista !== nombre);
      avisoTel.classList.remove('visible');
    }
    ops.forEach(o => o.addEventListener('click', () => ver(o.dataset.vista)));
    // las pistas no tapan la pantalla: lo que hay que tocar late con un filete verde hasta que se toca
    const LLAMA = { compartir: '[data-accion="compartir"]', reservar: '[data-accion="reservar"]', leer: '[data-accion="leer"]', tick: '.cc-tick' };
    cc.querySelectorAll('[data-pista]').forEach(p => { p.hidden = true; const v = p.closest('.cc-vista'); const el = v && v.querySelector(LLAMA[p.dataset.pista]); if (el) el.classList.add('llama'); });
    const quitaPista = (v, k) => { const el = v.querySelector(LLAMA[k]); if (el) el.classList.remove('llama'); };

    // invitar: la hoja de compartir y, al mandarlo, Nora entra en la casa
    const vInv = cc.querySelector('.cc-vista[data-vista="invitar"]');
    const hoja = vInv.querySelector('.cc-hoja');
    const abreHoja = () => { hoja.hidden = false; vInv.classList.add('con-capa'); quitaPista(vInv, 'compartir'); };
    const cierraHoja = () => { hoja.hidden = true; vInv.classList.remove('con-capa'); };
    vInv.querySelector('[data-accion="compartir"]').addEventListener('click', abreHoja);
    vInv.addEventListener('click', e => { if (!hoja.hidden && e.target === vInv) cierraHoja(); });
    hoja.querySelectorAll('[data-accion="whatsapp"]').forEach(b => b.addEventListener('click', () => {
      cierraHoja();
      dice(N('Enviado. Nora abre el enlace en su móvil…', 'Sent. Nora opens the link on her phone…'));
      setTimeout(() => {
        vInv.querySelector('.cc-socio').hidden = false;
        const li = cc.querySelector('.casa-nora'); if (li) li.hidden = false;
        dice(N('Nora ha entrado en tu casa. Ya veis la misma nevera.', 'Nora has joined your home. You now share the same fridge.'));
      }, 1600);
    }));
    cc.querySelector('[data-ir="invitar"]').addEventListener('click', () => { ver('invitar'); abreHoja(); });

    // su balda: tocar la balda de lácteos la reserva (o la suelta)
    const vBalda = cc.querySelector('.cc-vista[data-vista="balda"]');
    const marco = vBalda.querySelector('.cc-espacio');
    vBalda.querySelector('[data-accion="reservar"]').addEventListener('click', () => {
      quitaPista(vBalda, 'reservar');
      marco.hidden = !marco.hidden;
      dice(marco.hidden ? N('Has soltado tu balda.', 'You have released your shelf.') : N('La balda de lácteos es tuya. Ane y Mikel la ven con tu color.', 'The dairy shelf is yours. Ane and Mikel see it in your colour.'));
    });

    // notas: leer la del queso y pegar una al yogur
    const vNota = cc.querySelector('.cc-vista[data-vista="nota"]');
    const notaAne = vNota.querySelector('.cc-nota:not(.cc-nota-mia)'), notaMia = vNota.querySelector('.cc-nota-mia');
    const cierraNotas = () => { notaAne.hidden = true; notaMia.hidden = true; vNota.classList.remove('con-capa'); };
    const abre = n => { cierraNotas(); n.hidden = false; vNota.classList.add('con-capa'); };
    vNota.querySelector('[data-accion="leer"]').addEventListener('click', () => { quitaPista(vNota, 'leer'); abre(notaAne); });
    vNota.querySelector('[data-accion="leer-mia"]').addEventListener('click', () => abre(notaMia));
    vNota.querySelector('[data-accion="pegar"]').addEventListener('click', () => {
      const mia = vNota.querySelector('.cc-postit-mia');
      if (mia.hidden) { mia.hidden = false; dice(N('Nota pegada al yogur. Toda la casa la ve.', 'Note stuck on the yoghurt. Everyone at home sees it.')); }
      else abre(notaMia);
    });
    [notaAne, notaMia].forEach(n => n.addEventListener('click', cierraNotas));
    vNota.addEventListener('click', e => { if (e.target === vNota) cierraNotas(); });

    // listas: marcar y desmarcar
    const vLista = cc.querySelector('.cc-vista[data-vista="lista"]');
    let dicho = false;
    vLista.querySelectorAll('.cc-tick').forEach(b => b.addEventListener('click', () => {
      const si = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', si);
      quitaPista(vLista, 'tick');
      if (si && !dicho) { dicho = true; dice(N('Ane y Mikel lo ven tachado en su móvil.', 'Ane and Mikel see it ticked off on their phones.')); }
    }));
  }
})();
