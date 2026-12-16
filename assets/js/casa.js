// ===== Ean · casa.js — la casa compartida, para probarla (16/12)
//
// La hermana de Lander: "mucho texto". La sección de compartir eran cuatro pestañas con su explicación; ahora son
// dos móviles de la misma casa (el tuyo y el de Ane) con la MISMA lista de la compra, como en la app (la nota de
// Keep: casilla, foto, nombre y la cara de quien lo apuntó si no eres tú). Lo que tachas o apuntas en uno llega al
// otro un momento después, con el aviso negro de la app dentro de su pantalla. Si nadie toca nada, Ane tacha algo
// ella sola una vez, para que se vea que funciona en los dos sentidos.
(() => {
  const raiz = document.querySelector('[data-casa]');
  if (!raiz) return;
  const EN = document.documentElement.lang === 'en';
  const N = (es, en) => EN ? en : es;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = n => `${EN ? '../' : ''}assets/img/${n}`;
  const GENTE = {
    yo: { nombre: 'Lander', cara: img('cara-lander.webp') },
    ane: { nombre: 'Ane', cara: img('cara-ane.webp') },
  };
  const otro = q => q === 'yo' ? 'ane' : 'yo';
  const INICIAL = [
    { id: 'leche', nombre: N('Leche entera', 'Whole milk'), foto: 'leche', de: 'yo', hecho: false },
    { id: 'huevos', nombre: N('Huevos', 'Eggs'), foto: 'huevos', de: 'ane', hecho: false },
    { id: 'tomate', nombre: N('Tomates', 'Tomatoes'), foto: 'tomate', de: 'yo', hecho: false },
    { id: 'yogur', nombre: N('Yogur griego', 'Greek yoghurt'), foto: 'yogur', de: 'ane', hecho: false },
  ];
  // lo que cada uno tiene a mano para apuntar (un toque y entra en la lista de los dos)
  const SUGIERE = {
    yo: [{ id: 'queso', nombre: N('Queso', 'Cheese'), foto: 'queso' }, { id: 'manzana', nombre: N('Manzanas', 'Apples'), foto: 'manzana' }],
    ane: [{ id: 'lechuga', nombre: N('Lechuga', 'Lettuce'), foto: 'lechuga' }],
  };
  const RETARDO = quieto ? 0 : 650;                     // lo que tarda en llegar al otro móvil

  // cada móvil tiene su copia: así se ve que el cambio VIAJA de uno a otro
  let copias, sugeridas, tocado = false;
  const reinicia = () => {
    copias = { yo: INICIAL.map(p => ({ ...p })), ane: INICIAL.map(p => ({ ...p })) };
    sugeridas = { yo: SUGIERE.yo.map(p => ({ ...p })), ane: SUGIERE.ane.map(p => ({ ...p })) };
  };
  reinicia();
  const reiniciar = raiz.closest('section').querySelector('.nv-reiniciar');

  const moviles = {};
  raiz.querySelectorAll('.dm-movil').forEach(m => {
    const q = m.dataset.quien, pant = m.querySelector('.dm-pantalla');
    pant.innerHTML = `
      <div class="dm-estado"><span>9:41</span><i></i></div>
      <div class="dm-cab"><b>Mercadona</b><span class="dm-caras"><img src="${GENTE.yo.cara}" alt=""><img src="${GENTE.ane.cara}" alt=""></span></div>
      <ul class="dm-lista"></ul>
      <p class="dm-rotulo">${N('Apuntar', 'Add')}</p>
      <div class="dm-chips"></div>
      <div class="dm-aviso" role="status"><img alt=""><span></span></div>`;
    moviles[q] = { lista: pant.querySelector('.dm-lista'), chips: pant.querySelector('.dm-chips'), aviso: pant.querySelector('.dm-aviso') };
  });

  function fila(q, p, nueva) {
    const quien = p.de !== q ? `<img class="dm-quien" src="${GENTE[p.de].cara}" alt="${N('Lo apuntó', 'Added by')} ${GENTE[p.de].nombre}">` : '';
    return `<li${nueva ? ' class="dm-llega"' : ''}><button type="button" data-id="${p.id}" aria-pressed="${p.hecho}"><i class="dm-casilla"></i><img src="${img('productos/' + p.foto + '.webp')}" alt=""><span>${p.nombre}</span>${quien}</button></li>`;
  }
  function pinta(q, llega) {
    const m = moviles[q];
    m.lista.innerHTML = copias[q].map(p => fila(q, p, p.id === llega)).join('');
    m.chips.innerHTML = sugeridas[q].map(p => `<button type="button" class="dm-chip" data-sug="${p.id}"><b>+</b>${p.nombre}</button>`).join('')
      || `<span class="dm-nada">${N('Ya está todo apuntado', 'Everything is on the list')}</span>`;
  }

  const avisoT = {};
  function avisa(q, de, texto) {
    const a = moviles[q].aviso;
    a.querySelector('img').src = GENTE[de].cara;
    a.querySelector('span').textContent = texto;
    a.classList.remove('visible'); void a.offsetWidth; a.classList.add('visible');
    clearTimeout(avisoT[q]); avisoT[q] = setTimeout(() => a.classList.remove('visible'), 2600);
  }

  function tacha(q, id) {
    const p = copias[q].find(x => x.id === id); if (!p) return;
    p.hecho = !p.hecho; pinta(q);
    const hecho = p.hecho, o = otro(q), nombre = GENTE[q].nombre;
    setTimeout(() => {
      const r = copias[o].find(x => x.id === id); if (!r) return;
      r.hecho = hecho; pinta(o, id);
      avisa(o, q, hecho ? N(`${nombre} ha tachado ${p.nombre.toLowerCase()}`, `${nombre} ticked off ${p.nombre.toLowerCase()}`)
                        : N(`${nombre} ha vuelto a poner ${p.nombre.toLowerCase()}`, `${nombre} put back ${p.nombre.toLowerCase()}`));
    }, RETARDO);
  }
  function apunta(q, id) {
    const i = sugeridas[q].findIndex(x => x.id === id); if (i < 0) return;
    const [s] = sugeridas[q].splice(i, 1);
    const p = { ...s, de: q, hecho: false };
    copias[q].push({ ...p }); pinta(q, p.id);
    const o = otro(q);
    setTimeout(() => {
      copias[o].push({ ...p }); pinta(o, p.id);
      avisa(o, q, N(`${GENTE[q].nombre} ha apuntado ${p.nombre.toLowerCase()}`, `${GENTE[q].nombre} added ${p.nombre.toLowerCase()}`));
    }, RETARDO);
  }

  raiz.addEventListener('click', e => {
    const m = e.target.closest('.dm-movil'); if (!m) return;
    const q = m.dataset.quien, f = e.target.closest('[data-id]'), c = e.target.closest('[data-sug]');
    if (!f && !c) return;
    tocado = true; if (reiniciar) reiniciar.hidden = false;
    if (f) tacha(q, f.dataset.id); else apunta(q, c.dataset.sug);
  });
  if (reiniciar) reiniciar.addEventListener('click', () => { reinicia(); pinta('yo'); pinta('ane'); reiniciar.hidden = true; });

  pinta('yo'); pinta('ane');

  // si nadie toca nada, Ane tacha los huevos ella sola (una vez): lo ves llegar a tu móvil
  let solo = 0;
  new IntersectionObserver(([en]) => {
    clearTimeout(solo);
    if (en.isIntersecting && !tocado && !raiz.dataset.solo) solo = setTimeout(() => {
      if (tocado) return; raiz.dataset.solo = '1'; tacha('ane', 'huevos');
    }, 2600);
  }, { threshold: .6 }).observe(raiz);
})();
