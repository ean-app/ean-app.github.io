// ===== Ean · app-movil.js — dos trozos de la app, escritos en código, dentro del móvil de la web (16/12)
//
// Lander: "no te inventes diseños; dentro del móvil tiene que ir nuestra interfaz definitiva", y "no tiene por qué ser
// un vídeo: tienes el código, que sea pura programación de la app". Así que esto NO son capturas ni grabaciones: son
// las pantallas de la app rehechas en HTML con sus medidas en dp (1 dp = el ancho de la pantalla / 412, el ancho del
// Pixel), sus textos de strings.xml, sus colores (Color.kt, SpaceColor, NoteColor) y el mismo dibujo de la nevera
// (nevera_cuerpo.svg con las coordenadas de ShelfCoordinates). Dos escenas:
//   · "aviso": llega el aviso de caducidad (ExpiryReminderWorker) a la pantalla de bloqueo. "¿Qué cocino?" pasa por
//     Barri cocinando (BarriCookingScreen) y abre la receta (RecipeDetailScreen); "Ver la nevera" abre el yogur.
//   · "casa": la nevera de una casa compartida: la balda reservada de Ane (SpaceFrame), la cara de quien guardó cada
//     cosa (ShelfMiniCard), la nota del queso (PantryNoteBadge), "Tu casa" (HouseholdScreen) y reservar tu balda.
(() => {
  const apps = document.querySelectorAll('[data-app]');
  if (!apps.length) return;
  const EN = document.documentElement.lang === 'en';
  const N = (es, en) => EN ? en : es;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = (EN ? '../' : '') + 'assets/img/';

  // ---------- piezas comunes ----------
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${d}</svg>`;
  const ICONO = {
    casa: '<path d="M3 10l9-7.5 9 7.5v11H3zM9.5 21v-8h5v8"/>',                       // EanStraightIcons.House
    nevera: '<path d="M5 2h14v20H5zM5 10h14M15 7v6"/>',                               // .Refrigerator
    gorro: '<path d="M18 21v-6.35c0-.46.32-.84.73-1.04a4 4 0 0 0-2.13-7.59 5 5 0 0 0-9.19 0 4 4 0 0 0-2.13 7.59c.41.2.73.59.73 1.04V21zM6 17h12"/>',
    yo: '<path d="M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM19 21v-6H5v6"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    lupa: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    atras: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    reloj: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    nivel: '<path d="M12 14l4-4M3.34 19a10 10 0 1 1 17.32 0"/>',
    gente: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    tick: '<path d="M4 12l5 5L20 6"/>',
    corazon: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z"/>',
  };
  const estado = oscura => `<div class="ap-estado${oscura ? ' clara' : ''}"><span>9:41</span><span class="ap-estado-ic"><b>5G</b><i class="ap-señal"><i></i><i></i><i></i><i></i></i><i class="ap-bat"></i></span></div>`;
  const barra = activa => `<nav class="ap-barra">${[['casa', 'Home', 'Home'], ['nevera', 'Nevera', 'Fridge'], ['gorro', 'Recetas', 'Recipes'], ['yo', 'Perfil', 'Profile']]
    .map(([i, es, en]) => `<span class="${i === activa ? 'activa' : ''}">${ic(ICONO[i])}<b>${N(es, en)}</b></span>`).join('')}<i class="ap-gesto"></i></nav>`;

  // ---------- la nevera, abierta: el cuerpo del SVG con dos baldas, como en la pantalla de la app ----------
  const GENTE = {
    lander: { nombre: 'Lander', cara: 'cara-lander.webp', barri: 'barri-chef.png', color: '#2F6FED' },   // AZUL
    ane: { nombre: 'Ane', cara: 'cara-ane.webp', barri: 'barri-mermaid.png', color: '#E0429B' },         // ROSA
    mikel: { nombre: 'Mikel', cara: 'cara-mikel.webp', barri: 'barri-headphones.png', color: '#7B3FE4' },
  };
  const chip = d => d <= 1 ? 'rojo' : d <= 3 ? 'ambar' : 'verde';
  function tarjeta(p, i, conCaras) {
    const cara = conCaras && p.de && p.de !== 'lander' ? `<img class="ap-cara" src="${IMG + GENTE[p.de].cara}" alt="">` : '';
    const nota = p.nota ? `<span class="ap-postit" aria-hidden="true"><i></i><i></i><i></i></span>` : '';
    return `<button type="button" class="nv-hueco ap-hueco" style="--c:${i % 3};--f:${Math.floor(i / 3)}" data-p="${p.id}" aria-label="${p.nombre}">
      <span class="nv-card${p.dias <= 1 ? ' rojo' : ''}${p.foco ? ' ap-foco' : ''}"><img src="${IMG}productos/${p.foto}.webp" alt=""><span class="nv-chip ${chip(p.dias)}">${p.dias}d</span><span class="nv-nom">${p.nombre}</span></span>${cara}${nota}</button>`;
  }
  // la app parte el cuerpo bajo la segunda balda (BODY_CUT_Y) y repite debajo la balda con su canto; aquí igual:
  // el SVG hasta el final de la segunda balda y copias del tramo [fin de la 1ª, fin de la 2ª], un paso más abajo cada una
  const PASO = 491.23, FIN1 = 638.02, FIN2 = 1129.25;
  const Y_BALDA = k => 269.85 + k * PASO;
  function cuerpo(n) {
    const tramos = [`<div class="ap-tramo" style="--t0:0;--h:${FIN2};--s:0"><img src="${IMG}nevera/cuerpo.svg" alt="" draggable="false"></div>`];
    for (let k = 0; k < Math.max(0, n - 2) + 1; k++) tramos.push(`<div class="ap-tramo" style="--t0:${FIN2 + k * PASO};--h:${PASO};--s:${FIN1}"><img src="${IMG}nevera/cuerpo.svg" alt="" draggable="false"></div>`);
    return tramos.join('');
  }
  function nevera(baldas, conCaras, bajada) {
    return `<div class="ap-nevera"><div class="ap-nv-dentro" style="--bajada:${bajada || 0}">
      ${cuerpo(baldas.length)}
      ${bajada ? '' : `<span class="ap-cerrar">${ic(ICONO.x)}${N('Cerrar', 'Close')}</span>`}
      ${baldas.map((b, k) => { const y = Y_BALDA(k); return `<div class="nv-balda" style="--y:${y}">${b.items.map((p, i) => tarjeta(p, i, conCaras)).join('')}</div>
        <span class="nv-nombre" style="--y:${y}"><span>${b.nombre}</span></span>
        ${b.de ? `<div class="ap-espacio" style="--y:${y};--color:${b.color || GENTE[b.de].color}"><img src="${IMG + GENTE[b.de].barri}" alt=""><b>${GENTE[b.de].nombre}</b></div>` : ''}`; }).join('')}
    </div></div>`;
  }
  const cabNevera = caras => `<div class="ap-cab">
      <h3>${N('Nevera virtual', 'Virtual fridge')}</h3>
      <span class="ap-iconos">${caras ? `<button type="button" class="ap-caras" data-ir="casa" aria-label="${N('Tu casa', 'Your home')}"><img src="${IMG}cara-ane.webp" alt=""><img src="${IMG}cara-mikel.webp" alt=""></button>` : ic(ICONO.gente)}${ic(ICONO.mas)}${ic(ICONO.info)}</span>
    </div>
    <p class="ap-sub">${N('Pulsa una puerta para ver lo que hay dentro. Desliza para cambiar entre nevera y armario.', 'Tap a door to see what is inside. Swipe to switch between fridge and cupboard.')}</p>
    <div class="ap-buscar">${ic(ICONO.lupa)}<span>${N('Busca un alimento…', 'Search for food…')}</span></div>
    <div class="ap-pestanas"><b>${N('Nevera', 'Fridge')}</b><span>${N('Armario', 'Cupboard')}</span></div>`;

  // la ficha del alimento (PantryItemSheet), resumida: foto, nombre, caducidad y quién lo guardó
  function ficha(p) {
    const quien = p.de ? (p.de === 'lander' ? N('Lo guardaste tú', 'You put it here') : N(`Lo guardó ${GENTE[p.de].nombre}`, `${GENTE[p.de].nombre} put it here`)) : '';
    const cuando = p.dias <= 0 ? N('Caduca hoy', 'Expires today') : p.dias === 1 ? N('Caduca mañana', 'Expires tomorrow') : N(`Caduca en ${p.dias} días`, `Expires in ${p.dias} days`);
    return `<div class="ap-velo" data-cierra></div><div class="ap-hoja"><i class="ap-asa"></i>
      <div class="ap-hoja-cab"><span class="ap-thumb"><img src="${IMG}productos/${p.foto}.webp" alt=""></span><div><b>${p.largo || p.nombre}</b><span class="ap-cuando ${chip(p.dias)}">${cuando}</span></div></div>
      ${quien ? `<div class="ap-fila">${p.de ? `<img src="${IMG + GENTE[p.de].cara}" alt="">` : ''}<span>${quien}</span></div>` : ''}
      ${p.nota ? `<div class="ap-fila ap-fila-nota"><span class="ap-postit"><i></i><i></i><i></i></span><span>${N('Leer la nota', 'Read the note')}</span></div>` : ''}
      <div class="ap-acciones"><span class="ap-btn ap-btn-1">${N('Lo he usado', 'I used it')}</span><span class="ap-btn ap-btn-2">${N('Congelar', 'Freeze')}</span></div>
    </div>`;
  }
  const notaGrande = p => `<div class="ap-velo" data-cierra></div><div class="ap-nota" data-cierra><p>${p.nota.texto}</p><span><img src="${IMG + GENTE[p.nota.de].cara}" alt="">${N(`De ${GENTE[p.nota.de].nombre}`, `From ${GENTE[p.nota.de].nombre}`)}</span></div>`;

  // ---------- motor pequeño: una pantalla a la vista y, encima, una capa (ficha, nota, aviso negro) ----------
  function motor(raiz, escena) {
    const ap = raiz.querySelector('[data-app]');
    const sec = raiz.closest('section');
    const reiniciar = sec.querySelector('.nv-reiniciar');
    let snackT = 0;
    const api = {
      ve(html, como) {
        const nueva = document.createElement('div');
        nueva.className = 'ap-pantalla' + (como ? ' entra-' + como : '');
        nueva.innerHTML = html;
        const vieja = ap.querySelector('.ap-pantalla');
        ap.appendChild(nueva);
        if (vieja) { if (quieto || !como) vieja.remove(); else setTimeout(() => vieja.remove(), 320); }
        api.capa(null);
        return nueva;
      },
      capa(html) {
        let c = ap.querySelector('.ap-capa');
        if (!html) { if (c) { c.classList.add('sale'); setTimeout(() => c.remove(), quieto ? 0 : 200); } return; }
        if (c) c.remove();
        c = document.createElement('div'); c.className = 'ap-capa'; c.innerHTML = html; ap.appendChild(c);
      },
      dice(txt) {
        let s = ap.querySelector('.ap-snack');
        if (!s) { s = document.createElement('div'); s.className = 'ap-snack'; s.setAttribute('role', 'status'); ap.appendChild(s); }
        s.textContent = txt; s.classList.remove('visible'); void s.offsetWidth; s.classList.add('visible');
        clearTimeout(snackT); snackT = setTimeout(() => s.classList.remove('visible'), 3000);
      },
      tocado() { if (reiniciar) reiniciar.hidden = false; },
    };
    ap.addEventListener('click', e => {
      if (e.target.closest('[data-cierra]')) { api.capa(null); return; }
      escena.toque(e, api);
    });
    if (reiniciar) reiniciar.addEventListener('click', () => { reiniciar.hidden = true; escena.inicio(api, true); });
    escena.inicio(api);
    // el móvil del aviso es enorme y casi todo queda recortado: ahí se mira el recorte, no el móvil
    new IntersectionObserver(([en]) => escena.visible && escena.visible(en.isIntersecting, api), { threshold: .55 }).observe(raiz.closest('.aviso-recorte') || raiz);
  }

  // ---------- escena 1: el aviso de caducidad, en la parte de arriba del móvil ----------
  // Detrás, la Home de la app (HomeScreen: saludo, "N productos necesitan tu atención", escanear). Los avisos bajan
  // como en Android: entran desde arriba, se quedan, suben y llega el siguiente. Textos de strings.xml (notif_expiry_*).
  const AVISOS = [
    { t: N('Yogur griego caduca mañana', 'Greek yoghurt expires tomorrow'), c: N('Abre y te propongo algo con lo que tienes en la nevera.', 'Open it and I will suggest something with what is in your fridge.') },
    { t: N('Leche entera caduca hoy', 'Whole milk expires today'), c: N('Abre y te propongo algo con lo que tienes en la nevera.', 'Open it and I will suggest something with what is in your fridge.') },
    { t: N('2 productos caducan pronto', '2 products expire soon'), c: N('Tomates y lechuga. Te propongo algo con lo que tienes.', 'Tomatoes and lettuce. I will suggest something with what you have.') },
  ];
  const aviso = {
    i: 0, t: 0, vivo: false,
    inicio(api) {
      api.ve(`${estado()}<div class="ap-home">
          <div class="ap-home-cab"><div><h3>${N('Hola, Lander', 'Hi, Lander')}</h3><p>${N('2 productos necesitan tu atención.', '2 products need your attention.')}</p></div><img src="${IMG}cara-lander.webp" alt=""></div>
          <div class="ap-home-cta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><path d="M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4M8 7v10M12 7v10M16 7v10"/></svg><div><b>${N('Escanear producto', 'Scan a product')}</b><span>${N('Añadir a la nevera', 'Add to the fridge')}</span></div></div>
          <h4>${N('Caduca pronto', 'Expiring soon')}</h4>
        </div>
        <div class="ap-noti" aria-live="polite"></div>`);
    },
    visible(si) { this.vivo = si; clearTimeout(this.t); if (si) this.t = setTimeout(() => this.baja(), quieto ? 0 : 700); },
    baja() {
      const n = document.querySelector('[data-app="aviso"] .ap-noti'); if (!n || !this.vivo) return;
      const a = AVISOS[this.i % AVISOS.length]; this.i++;
      n.innerHTML = `<div class="ap-noti-cab"><i class="ap-noti-ic"></i><b>Ean</b><span>${N('ahora', 'now')}</span></div>
        <div class="ap-noti-cuerpo"><div><b>${a.t}</b><span>${a.c}</span></div><img src="${IMG}barri-none.png" alt=""></div>
        <div class="ap-noti-acc"><span>${N('¿Qué cocino?', 'What can I cook?')}</span><span>${N('Ver la nevera', 'See the fridge')}</span></div>`;
      n.classList.remove('sube'); n.classList.add('baja');
      if (quieto) return;                                   // sin animaciones: el primero, quieto
      this.t = setTimeout(() => { n.classList.remove('baja'); n.classList.add('sube');
        this.t = setTimeout(() => this.baja(), 1400); }, 4200);
    },
    toque() {},
  };

  // ---------- escena 2: la casa compartida ----------
  // Los colores de espacio de la app (SpaceColor). Mikel tiene la balda 1 (morado) y Ane la 2 (rosa): los colores ya
  // cogidos no se ofrecen, como en la app. La 1 es de Mikel también para que ningún Barri tuyo quede pisando el logotipo.
  const COLORES = ['#00B56B', '#2F6FED', '#7B3FE4', '#E0429B', '#F2760C', '#11A8A8'];
  const casa = {
    mia: null, color: '#2F6FED',          // la balda que te has reservado (0..3) y su color
    elige: null, eligeColor: '#2F6FED',   // lo que se está eligiendo en el selector, antes de guardar
    datos() {
      const b = [
        { nombre: N('Frutas y verduras', 'Fruit and veg'), de: 'mikel', items: [
          { id: 'tomate', nombre: N('Tomates', 'Tomatoes'), foto: 'tomate', dias: 5, de: 'lander' },
          { id: 'lechuga', nombre: N('Lechuga', 'Lettuce'), foto: 'lechuga', dias: 3, de: 'mikel' },
          { id: 'manzana', nombre: N('Manzanas', 'Apples'), foto: 'manzana', dias: 6, de: 'lander' }] },
        { nombre: N('Lácteos', 'Dairy'), de: 'ane', items: [
          { id: 'leche', nombre: N('Leche', 'Milk'), largo: N('Leche entera', 'Whole milk'), foto: 'leche', dias: 9, de: 'ane' },
          { id: 'yogur', nombre: N('Yogur griego', 'Greek yoghurt'), largo: N('Yogur griego natural', 'Natural Greek yoghurt'), foto: 'yogur', dias: 2, de: 'ane' },
          { id: 'queso', nombre: N('Queso', 'Cheese'), largo: N('Queso semicurado', 'Semi-cured cheese'), foto: 'queso', dias: 12, de: 'ane',
            nota: { de: 'ane', texto: N('No te comas el queso, que es para el domingo.', "Don't eat the cheese, it's for Sunday.") } }] },
        { nombre: N('Huevos', 'Eggs'), items: [
          { id: 'huevos', nombre: N('Huevos', 'Eggs'), largo: N('Huevos camperos', 'Free-range eggs'), foto: 'huevos', dias: 14, de: 'lander' }] },
        { nombre: N('Sobras', 'Leftovers'), items: [
          { id: 'guisantes', nombre: N('Guisantes', 'Peas'), foto: 'guisantes', dias: 2, de: 'mikel' }] },
      ];
      if (this.mia !== null) Object.assign(b[this.mia], { de: 'lander', color: this.color });
      return b;
    },
    // cuánto se baja la nevera para que tu balda quede a la vista (y nunca pegada al logotipo de arriba)
    bajada() { return Math.max(645, this.mia === null ? 0 : Y_BALDA(this.mia) - 520); },
    inicio(api) { this.mia = null; this.color = '#2F6FED'; this.nevera(api); },
    nevera(api, como) { api.ve(`${estado()}${cabNevera(true)}${nevera(this.datos(), true, this.bajada())}${barra('nevera')}`, como); },
    casa(api, como) {
      const socio = (q, rol, corona) => `<li>${corona ? `<i class="ap-corona"></i>` : ''}<img src="${IMG + GENTE[q].cara}" alt=""><b>${GENTE[q].nombre}</b><small>${rol}</small></li>`;
      const tuya = this.mia === null ? '' : `<div class="ap-tuya"><i style="background:${this.color}">${this.mia + 1}</i><span>${N('Balda ' + (this.mia + 1) + ' de la nevera', 'Fridge shelf ' + (this.mia + 1))}</span></div>`;
      api.ve(`${estado()}<div class="ap-sub-cab"><button type="button" data-ir="nevera" aria-label="${N('Atrás', 'Back')}">${ic(ICONO.atras)}</button><h3>${N('Tu casa', 'Your home')}</h3></div>
        <p class="ap-sub">${N('Compartís nevera y armario. Lo que guarda cualquiera aparece en el móvil de los demás.', 'You share the fridge and cupboard. Whatever anyone puts away shows up on everyone else’s phone.')}</p>
        <p class="ap-rotulo">${N('Quién vive aquí', 'Who lives here')}</p>
        <ul class="ap-socios">${socio('lander', N('Tú', 'You'))}${socio('ane', N('Su casa', 'Her home'), true)}${socio('mikel', N('Contigo', 'With you'))}</ul>
        <p class="ap-rotulo">${N('Tu espacio', 'Your space')}</p>
        ${this.mia === null ? `<p class="ap-texto">${N('Puedes reservarte una balda en la nevera y otra en el armario. Los demás las verán con tu cara y tu color, y lo que guarden ellos no caerá dentro.', 'You can keep a shelf in the fridge and another in the cupboard. Everyone else will see them with your face and colour, and what they put away won’t land there.')}</p>` : tuya}
        <button type="button" class="ap-btn ap-btn-2 ap-ancho" data-ir="${this.mia === null ? 'elegir' : 'nevera'}">${this.mia === null ? N('Reservar mis baldas', 'Keep my shelves') : N('Ver mi balda', 'See my shelf')}</button>
        <p class="ap-rotulo">${N('Invitar', 'Invite')}</p>
        <span class="ap-btn ap-btn-1 ap-ancho">${N('Compartir mi casa', 'Share my home')}</span>
        ${barra('nevera')}`, como || 'lado');
    },
    // el selector de la app (SpacePicker): la nevera con sus baldas numeradas, la de Ane con su color y su cara,
    // los colores libres y el nombre. Tocar una balda la elige; otra vez, la suelta.
    elegir(api, como) {
      const n = 4, ancho = `calc(var(--d) * 372)`;
      const baldas = Array.from({ length: n }, (_, k) => {
        const dueno = k === 0 ? 'mikel' : k === 1 ? 'ane' : null, ane = !!dueno, esta = k === this.elige,
          color = dueno ? GENTE[dueno].color : esta ? this.eligeColor : '';
        return `<button type="button" class="ap-mapa-balda${ane ? ' ajena' : ''}${esta ? ' elegida' : ''}" style="--y:${Y_BALDA(k)};${color ? '--color:' + color : ''}" ${ane ? 'disabled' : `data-balda="${k}"`} aria-label="${N('Balda', 'Shelf')} ${k + 1}">
          <i>${k + 1}</i>${dueno ? `<img src="${IMG + GENTE[dueno].cara}" alt="">` : ''}</button>`;
      }).join('');
      const colores = COLORES.filter(c => c !== GENTE.ane.color && c !== GENTE.mikel.color).map(c => `<button type="button" class="ap-color${c === this.eligeColor ? ' si' : ''}" style="background:${c}" data-color="${c}" aria-label="${N('Color', 'Colour')}"></button>`).join('');
      api.ve(`${estado()}<div class="ap-picker">
          <h3>${N('Qué baldas quieres', 'Which shelves you want')}</h3>
          <p>${N('Una en la nevera y otra en el armario, si quieres. Toca para elegirla y otra vez para soltarla; las que ya tienen dueño salen con su color y su cara.', 'One in the fridge and one in the cupboard, if you like. Tap to pick it and again to let it go; the ones already taken show their colour and face.')}</p>
          <div class="ap-pestanas"><b>${N('Nevera', 'Fridge')}</b><span>${N('Armario', 'Cupboard')}</span></div>
          <div class="ap-mapa"><div class="ap-nevera ap-nevera-mapa" style="width:${ancho}"><div class="ap-nv-dentro" style="--bajada:0">${cuerpo(n)}${baldas}</div></div></div>
          <small>${N('De qué color', 'Which colour')}</small>
          <div class="ap-colores">${colores}</div>
          <small>${N('Con qué nombre', 'Which name')}</small>
          <div class="ap-campo">Lander</div>
          <button type="button" class="ap-btn ap-btn-1"${this.elige === null ? ' disabled' : ''} data-ir="guardar">${N('Guardar', 'Save')}</button>
          <button type="button" class="ap-btn ap-btn-3" data-ir="casa">${N('Cancelar', 'Cancel')}</button>
        </div>`, como || 'lado');
      // arranca enseñando tu balda (o la primera), no el techo de la nevera, como el ShelfMap de la app
      requestAnimationFrame(() => {
        const m = document.querySelector('[data-app="casa"] .ap-pantalla:last-child .ap-mapa') || document.querySelector('[data-app="casa"] .ap-mapa');
        if (m) m.scrollTop = m.clientWidth / 1016.81 * (Y_BALDA(this.elige === null ? 1 : this.elige) - 120);
      });
    },
    toque(e, api) {
      const ir = e.target.closest('[data-ir]'), h = e.target.closest('[data-p]');
      const balda = e.target.closest('[data-balda]'), color = e.target.closest('[data-color]');
      if (balda) { api.tocado(); const k = +balda.dataset.balda; this.elige = this.elige === k ? null : k; this.pintaSelector(); return; }
      if (color) { this.eligeColor = color.dataset.color; this.pintaSelector(); return; }
      if (ir) {
        api.tocado();
        const a = ir.dataset.ir;
        if (a === 'casa') this.casa(api, ir.closest('.ap-picker') ? 'vuelve' : 'lado');
        else if (a === 'nevera') this.nevera(api, 'vuelve');
        else if (a === 'elegir') { this.elige = this.mia; this.eligeColor = this.color; this.elegir(api); }
        else if (a === 'guardar' && this.elige !== null) {
          this.mia = this.elige; this.color = this.eligeColor; this.nevera(api, 'vuelve');
          const k = this.mia + 1;
          setTimeout(() => api.dice(N(`La balda ${k} es tuya. Ane y Mikel la ven con tu cara.`, `Shelf ${k} is yours. Ane and Mikel see it with your face.`)), quieto ? 0 : 450);
        }
        return;
      }
      if (h) {
        api.tocado();
        const p = this.datos().flatMap(b => b.items).find(x => x.id === h.dataset.p);
        if (e.target.closest('.ap-postit') && p.nota) api.capa(notaGrande(p)); else api.capa(ficha(p));
        return;
      }
      const leer = e.target.closest('.ap-fila-nota');
      if (leer) api.capa(notaGrande(this.datos()[1].items[2]));
    },
    // elegir balda o color cambia solo el selector, sin transición: se repinta en su sitio y el mapa no se mueve
    pintaSelector() {
      const raiz = document.querySelector('[data-app="casa"]'), mapa = raiz && raiz.querySelector('.ap-mapa');
      if (!mapa) return;
      const top = mapa.scrollTop;
      raiz.querySelectorAll('.ap-mapa-balda[data-balda]').forEach(el => {
        const k = +el.dataset.balda, esta = k === this.elige;
        el.classList.toggle('elegida', esta); el.style.setProperty('--color', esta ? this.eligeColor : '');
      });
      raiz.querySelectorAll('.ap-color').forEach(el => el.classList.toggle('si', el.dataset.color === this.eligeColor));
      raiz.querySelector('[data-ir="guardar"]').disabled = this.elige === null;
      mapa.scrollTop = top;
    },
  };

  apps.forEach(a => motor(a.closest('.movil'), a.dataset.app === 'aviso' ? aviso : casa));

  // ---------- el aviso, sin móvil ----------
  // Las notificaciones de ExpiryReminderWorker como las pinta Android: icono pequeño ic_stat_barri en el verde de
  // marca (setColor), Barri sobre menta como icono grande (barriTrayIcon) y las dos acciones. Textos de strings.xml
  // (notif_expiry_*). Bajan una detrás de otra hasta tres, apiladas como en la bandeja; se quitan deslizando y, si
  // quitas una, al rato llega otra.
  const pila = document.querySelector('[data-avisos]');
  if (pila) {
    // (antes llevaba la cara de Barri de ic_stat_barri; Lander quiere el icono de la app)
    const CARA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" fill-rule="evenodd" d="M4.97,1h14.07v17.59H4.97z M4.97,18.59h1.8v3.51h-1.8z M9.32,18.59h1.8v4.41h-1.8z M12.97,18.59h1.8v4.41h-1.8z M17.24,18.59h1.8v3.51h-1.8z M6.73,6.78h3.52v1.8H6.73z M13.77,6.78h3.51v1.8h-3.51z M6.77,11.25h1.48v4.66H6.77z M9.68,11.25h1.1v4.66H9.68z M11.49,11.25h1.48v4.66h-1.48z"/></svg>';
    const FLECHA = '<svg viewBox="0 0 24 24" fill="none" stroke="#1A1C19" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    const ABRE = N('Abre y te propongo algo con lo que tienes en la nevera.', 'Open it and I will suggest something with what is in your fridge.');
    const AVISOS = [
      { t: N('Yogur griego caduca mañana', 'Greek yoghurt expires tomorrow'), c: ABRE },
      { t: N('Leche entera caduca hoy', 'Whole milk expires today'), c: ABRE },
      { t: N('3 productos caducan pronto', '3 products expire soon'), c: N('Tomates, lechuga y queso. Te propongo algo con lo que tienes.', 'Tomatoes, lettuce and cheese. I will suggest something with what you have.') },
      { t: N('Pechuga de pollo caduca mañana', 'Chicken breast expires tomorrow'), c: ABRE },
    ];
    let siguiente = 0, vivo = false, reloj = 0;
    const tarjetas = () => [...pila.querySelectorAll('.nt:not(.fuera)')];
    // la de delante, siempre en el mismo sitio; las anteriores, detrás, 68 px más arriba cada una y algo más pequeñas
    const PASO = 68, BASE = PASO * 2;
    const coloca = () => tarjetas().forEach((n, i) => {
      n.style.top = (BASE - i * PASO) + 'px'; n.style.zIndex = String(10 - i);
      n.style.setProperty('--s', String(1 - i * 0.05)); n.style.setProperty('--b', String(1 - i * 0.025));
      n.classList.toggle('delante', i === 0);
      n.querySelector('.nt-cab span').textContent = i ? '· ' + (i + 1) + ' min' : N('· ahora', '· now');
    });
    const quita = (n, dx) => { n.classList.add('fuera'); n.style.translate = `${dx > 0 ? 120 : -120}% 0`; setTimeout(() => n.remove(), 450); coloca(); programa(2600); };
    function arrastrable(n) {
      let x0 = null, dx = 0;
      n.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; n.setPointerCapture(e.pointerId); n.classList.add('arrastra'); });
      n.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; n.style.translate = `${dx}px 0`; n.style.opacity = String(1 - Math.min(1, Math.abs(dx) / 320)); });
      const suelta = () => { if (x0 === null) return; x0 = null; n.classList.remove('arrastra');
        if (Math.abs(dx) > 90) quita(n, dx); else { n.style.translate = ''; n.style.opacity = ''; } };
      n.addEventListener('pointerup', suelta); n.addEventListener('pointercancel', suelta);
    }
    function llega() {
      if (!vivo || tarjetas().length >= 3) return;
      const a = AVISOS[siguiente++ % AVISOS.length];
      const n = document.createElement('div');
      n.className = 'nt' + (quieto ? '' : ' entra');
      n.innerHTML = `<div class="nt-cab"><img class="nt-ic" src="${IMG}icono-app.svg" alt=""><b>Ean</b><span></span><i class="nt-flecha">${FLECHA}</i></div>
        <div class="nt-cuerpo"><div><b>${a.t}</b><p>${a.c}</p></div><span class="nt-grande"><img src="${IMG}barri-none.png" alt=""></span></div>
        <div class="nt-acc"><span>${N('¿Qué cocino?', 'What can I cook?')}</span><span>${N('Ver la nevera', 'See the fridge')}</span></div>`;
      n.addEventListener('animationend', () => n.classList.remove('entra'), { once: true });
      pila.prepend(n); arrastrable(n); coloca();
      programa(3400);
    }
    function programa(ms) { clearTimeout(reloj); if (vivo) reloj = setTimeout(llega, quieto ? 0 : ms); }
    new IntersectionObserver(([en]) => { vivo = en.isIntersecting; if (vivo) programa(tarjetas().length ? 2600 : 500); else clearTimeout(reloj); }, { threshold: .4 }).observe(pila);
    addEventListener('resize', coloca);
  }
})();
