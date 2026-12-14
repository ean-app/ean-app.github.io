// Ean, lo común de todas las páginas: el menú de idioma se cierra al tocar fuera o con Escape.
document.querySelectorAll('details.idioma').forEach(menu => {
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
});

// Al pasar por el logotipo de la barra, Ean se forma como al abrir la app
// (los palos que caen, del vídeo del autor). El WebP animado se baja una vez y
// cada pasada estrena una dirección blob: así la animación empieza de cero.
(() => {
  const logo = document.querySelector('.barra .logo img');
  if (!logo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fija = logo.src, url = new URL('ean_inicio_negro.webp', fija).href;
  let datos = null, sonando = false;
  fetch(url).then(r => r.ok ? r.blob() : null).then(b => { datos = b; }).catch(() => {});
  logo.closest('a').addEventListener('mouseenter', () => {
    if (!datos || sonando) return;
    sonando = true;
    const blob = URL.createObjectURL(datos);
    logo.src = blob;
    setTimeout(() => { logo.src = fija; URL.revokeObjectURL(blob); sonando = false; }, 1600);
  });
})();
