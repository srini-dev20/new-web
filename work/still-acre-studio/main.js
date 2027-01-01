const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');
const compact = window.matchMedia('(max-width: 640px)');

function updateMenu(open = false) {
  menu.hidden = !compact.matches;
  menu.setAttribute('aria-expanded', String(compact.matches && open));
  menu.textContent = open ? 'Close' : 'Menu';
  navigation.hidden = compact.matches && !open;
}

updateMenu();
compact.addEventListener('change', () => updateMenu());

menu.addEventListener('click', () => {
  updateMenu(menu.getAttribute('aria-expanded') === 'false');
});

navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !compact.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  updateMenu();
  const section = document.querySelector(link.hash);
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;

  updateMenu();
  menu.focus();
});
