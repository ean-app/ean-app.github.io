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
  function nevera(baldas, conCaras) {
    return `<div class="ap-nevera"><div class="ap-nv-dentro">
      <img class="vn-cuerpo" src="${IMG}nevera/cuerpo.svg" alt="" draggable="false">
      <span class="ap-cerrar">${ic(ICONO.x)}${N('Cerrar', 'Close')}</span>
      ${baldas.map(b => `<div class="nv-balda" style="--y:${b.y}">${b.items.map((p, i) => tarjeta(p, i, conCaras)).join('')}</div>
        <span class="nv-nombre" style="--y:${b.y}"><span>${b.nombre}</span></span>
        ${b.de ? `<div class="ap-espacio" style="--y:${b.y};--color:${GENTE[b.de].color}"><img src="${IMG + GENTE[b.de].barri}" alt=""><b>${GENTE[b.de].nombre}</b></div>` : ''}`).join('')}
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
    new IntersectionObserver(([en]) => escena.visible && escena.visible(en.isIntersecting, api), { threshold: .55 }).observe(raiz);
  }

  // ---------- escena 1: el aviso de caducidad ----------
  const YOGUR = { id: 'yogur', nombre: N('Yogur griego', 'Greek yoghurt'), largo: N('Yogur griego natural', 'Natural Greek yoghurt'), foto: 'yogur', dias: 1 };
  const aviso = {
    llegado: false, t: 0,
    inicio(api, otraVez) {
      this.llegado = false; clearTimeout(this.t);
      api.ve(`<div class="ap-bloqueo">${estado(true)}
        <div class="ap-hora"><b>9:41</b><span>${N('martes, 15 de diciembre', 'Tuesday, 15 December')}</span></div>
        <div class="ap-noti" hidden>
          <div class="ap-noti-cab"><i class="ap-noti-ic"></i><b>Ean</b><span>${N('ahora', 'now')}</span></div>
          <div class="ap-noti-cuerpo"><div><b>${N('Yogur griego caduca mañana', 'Greek yoghurt expires tomorrow')}</b><span>${N('Abre y te propongo algo con lo que tienes en la nevera.', 'Open it and I will suggest something with what is in your fridge.')}</span></div><img src="${IMG}barri-none.png" alt=""></div>
          <div class="ap-noti-acc"><button type="button" data-ir="cocina">${N('¿Qué cocino?', 'What can I cook?')}</button><button type="button" data-ir="nevera">${N('Ver la nevera', 'See the fridge')}</button></div>
        </div>
        <i class="ap-gesto clara"></i></div>`);
      if (otraVez) this.llega(api);
    },
    visible(si, api) { if (si && !this.llegado) { clearTimeout(this.t); this.t = setTimeout(() => this.llega(api), quieto ? 0 : 900); } },
    llega(api) {
      const n = document.querySelector('[data-app="aviso"] .ap-noti'); if (!n) return;
      this.llegado = true; n.hidden = false;
      const m = n.closest('.movil'); m.classList.remove('vibra'); void m.offsetWidth; if (!quieto) m.classList.add('vibra');
    },
    toque(e, api) {
      const ir = e.target.closest('[data-ir]'); if (!ir) return;
      api.tocado();
      if (ir.dataset.ir === 'cocina') {
        api.ve(`${estado()}<div class="ap-cocinando"><img src="${IMG}barri_cocinando.webp" alt=""><b>${N('Cocinando', 'Cooking')}<i>.</i><i>.</i><i>.</i></b></div>`, 'fundido');
        clearTimeout(this.t); this.t = setTimeout(() => this.receta(api), quieto ? 300 : 2600);
      } else if (ir.dataset.ir === 'nevera') {
        const p = { ...YOGUR, foco: true };
        api.ve(`${estado()}${cabNevera(false)}${nevera([
          { y: 269.85, nombre: N('Frutas y verduras', 'Fruit and veg'), items: [
            { id: 'tomate', nombre: N('Tomates', 'Tomatoes'), foto: 'tomate', dias: 5 },
            { id: 'lechuga', nombre: N('Lechuga', 'Lettuce'), foto: 'lechuga', dias: 3 },
            { id: 'manzana', nombre: N('Manzanas', 'Apples'), foto: 'manzana', dias: 6 }] },
          { y: 761.08, nombre: N('Lácteos', 'Dairy'), items: [
            { id: 'leche', nombre: N('Leche', 'Milk'), foto: 'leche', dias: 9 }, p,
            { id: 'queso', nombre: N('Queso', 'Cheese'), foto: 'queso', dias: 12 }] }], false)}${barra('nevera')}`, 'fundido');
        setTimeout(() => api.capa(ficha(YOGUR)), quieto ? 0 : 700);
      } else if (ir.dataset.ir === 'bloqueo') this.inicio(api, true);
    },
    receta(api) {
      const fila = (ok, nombre, cant, medida) => `<tr><td><span class="${ok ? 'si' : 'no'}">${ic(ok ? ICONO.tick : ICONO.x)}</span>${nombre}</td><td><b>${cant}</b><small>${medida}</small></td></tr>`;
      api.ve(`<div class="ap-receta">
        <div class="ap-foto"><img src="${IMG}receta-yogur.webp" alt=""><span class="ap-redondo">${ic(ICONO.atras)}</span><span class="ap-redondo der">${ic(ICONO.corazon)}</span></div>
        <h3>${N('Yogur con fruta y cereales', 'Yoghurt with fruit and cereal')}</h3>
        <div class="ap-porque"><img src="${IMG}barri_bip.webp" alt=""><p>${N('Aprovecha el yogur griego, que caduca mañana.', 'Use up the Greek yoghurt, it expires tomorrow.')}</p></div>
        <div class="ap-cifras"><span>${ic(ICONO.reloj)}<b>5 min</b><small>${N('Tiempo', 'Time')}</small></span><span>${ic(ICONO.nivel)}<b>${N('Fácil', 'Easy')}</b><small>${N('Dificultad', 'Difficulty')}</small></span><span>${ic(ICONO.gente)}<b>${N('2 personas', '2 people')}</b><small>${N('Raciones', 'Servings')}</small></span></div>
        <h4>${N('Ingredientes', 'Ingredients')}</h4>
        <table class="ap-tabla"><thead><tr><th>${N('Ingrediente', 'Ingredient')}</th><th>${N('Cantidad', 'Amount')}</th></tr></thead><tbody>
          ${fila(true, N('Yogur', 'Yoghurt'), '2', N('yogures de 125 g', '125 g pots'))}
          ${fila(true, N('Manzana u otra fruta', 'Apple or other fruit'), '180 g', N('1 manzana mediana', '1 medium apple'))}
          ${fila(false, N('Cereales o muesli', 'Cereal or muesli'), '40 g', N('2 puñados', '2 handfuls'))}
        </tbody></table>
        <div class="ap-pie"><span class="ap-btn ap-btn-1">${N('Ya la he cocinado', 'I have cooked it')}</span></div>
      </div>`, 'fundido');
    },
  };

  // ---------- escena 2: la casa compartida ----------
  const casa = {
    mia: false,
    datos() {
      return [
        { y: 269.85, nombre: N('Frutas y verduras', 'Fruit and veg'), de: this.mia ? 'lander' : null, items: [
          { id: 'tomate', nombre: N('Tomates', 'Tomatoes'), foto: 'tomate', dias: 5, de: 'lander' },
          { id: 'lechuga', nombre: N('Lechuga', 'Lettuce'), foto: 'lechuga', dias: 3, de: 'mikel' },
          { id: 'manzana', nombre: N('Manzanas', 'Apples'), foto: 'manzana', dias: 6, de: 'lander' }] },
        { y: 761.08, nombre: N('Lácteos', 'Dairy'), de: 'ane', items: [
          { id: 'leche', nombre: N('Leche', 'Milk'), largo: N('Leche entera', 'Whole milk'), foto: 'leche', dias: 9, de: 'ane' },
          { id: 'yogur', nombre: N('Yogur griego', 'Greek yoghurt'), largo: N('Yogur griego natural', 'Natural Greek yoghurt'), foto: 'yogur', dias: 2, de: 'ane' },
          { id: 'queso', nombre: N('Queso', 'Cheese'), largo: N('Queso semicurado', 'Semi-cured cheese'), foto: 'queso', dias: 12, de: 'ane',
            nota: { de: 'ane', texto: N('No te comas el queso, que es para el domingo.', "Don't eat the cheese, it's for Sunday.") } }] },
      ];
    },
    inicio(api) { this.mia = false; this.nevera(api); },
    nevera(api, como) { api.ve(`${estado()}${cabNevera(true)}${nevera(this.datos(), true)}${barra('nevera')}`, como); },
    casa(api) {
      const socio = (q, rol, corona) => `<li>${corona ? `<i class="ap-corona"></i>` : ''}<img src="${IMG + GENTE[q].cara}" alt=""><b>${GENTE[q].nombre}</b><small>${rol}</small></li>`;
      api.ve(`${estado()}<div class="ap-sub-cab"><button type="button" data-ir="nevera" aria-label="${N('Atrás', 'Back')}">${ic(ICONO.atras)}</button><h3>${N('Tu casa', 'Your home')}</h3></div>
        <p class="ap-sub">${N('Compartís nevera y armario. Lo que guarda cualquiera aparece en el móvil de los demás.', 'You share the fridge and cupboard. Whatever anyone puts away shows up on everyone else’s phone.')}</p>
        <p class="ap-rotulo">${N('Quién vive aquí', 'Who lives here')}</p>
        <ul class="ap-socios">${socio('lander', N('Tú', 'You'))}${socio('ane', N('Su casa', 'Her home'), true)}${socio('mikel', N('Contigo', 'With you'))}</ul>
        <p class="ap-rotulo">${N('Tu espacio', 'Your space')}</p>
        <p class="ap-texto">${this.mia ? N('Tu balda en la nevera: Frutas y verduras. Los demás la ven con tu cara y tu color.', 'Your fridge shelf: Fruit and veg. Everyone else sees it with your face and colour.')
          : N('Puedes reservarte una balda en la nevera y otra en el armario. Los demás las verán con tu cara y tu color, y lo que guarden ellos no caerá dentro.', 'You can keep a shelf in the fridge and another in the cupboard. Everyone else will see them with your face and colour, and what they put away won’t land there.')}</p>
        <button type="button" class="ap-btn ap-btn-2 ap-ancho" data-ir="${this.mia ? 'nevera' : 'reservar'}">${this.mia ? N('Ver mi balda', 'See my shelf') : N('Reservar mis baldas', 'Keep my shelves')}</button>
        <p class="ap-rotulo">${N('Invitar', 'Invite')}</p>
        <span class="ap-btn ap-btn-1 ap-ancho">${N('Compartir mi casa', 'Share my home')}</span>
        ${barra('nevera')}`, 'lado');
    },
    toque(e, api) {
      const ir = e.target.closest('[data-ir]'), h = e.target.closest('[data-p]');
      if (ir) {
        api.tocado();
        if (ir.dataset.ir === 'casa') this.casa(api);
        else if (ir.dataset.ir === 'nevera') this.nevera(api, 'vuelve');
        else if (ir.dataset.ir === 'reservar') {
          this.mia = true; this.nevera(api, 'vuelve');
          setTimeout(() => api.dice(N('Frutas y verduras es tu balda. Ane y Mikel la ven con tu cara.', 'Fruit and veg is your shelf. Ane and Mikel see it with your face.')), quieto ? 0 : 450);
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
  };

  apps.forEach(a => motor(a.closest('.movil'), a.dataset.app === 'aviso' ? aviso : casa));
})();
