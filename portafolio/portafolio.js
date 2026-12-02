/* =========================================================
   Matiz Fotografía — Portafolio de bodas
   - Visor de fotos a pantalla completa (sin botón de descarga)
   - Protección básica contra guardar imágenes
   - Aparición suave al hacer scroll
   No necesita librerías externas.
   ========================================================= */
(() => {
  /* ---------- Protección básica ---------- */
  // Bloquea el clic derecho y el arrastre sobre las fotos.
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('img, .lb')) e.preventDefault();
  });
  document.addEventListener('dragstart', (e) => {
    if (e.target.tagName === 'IMG') e.preventDefault();
  });

  /* ---------- Aparición suave ---------- */
  const animables = document.querySelectorAll('.r');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    animables.forEach((el) => obs.observe(el));
  } else {
    animables.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Visor de fotos ---------- */
  // Toma todas las fotos que se pueden ampliar: las del mosaico y las fotos anchas.
  const figuras = [...document.querySelectorAll('.galeria figure, .foto-ancha')];
  if (!figuras.length) return;

  const fotos = figuras.map((fig) => {
    const img = fig.querySelector('img');
    return { src: fig.dataset.full || img.getAttribute('src'), alt: img.alt || '' };
  });

  const lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Visor de fotos');
  lb.innerHTML = `
    <img alt="">
    <button class="cerrar" aria-label="Cerrar">&times;</button>
    <button class="anterior" aria-label="Foto anterior">&#8249;</button>
    <button class="siguiente" aria-label="Foto siguiente">&#8250;</button>
    <div class="contador"></div>`;
  document.body.appendChild(lb);

  const imgLb = lb.querySelector('img');
  const contador = lb.querySelector('.contador');
  let actual = 0;
  let ultimoFoco = null;

  const precargar = (i) => { const im = new Image(); im.src = fotos[(i + fotos.length) % fotos.length].src; };

  function mostrar(i) {
    actual = (i + fotos.length) % fotos.length;
    imgLb.classList.add('cargando');
    const f = fotos[actual];
    const temp = new Image();
    temp.onload = () => { imgLb.src = f.src; imgLb.alt = f.alt; imgLb.classList.remove('cargando'); };
    temp.src = f.src;
    contador.textContent = `${actual + 1} / ${fotos.length}`;
    precargar(actual + 1);
    precargar(actual - 1);
  }

  function abrir(i) {
    ultimoFoco = document.activeElement;
    mostrar(i);
    lb.classList.add('abierto');
    document.body.classList.add('sin-scroll');
    lb.querySelector('.cerrar').focus();
  }

  function cerrar() {
    lb.classList.remove('abierto');
    document.body.classList.remove('sin-scroll');
    if (ultimoFoco) ultimoFoco.focus();
  }

  figuras.forEach((fig, i) => {
    fig.tabIndex = 0;
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', 'Ver foto en grande');
    fig.addEventListener('click', () => abrir(i));
    fig.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(i); }
    });
  });

  lb.querySelector('.cerrar').addEventListener('click', cerrar);
  lb.querySelector('.anterior').addEventListener('click', (e) => { e.stopPropagation(); mostrar(actual - 1); });
  lb.querySelector('.siguiente').addEventListener('click', (e) => { e.stopPropagation(); mostrar(actual + 1); });
  lb.addEventListener('click', (e) => { if (e.target === lb) cerrar(); });

  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('abierto')) return;
    if (e.key === 'Escape') cerrar();
    if (e.key === 'ArrowRight') mostrar(actual + 1);
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
  });

  // Deslizar con el dedo en el celular
  let inicioX = null;
  lb.addEventListener('touchstart', (e) => { inicioX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (inicioX === null) return;
    const dx = e.changedTouches[0].clientX - inicioX;
    if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
    inicioX = null;
  });
})();
