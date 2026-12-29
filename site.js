const isTurkish = document.documentElement.lang === 'tr';
const filters=document.querySelectorAll('[data-filter]');
const papers=document.querySelectorAll('.publication');
for(const button of filters){button.addEventListener('click',()=>{const kind=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;papers.forEach(p=>{p.hidden=kind!=='all'&&p.dataset.kind!==kind;if(!p.hidden)count++;});document.getElementById('filter-status').textContent=isTurkish ? count+' yayın gösteriliyor.' : count+' works shown.';});}
const portrait=document.querySelector('.photo img');if(portrait){const fallback=()=>{portrait.hidden=true};portrait.addEventListener('error',fallback);if(portrait.complete&&!portrait.naturalWidth)fallback();}

// Keep the full descriptions visible if JavaScript is unavailable.
for (const button of document.querySelectorAll('.read-more')) {
  const details = document.getElementById(button.getAttribute('aria-controls'));
  if (!details) continue;
  const setExpanded = (expanded) => {
    details.hidden = !expanded;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? (isTurkish ? 'Daha az oku' : 'Read less') : (isTurkish ? 'Devamını oku' : 'Read more');
  };
  setExpanded(false);
  button.hidden = false;
  button.addEventListener('click', () => setExpanded(button.getAttribute('aria-expanded') !== 'true'));
}

(() => {
  const button = document.querySelector('.theme-toggle');
  if (!button) return;
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const system = matchMedia('(prefers-color-scheme: dark)');
  let explicit = null;
  try { explicit = localStorage.getItem('portfolio-theme'); } catch {}
  const apply = (dark) => {
    root.dataset.theme = dark ? 'dark' : 'light';
    themeColor.content = dark ? '#1c1c1d' : '#ffffff';
    const label = dark ? (isTurkish ? 'Aydınlık moda geç' : 'Switch to light mode') : (isTurkish ? 'Karanlık moda geç' : 'Switch to dark mode');
    button.setAttribute('aria-label', label);
    button.title = label;
  };
  apply(explicit === 'dark' || (explicit !== 'light' && system.matches));
  button.hidden = false;
  button.addEventListener('click', () => {
    explicit = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('portfolio-theme', explicit); } catch {}
    apply(explicit === 'dark');
  });
  system.addEventListener('change', e => {
    if (explicit !== 'light' && explicit !== 'dark') apply(e.matches);
  });
})();

const languagePicker = document.querySelector('.language-picker');
if (languagePicker) {
  const opener = languagePicker.querySelector('summary');
  document.addEventListener('click', event => {
    if (languagePicker.open && !languagePicker.contains(event.target)) languagePicker.open = false;
  });
  languagePicker.addEventListener('keydown', event => {
    if (event.key === 'Escape' && languagePicker.open) {
      languagePicker.open = false;
      opener.focus();
      event.preventDefault();
    }
  });
}
