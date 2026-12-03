const products = [
  { name: 'Fogão industrial de 2 bocas', tag: 'Fogões', image: 'fogao-2-bocas.png' },
  { name: 'Copo Arno Alegro translúcido', tag: 'Copos para liquidificadores', image: 'copo-arno.png' },
  { name: 'Espalhadores para fogão', tag: 'Peças para fogões', image: 'espalhadores.png' },
  { name: 'Borrachas de vedação', tag: 'Peças para panelas', image: 'borrachas.png' },
  { name: 'Conexões e peças para gás', tag: 'Instalação de gás', image: 'conexoes.webp' }
];

const image = document.querySelector('#productImage');
const productName = document.querySelector('#productName');
const productTag = document.querySelector('#productTag');
const carousel = document.querySelector('.carousel');
const catalog = document.querySelector('.catalog');
const caption = document.querySelector('.caption');
const dots = document.querySelector('.dots');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let touchStart = null;
let autoplayTimer;

function syncAutoplay() {
  clearInterval(autoplayTimer);
  const paused = reducedMotion.matches || document.hidden || touchStart ||
    catalog.matches(':hover, :focus-within');
  caption.setAttribute('aria-live', paused ? 'polite' : 'off');
  if (!paused) {
    autoplayTimer = setInterval(() => renderProduct(current + 1), 1500);
  }
}

function renderProduct(index) {
  current = (index + products.length) % products.length;
  const product = products[current];
  image.src = 'assets/img/catalogo/' + product.image;
  image.alt = product.name;
  productName.textContent = product.name;
  productTag.textContent = product.tag;

  dots.querySelectorAll('button').forEach((dot, dotIndex) => {
    dot.setAttribute('aria-current', String(dotIndex === current));
  });
}

products.forEach((product, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', 'Ver ' + product.name);
  dot.addEventListener('click', () => renderProduct(index));
  dots.appendChild(dot);
});

document.querySelector('.prev').addEventListener('click', () => renderProduct(current - 1));
document.querySelector('.next').addEventListener('click', () => renderProduct(current + 1));

carousel.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    renderProduct(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});

carousel.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
  syncAutoplay();
}, { passive: true });

carousel.addEventListener('touchcancel', () => {
  touchStart = null;
  syncAutoplay();
});

carousel.addEventListener('touchend', event => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const horizontal = touch.clientX - touchStart.clientX;
  const vertical = touch.clientY - touchStart.clientY;
  touchStart = null;

  if (Math.abs(horizontal) > 45 && Math.abs(horizontal) > Math.abs(vertical)) {
    renderProduct(current + (horizontal < 0 ? 1 : -1));
  }
  syncAutoplay();
}, { passive: true });

catalog.addEventListener('mouseenter', syncAutoplay);
catalog.addEventListener('mouseleave', syncAutoplay);
catalog.addEventListener('focusin', syncAutoplay);
catalog.addEventListener('focusout', () => requestAnimationFrame(syncAutoplay));
document.addEventListener('visibilitychange', syncAutoplay);
reducedMotion.addEventListener('change', syncAutoplay);

renderProduct(0);
syncAutoplay();
