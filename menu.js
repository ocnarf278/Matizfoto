// Menú principal: abre y cierra el menú ☰ en celular.
document.querySelectorAll('.site-nav').forEach(function (nav) {
  var btn = nav.querySelector('.menu-btn');
  if (!btn) return;
  function cerrar() {
    nav.classList.remove('abierto');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Abrir menú');
  }
  btn.addEventListener('click', function () {
    var abierto = nav.classList.toggle('abierto');
    btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    btn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });
  nav.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', cerrar); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) cerrar(); });
});
