const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const header = document.querySelector('.site-header');

const siteIntro = document.querySelector('#site-intro');
if (siteIntro && document.documentElement.classList.contains('vitra-intro-enabled')) {
  const skipIntro = document.querySelector('#site-intro-skip');
  let introFinished = false;
  document.body.classList.add('intro-covered');
  requestAnimationFrame(() => siteIntro.classList.add('is-ready'));
  const finishIntro = () => {
    if (introFinished) return;
    introFinished = true;
    siteIntro.classList.add('is-leaving');
    document.body.classList.remove('intro-covered');
    document.body.classList.add('intro-content-reveal');
    window.setTimeout(() => {
      document.documentElement.classList.remove('vitra-intro-enabled');
      siteIntro.remove();
      document.body.classList.remove('intro-content-reveal');
    }, 720);
  };
  skipIntro.addEventListener('click', finishIntro);
  window.setTimeout(finishIntro, 1780);
}

toggle.addEventListener('click', () => {
  const isOpen = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!isOpen));
  toggle.setAttribute('aria-label', isOpen ? 'Mở menu' : 'Đóng menu');
  nav.classList.toggle('open', !isOpen);
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Mở menu');
    nav.classList.remove('open');
  });
});

const revealTargets = document.querySelectorAll(
  '.intro-kicker, .intro-copy, .intro-aside, .intro-image, .section-heading, .menu-card, .menu-footnote, .offer-art, .offer-copy, .visit-main, .visit-detail, .footer-top'
);
revealTargets.forEach((element) => element.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.14, rootMargin: '0px 0px -28px 0px' });
revealTargets.forEach((element) => revealObserver.observe(element));

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...nav.querySelectorAll('a')];
let ticking = false;
function updateScrollState() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  header.style.setProperty('--page-progress', `${progress}%`);
  header.classList.toggle('scrolled', window.scrollY > 12);
  let current = 'top';
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= 130) current = section.id;
  });
  navLinks.forEach((link) => {
    const active = link.getAttribute('href') === `#${current}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateScrollState);
    ticking = true;
  }
}, { passive: true });
updateScrollState();

const hero = document.querySelector('.hero');
const heroPhoto = document.querySelector('.hero-photo');
if (window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  hero.addEventListener('pointermove', (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroPhoto.style.transform = `scale(1.055) translate(${x * -8}px, ${y * -6}px)`;
  });
  hero.addEventListener('pointerleave', () => { heroPhoto.style.transform = ''; });
}
