const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const compact = matchMedia('(max-width: 46rem)');

// Keep the links visible on every screen until the menu is ready.
function updateMenu(open = false) {
  menu.hidden = !compact.matches;
  navigation.hidden = compact.matches && !open;
  menu.setAttribute('aria-expanded', String(compact.matches && open));
  menu.textContent = open ? 'Close menu' : 'Menu';
}

menu.addEventListener('click', () => updateMenu(navigation.hidden));
compact.addEventListener('change', () => updateMenu());
navigation.addEventListener('click', event => {
  if (compact.matches && event.target.closest('a')) updateMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches && !navigation.hidden) {
    updateMenu();
    menu.focus();
  }
});
updateMenu();

const clock = document.querySelector('#mumbai-time');
if (clock) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit'
  });
  function showTime() {
    const localTime = formatter.format(new Date());
    clock.dateTime = localTime;
    clock.textContent = localTime + ' IST';
    clock.hidden = false;
    setTimeout(showTime, 60000 - Date.now() % 60000);
  }
  showTime();
}

const copy = document.querySelector('.copy');
if (copy && navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const status = document.querySelector('.copy-result');
    try {
      await navigator.clipboard.writeText(document.querySelector('.email-line a').textContent);
      status.textContent = 'Email address copied.';
    } catch {
      status.textContent = 'Select the email address above to copy it manually.';
    }
  });
}
