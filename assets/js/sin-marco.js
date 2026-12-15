// Ean: las páginas de cuenta (borrar la cuenta, nueva contraseña) no se dejan meter en un marco de otra web
// (clickjacking). GitHub Pages no deja mandar la cabecera que lo impide, así que se hace aquí: se carga en el
// <head>, antes de pintar nada; si la página está enmarcada, no se enseña y se intenta abrir fuera del marco.
if (window.top !== window.self) {
  document.documentElement.style.display = 'none';
  try { window.top.location.replace(window.self.location.href); } catch (e) { /* el marco no deja: queda en blanco */ }
}
