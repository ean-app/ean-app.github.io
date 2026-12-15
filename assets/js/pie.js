// Ean, el pie que se juega (14/12, idea de Lander).
// La palabra Ean tres veces y Barri (su pose del pliego, con los ojos > <) sueltos en el fondo del pie. Caen al
// llegar, el ratón los empuja al pasar, se pueden coger y lanzar, y si suben demasiado rebotan contra el techo
// POR DEBAJO del texto. En el móvil, un toque les da un empujón y MANTENER PULSADO las coge, como los alimentos
// de la nevera de la app (15/12, Lander): arrastrar sin esperar sigue siendo hacer scroll.
// La física es Matter.js (MIT), que se carga solo cuando el pie se acerca. Si no carga, o si el sistema pide
// menos movimiento, las piezas se quedan quietas en una composición hecha a mano.
(() => {
  const caja = document.querySelector('.pie-caja'), juego = caja && caja.querySelector('.pie-juego');
  if (!juego) return;
  const abajo = caja.querySelector('.pie-abajo');
  const piezas = [...juego.querySelectorAll('.pieza')];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ASPECTO = { e: 40.998 / 52.759, a: 44.829 / 41.256, n: 44.242 / 41.255, barri: 119.45 / 158.55 };
  // de izquierda a derecha: dónde cae cada pieza (fracción del ancho) y su giro, como en el pliego
  const SITIO = [[.06, -9], [.15, 14], [.24, -6], [.36, 7], [.46, -16], [.56, 11], [.68, -4], [.78, 18], [.88, -12], [.95, 8.5]];

  let W = 0, H = 0, suelo = 0, alto = 0, cajas = [];
  function medir() {
    const r = juego.getBoundingClientRect();
    W = r.width; H = r.height;
    const ra = abajo.getBoundingClientRect();
    suelo = ra.top < r.bottom && ra.top > r.top ? ra.top - r.top : H;   // las piezas se apoyan encima del pie legal
    alto = Math.max(52, Math.min(W * (W < 600 ? .25 : .118), suelo * .42));   // alto de una letra: no caben en fila y se amontonan
    cajas = piezas.map(el => {
      const k = el.dataset.pieza, h = k === 'barri' ? alto * .92 : k === 'e' ? alto : alto * .78;
      const w = h * ASPECTO[k];
      el.style.width = w + 'px'; el.style.height = h + 'px';
      return { el, w, h };
    });
  }
  const pinta = (i, x, y, a) => { const c = cajas[i]; c.el.style.transform = `translate(${(x - c.w / 2).toFixed(1)}px, ${(y - c.h / 2).toFixed(1)}px) rotate(${a.toFixed(4)}rad)`; };
  function quietas() {   // la composición a mano: en el suelo, cada una con su giro
    cajas.forEach((c, i) => {
      const [fx, g] = SITIO[i], a = g * Math.PI / 180;
      const hy = Math.abs(c.w * Math.sin(a)) / 2 + Math.abs(c.h * Math.cos(a)) / 2;
      pinta(i, fx * W, suelo - hy, a);
    });
  }
  medir(); quietas();
  if (quieto) { addEventListener('resize', () => { medir(); quietas(); }); return; }

  // ---- la física, solo cuando el pie se acerca
  let M = null, motor = null, cuerpos = [], corriendo = false, visto = false, ultimo = 0, acumulado = 0;
  const PASO = 1000 / 60;
  new IntersectionObserver(([en]) => {
    visto = en.isIntersecting;
    if (visto && !M) carga(); else if (visto) despierta();
  }, { rootMargin: '300px 0px' }).observe(caja);

  function carga() {
    M = 'cargando';
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js';
    s.onload = () => { M = window.Matter; monta(true); };
    s.onerror = () => { M = 'falla'; };
    document.head.appendChild(s);
  }

  let paredes = [];
  function monta(caer) {
    const { Engine, Bodies, Composite } = M;
    if (!motor) {
      // más pasadas de posición y velocidad: con pocas, un montón apretado se queda vibrando
      motor = Engine.create({ enableSleeping: true, positionIterations: 14, velocityIterations: 10, constraintIterations: 4 });
      motor.gravity.y = 1.1;
    }
    Composite.clear(motor.world, false);
    medir();
    const G = 400;
    paredes = [
      Bodies.rectangle(W / 2, suelo + G / 2, W * 3, G, { isStatic: true }),          // suelo
      Bodies.rectangle(W / 2, -G / 2, W * 3, G, { isStatic: true }),                  // techo: rebotan por debajo del texto
      Bodies.rectangle(-G / 2, H / 2, G, H * 4, { isStatic: true }),
      Bodies.rectangle(W + G / 2, H / 2, G, H * 4, { isStatic: true }),
    ];
    const opciones = g => ({ angle: g * Math.PI / 180, restitution: .2, friction: .6, frictionStatic: .9, frictionAir: .014, density: .0016, slop: .02 });
    Composite.add(motor.world, paredes);
    cuerpos = cajas.map((c, i) => {
      const [fx, g] = SITIO[i];
      return Bodies.rectangle(fx * W, caer ? -9999 : suelo - c.h, c.w, c.h, opciones(g));
    });
    if (!caer) { Composite.add(motor.world, cuerpos); despierta(); return; }
    // caen de una en una desde arriba, en un orden revuelto: así se amontonan torcidas y no quedan en fila
    const orden = [0, 7, 3, 5, 1, 8, 4, 2, 6, 9];   // Barri, el último: cae encima del montón
    orden.forEach((i, k) => setTimeout(() => {
      const b = cuerpos[i], c = cajas[i];
      M.Body.setPosition(b, { x: SITIO[i][0] * W, y: c.h * .6 + 6 });
      M.Body.setAngularVelocity(b, (k % 2 ? 1 : -1) * .04);
      Composite.add(motor.world, b);
      despierta();
    }, k * 200));
    cuerpos.forEach((b, i) => pinta(i, b.position.x, -9999, 0));
    despierta();
  }

  function despierta() { if (!motor || corriendo || !visto) return; corriendo = true; ultimo = performance.now(); acumulado = 0; requestAnimationFrame(paso); }
  function paso(t) {
    if (!visto) { corriendo = false; return; }
    // paso FIJO de 1/60 s: con el paso variable del navegador las piezas apiladas tiemblan
    acumulado = Math.min(acumulado + (t - ultimo), 100); ultimo = t;
    while (acumulado >= PASO) {
      M.Engine.update(motor, PASO);
      acumulado -= PASO;
      cuerpos.forEach(b => {   // tope de velocidad: nada sale disparado ni atraviesa una pared
        const v = b.velocity, s = Math.hypot(v.x, v.y);
        if (s > 28) M.Body.setVelocity(b, { x: v.x * 28 / s, y: v.y * 28 / s });
        if (Math.abs(b.angularVelocity) > .25) M.Body.setAngularVelocity(b, Math.sign(b.angularVelocity) * .25);
      });
    }
    let todos = true;
    cuerpos.forEach((b, i) => { pinta(i, b.position.x, b.position.y, b.angle); if (!b.isSleeping) todos = false; });
    if (todos && !agarre) { corriendo = false; return; }   // todo quieto: deja de pintar
    requestAnimationFrame(paso);
  }

  // ---- el ratón: empuja al pasar, coge y lanza
  let agarre = null, previo = null;
  const punto = e => { const r = juego.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  // el punto del que se tira no sale de la caja: si saliera, la pieza se aplastaría contra la pared y temblaría
  const dentro = p => { const m = alto * .45; return { x: Math.min(W - m, Math.max(m, p.x)), y: Math.min(suelo - m, Math.max(m, p.y)) }; };
  const bajo = p => M && M.Query ? M.Query.point(cuerpos, p)[0] : null;
  const sobreEnlace = e => e.target.closest && e.target.closest('a, button, summary');

  caja.addEventListener('pointermove', e => {
    if (!M || !M.Engine) return;
    const p = punto(e);
    if (agarre) { agarre.pointA = dentro(p); despierta(); return; }
    if (e.pointerType !== 'mouse') return;
    caja.classList.toggle('sobre-pieza', !sobreEnlace(e) && !!bajo(p));
    if (previo) {
      const vx = p.x - previo.x, vy = p.y - previo.y, v = Math.hypot(vx, vy);
      if (v > 1) {
        const R = alto * 1.1;
        cuerpos.forEach(b => {
          const dx = b.position.x - p.x, dy = b.position.y - p.y, d = Math.hypot(dx, dy);
          if (d < R) {
            const k = (1 - d / R) * Math.min(v, 50) * b.mass * .0005;
            M.Sleeping.set(b, false);
            M.Body.applyForce(b, b.position, { x: (vx / v) * k + (dx / (d || 1)) * k * .5, y: (vy / v) * k + (dy / (d || 1)) * k * .5 - k * .3 });
          }
        });
        despierta();
      }
    }
    previo = p;
  });
  caja.addEventListener('pointerleave', () => { previo = null; caja.classList.remove('sobre-pieza'); });

  function coge(b, p, e) {
    const local = M.Vector.rotate(M.Vector.sub(p, b.position), -b.angle);
    agarre = M.Constraint.create({ pointA: dentro(p), bodyB: b, pointB: local, stiffness: .1, damping: .2, length: 0 });
    b.frictionAir = .06;   // la que llevas en la mano va más amortiguada: no oscila
    M.Composite.add(motor.world, agarre);
    caja.classList.add('arrastrando');
    try { caja.setPointerCapture(e.pointerId); } catch (_) {}
    despierta();
  }
  // en el móvil: toque corto = salto; quieto 450 ms = la coges; si el dedo se mueve antes, es scroll
  let espera = null;
  const MANTENER = 450, TOLERANCIA = 12;
  const cancelaEspera = () => { if (espera) { clearTimeout(espera.t); espera = null; } };

  caja.addEventListener('pointerdown', e => {
    if (!M || !M.Engine || sobreEnlace(e)) return;
    const p = punto(e), b = bajo(p);
    if (!b) return;
    M.Sleeping.set(b, false);
    if (e.pointerType !== 'mouse') {
      cancelaEspera();
      espera = { b, p, x: e.clientX, y: e.clientY, t: setTimeout(() => {
        const w = espera; espera = null;
        coge(w.b, w.p, e);
        if (navigator.vibrate) navigator.vibrate(12);
      }, MANTENER) };
      return;
    }
    coge(b, p, e); e.preventDefault();
  });
  caja.addEventListener('pointermove', e => {
    if (espera && Math.hypot(e.clientX - espera.x, e.clientY - espera.y) > TOLERANCIA) cancelaEspera();
  });
  // con una pieza en la mano la página no se mueve: el dedo es de la pieza
  caja.addEventListener('touchmove', e => { if (agarre) e.preventDefault(); }, { passive: false });
  caja.addEventListener('contextmenu', e => { if (agarre || espera) e.preventDefault(); });
  const suelta = e => {
    if (espera) {   // se levantó antes de cogerla: un toque, salta hacia arriba con un giro
      const b = espera.b; cancelaEspera();
      if (e && e.type === 'pointerup') {
        M.Body.setVelocity(b, { x: (Math.random() - .5) * 8, y: -14 - Math.random() * 6 });
        M.Body.setAngularVelocity(b, (Math.random() - .5) * .3);
        despierta();
      }
      return;
    }
    if (!agarre) return;
    agarre.bodyB.frictionAir = .014;
    M.Composite.remove(motor.world, agarre); agarre = null;
    caja.classList.remove('arrastrando'); despierta();
  };
  caja.addEventListener('pointerup', suelta); caja.addEventListener('pointercancel', suelta);

  let anchoPrevio = innerWidth, esperaResize = 0;
  addEventListener('resize', () => {
    clearTimeout(esperaResize);
    esperaResize = setTimeout(() => {
      if (innerWidth === anchoPrevio) return;
      anchoPrevio = innerWidth;
      if (M && M.Engine) monta(true); else { medir(); quietas(); }
    }, 200);
  });
})();
