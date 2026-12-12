const header = document.querySelector('header');
const menu = document.querySelector('#menu');
function toggleMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => toggleMenu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
function showHeader() {
  header.classList.toggle('scrolled', scrollY > 18);
}
addEventListener('scroll', showHeader, {passive:true});
showHeader();

const tour = document.querySelector('#product');
if (tour) {
  const tabs = [...tour.querySelectorAll('[data-view]')];
  const shots = tour.querySelectorAll('.shots img');
  const captions = tour.querySelectorAll('.caption p');
  const modal = tour.querySelector('dialog');
  const expand = tour.querySelector('.expand');
  let active = 0;
  function select(index) {
    active = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-pressed', String(index === i));
      shots[i].hidden = captions[i].hidden = i !== index;
    });
    const tab = tabs[active];
    const list = tab.parentElement;
    list.scrollLeft = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        select((index + (event.key === 'ArrowLeft' ? -1 : 1) + tabs.length) % tabs.length);
        tabs[active].focus({preventScroll:true});
      }
    });
  });
  function enlarge() {
    const copy = shots[active].cloneNode();
    copy.removeAttribute('width');
    copy.removeAttribute('height');
    copy.loading = 'eager';
    modal.querySelector('div').replaceChildren(copy);
    modal.classList.remove('zoom');
    modal.showModal();
    copy.onclick = () => modal.classList.toggle('zoom');
  }
  expand.onclick = enlarge;
  tour.querySelector('.shots').onclick = enlarge;
  modal.querySelector('button').onclick = () => modal.close();
  modal.onclick = event => { if (event.target === modal) modal.close(); };
  modal.onclose = () => expand.focus({preventScroll:true});

  const demo = document.querySelector('.demo');
  demo.querySelectorAll('i').forEach((stud, index) => stud.style.setProperty('--order', index));
  function replay() {
    demo.classList.remove('play');
    void demo.offsetWidth;
    demo.classList.add('play');
  }
  document.querySelector('#replay').onclick = replay;
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      replay();
      observer.disconnect();
    }
  }, {threshold:0.65});
  observer.observe(demo);
}
