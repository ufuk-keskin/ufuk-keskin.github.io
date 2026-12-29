const filters=document.querySelectorAll('[data-filter]');
const papers=document.querySelectorAll('.publication');
for(const button of filters){button.addEventListener('click',()=>{const kind=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;papers.forEach(p=>{p.hidden=kind!=='all'&&p.dataset.kind!==kind;if(!p.hidden)count++;});document.getElementById('filter-status').textContent=count+' works shown.';});}
const portrait=document.querySelector('.photo img');if(portrait){const fallback=()=>{portrait.hidden=true};portrait.addEventListener('error',fallback);if(portrait.complete&&!portrait.naturalWidth)fallback();}

// Keep the full descriptions visible if JavaScript is unavailable.
for (const button of document.querySelectorAll('.read-more')) {
  const details = document.getElementById(button.getAttribute('aria-controls'));
  if (!details) continue;
  const setExpanded = (expanded) => {
    details.hidden = !expanded;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Read less' : 'Read more';
  };
  setExpanded(false);
  button.hidden = false;
  button.addEventListener('click', () => setExpanded(button.getAttribute('aria-expanded') !== 'true'));
}
