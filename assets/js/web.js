// Ean, lo común de todas las páginas: el menú de idioma se cierra al tocar fuera o con Escape.
document.querySelectorAll('details.idioma').forEach(menu => {
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
});

// Al pasar por el logotipo de la barra, Ean se forma como al abrir la app: la
// animación entera se juega aunque el ratón se vaya antes de que acabe.
(() => {
  const logo = document.querySelector('.barra .logo');
  if (!logo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  logo.addEventListener('mouseenter', () => {
    if (logo.classList.contains('formando')) return;
    logo.classList.add('formando');
    setTimeout(() => logo.classList.remove('formando'), 1000);
  });
})();
