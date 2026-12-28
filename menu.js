const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  mainNav.classList.toggle('open', open);
});
mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Mở menu');
    mainNav.classList.remove('open');
  });
});

const chips = [...document.querySelectorAll('.category-chip')];
const cards = [...document.querySelectorAll('.product-card')];
const count = document.querySelector('#item-count');
const empty = document.querySelector('.empty-state');
chips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const filter = chip.dataset.filter;
    chips.forEach((item) => {
      const selected = item === chip;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    let visible = 0;
    cards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.hidden = !show;
      if (show) {
        visible += 1;
        card.classList.remove('is-hiding');
        card.classList.remove('is-visible');
        requestAnimationFrame(() => card.classList.add('is-visible'));
      }
    });
    count.textContent = visible;
    empty.hidden = visible !== 0;
  });
});

const requestedCategory = new URLSearchParams(window.location.search).get('category');
if (requestedCategory) {
  chips.find((chip) => chip.dataset.filter === requestedCategory)?.click();
}

const header = document.querySelector('.site-header');
let scrollFrame = false;
function updateHeader() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  const progress = range > 0 ? window.scrollY / range * 100 : 0;
  header.style.setProperty('--page-progress', `${progress}%`);
  header.classList.toggle('scrolled', window.scrollY > 12);
  scrollFrame = false;
}
window.addEventListener('scroll', () => {
  if (!scrollFrame) {
    requestAnimationFrame(updateHeader);
    scrollFrame = true;
  }
}, { passive: true });
updateHeader();

const revealCards = document.querySelectorAll('.product-card');
if ('IntersectionObserver' in window) {
  revealCards.forEach((card) => card.classList.add('reveal'));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !entry.target.hidden) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -18px 0px' });
  revealCards.forEach((card) => revealObserver.observe(card));
}

// Let visitors pick up a boba pearl and move it around inside the hero cup.
document.querySelectorAll('.cup-boba').forEach((pearl) => {
  const cup = pearl.closest('.cup-body');
  let dragStart = null;

  const placeAt = (left, top) => {
    const maxLeft = Math.max(0, cup.clientWidth - pearl.offsetWidth);
    const maxTop = Math.max(0, cup.clientHeight - pearl.offsetHeight);
    pearl.style.right = 'auto';
    pearl.style.bottom = 'auto';
    pearl.style.left = `${Math.max(0, Math.min(maxLeft, left))}px`;
    pearl.style.top = `${Math.max(0, Math.min(maxTop, top))}px`;
  };

  pearl.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    dragStart = { x: event.clientX, y: event.clientY, left: pearl.offsetLeft, top: pearl.offsetTop };
    placeAt(dragStart.left, dragStart.top);
    pearl.classList.add('is-dragging');
    pearl.setPointerCapture(event.pointerId);
  });

  pearl.addEventListener('pointermove', (event) => {
    if (!dragStart || !pearl.hasPointerCapture(event.pointerId)) return;
    placeAt(dragStart.left + event.clientX - dragStart.x, dragStart.top + event.clientY - dragStart.y);
  });

  const finishDrag = () => {
    if (!dragStart) return;
    dragStart = null;
    pearl.classList.remove('is-dragging');
    pearl.classList.add('is-moved');
  };
  pearl.addEventListener('pointerup', finishDrag);
  pearl.addEventListener('pointercancel', finishDrag);

  pearl.addEventListener('keydown', (event) => {
    const steps = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] };
    if (!steps[event.key]) return;
    event.preventDefault();
    pearl.classList.add('is-moved');
    placeAt(pearl.offsetLeft + steps[event.key][0], pearl.offsetTop + steps[event.key][1]);
  });
});
