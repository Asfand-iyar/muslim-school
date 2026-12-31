// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const menu = document.querySelector('.menu');
menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Close' : 'Menu';
});

// Home page: choose a class, see its stage and documents
const ladder = document.querySelector('.ladder');
if (ladder) {
  const buttons = [...ladder.querySelectorAll('button')];
  buttons.forEach((b) => b.addEventListener('click', () => {
    buttons.forEach((x) => x.setAttribute('aria-pressed', x === b));
    document.getElementById('pick-class').textContent = b.dataset.name;
    document.getElementById('pick-stage').textContent = b.dataset.stage;
    document.getElementById('pick-cert').hidden = buttons.indexOf(b) < 4;
    const link = document.getElementById('pick-apply');
    link.href = 'apply.html?class=' + encodeURIComponent(b.dataset.name);
    link.textContent = 'Apply for ' + b.dataset.name;
    const answer = document.querySelector('.answer');
    answer.classList.remove('swap');
    void answer.offsetWidth; // restart the animation
    answer.classList.add('swap');
  }));
}

// Forms: pre-select the class or job the visitor clicked on
const params = new URLSearchParams(location.search);
['class', 'position'].forEach((name) => {
  const select = document.querySelector(`select[name="${name}"]`);
  const wanted = params.get(name);
  if (select && wanted && [...select.options].some((o) => o.value === wanted)) select.value = wanted;
});

// ---------- Motion ----------
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Header gets a shadow once the page is scrolled
const progress = document.createElement('i');
progress.className = 'progress';
if (!calm) document.querySelector('.site-header').append(progress);
const onScroll = () => {
  document.documentElement.classList.toggle('scrolled', scrollY > 30);
  const room = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${room > 0 ? Math.min(1, scrollY / room) : 0})`;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Home page: change the photo behind the school name, and stop with the Pause button
const photos = [...document.querySelectorAll('.hero-photos img')];
if (photos.length && !calm) {
  let n = 0;
  setInterval(() => {
    if (document.hidden || document.querySelector('.ticker.stopped')) return;
    photos[n].classList.remove('on');
    n = (n + 1) % photos.length;
    photos[n].loading = 'eager';
    photos[n].classList.add('on');
  }, 6500);
}

// Announcement strip: pause button
const ticker = document.querySelector('.ticker');
if (ticker && !calm) {
  const btn = ticker.querySelector('.ticker-btn');
  btn.hidden = false;
  btn.addEventListener('click', () => { btn.textContent = ticker.classList.toggle('stopped') ? 'Play' : 'Pause'; });
}

// Blocks rise into place, and numbers count up, when they come into view
if (!calm && 'IntersectionObserver' in window) {
  const show = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    show.unobserve(e.target);
    e.target.classList.add('go');
    e.target.classList.remove('wait');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
  }), { rootMargin: '0px 0px -8% 0px' });

  const groups = '.facts p, .moment, .cards a, .notices article, .gallery figure, .principal, .welcome > div, .ladder, .answer, .section h2, .section .lead, .film, .pairs li, .stage .slides, .steps li, .columns > *, .people li, .rules li, .table-wrap, .note, .split > div > p, form, .band .wrap > *';
  document.querySelectorAll(groups).forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    if (el.parentElement.closest('.wait')) return;
    const order = [...el.parentElement.children].indexOf(el);
    el.style.setProperty('--d', Math.min(order, 6) * 0.07 + 's');
    el.classList.add('wait');
    show.observe(el);
  });
}
function countUp(el) {
  const end = +el.dataset.count, from = +(el.dataset.from || 0), start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 1300);
    el.textContent = Math.round(from + (end - from) * (1 - (1 - t) ** 3)) + (t === 1 ? el.dataset.suffix || '' : '');
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Photo slideshow
const slides = [...document.querySelectorAll('.slide')];
if (slides.length) {
  const box = document.querySelector('.slides');
  const nav = document.querySelector('.slide-nav');
  const bars = nav.querySelector('.slide-bars');
  const pause = nav.querySelector('.slide-pause');
  bars.innerHTML = '<i></i>'.repeat(slides.length);
  nav.hidden = false;
  let at = 0, timer, playing = !calm, seen = false;
  const go = (n) => {
    at = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('on', i === at));
    [...bars.children].forEach((b, i) => { b.className = i < at ? 'done' : i === at ? 'now' : ''; });
    clearTimeout(timer);
    const auto = playing && seen && !document.hidden;
    bars.classList.toggle('auto', auto);
    if (auto) timer = setTimeout(() => go(at + 1), 5500);
    pause.textContent = playing ? 'Pause' : 'Play';
  };
  nav.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { playing = false; go(at + +b.dataset.go); }));
  pause.addEventListener('click', () => { playing = !playing; go(at); });
  document.addEventListener('visibilitychange', () => go(at));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { if (seen !== e.isIntersecting) { seen = e.isIntersecting; go(at); } }, { threshold: 0.3 }).observe(box);
  }
  go(0);
}

// hero film: stop for people who prefer less motion
document.querySelectorAll('.hero-film video').forEach(v => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); }
});
