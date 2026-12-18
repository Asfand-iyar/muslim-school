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
  }));
}

// Forms: pre-select the class or job the visitor clicked on
const params = new URLSearchParams(location.search);
['class', 'position'].forEach((name) => {
  const select = document.querySelector(`select[name="${name}"]`);
  const wanted = params.get(name);
  if (select && wanted && [...select.options].some((o) => o.value === wanted)) select.value = wanted;
});
