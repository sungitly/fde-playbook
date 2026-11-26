const app=document.querySelector('#app'),all=catalog.flatMap((cat,c)=>cat.entries.map(item=>({...item,c})));
const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
function entry(r){return '<article class="entry"><div class="meta">'+catalog[r.c].name+'</div><h3>'+esc(r.title)+'</h3><p>'+esc(r.desc)+'</p><div class="sources">'+r.sources.map(s=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+esc(s.label)+'</a>').join('')+'</div></article>'}
function searchPage(params) {
  app.innerHTML = `<div class="work-page work-search-page">
    ${workHeading('搜索', '按名称、使用场景或效果查找样例和参考。')}
    <input class="search" type="search" aria-label="搜索 Playbook" placeholder="搜索抽屉、跨领域引用、项目案例…">
    <div class="result" role="status"></div>
    <div id="suggestions"></div><div id="list"></div>
  </div>`;
  const input = app.querySelector('input');
  input.value = params.get('q') || '';

  function showResults() {
    const term = input.value.trim();
    const words = term.toLowerCase().split(/\s+/);
    const hits = term ? all.filter(item => {
      const text = [item.title, item.desc, catalog[item.c].name, ...item.sources.map(source => source.label)].join(' ').toLowerCase();
      return words.every(word => text.includes(word));
    }) : [];
    const suggestions = searchSuggestions(term);
    app.querySelector('.result').textContent = term ? `${suggestions.length} 个入口 · ${hits.length} 条资料` : '';
    app.querySelector('#suggestions').innerHTML = suggestions.map(item => `<a class="work-search-result" href="${esc(item.url)}">
      <span>${esc(item.label)}</span><strong>${esc(item.title)}</strong>${workIcon('arrow')}</a>`).join('');
    app.querySelector('#list').innerHTML = hits.map(entry).join('');
    if (term && !hits.length && !suggestions.length) {
      app.querySelector('#list').innerHTML = '<div class="empty">没有找到匹配的参考。<button class="action">清除搜索</button></div>';
      app.querySelector('.empty button').onclick = () => {
        input.value = '';
        input.dispatchEvent(new Event('input'));
        input.focus();
      };
    }
  }
  input.oninput = () => {
    history.replaceState(null, '', '#search' + (input.value ? '?q=' + encodeURIComponent(input.value) : ''));
    showResults();
  };
  showResults();
  input.focus({ preventScroll: true });
}
function route() {
  unmountHome();
  const [pathname, query] = location.hash.slice(1).split('?');
  let [page, id] = pathname.split('/');
  const params = new URLSearchParams(query);
  if (page === 'ui' && id === 'motion') {
    page = 'motion';
    id = undefined;
    history.replaceState(null, '', '#motion');
  } else if (page === 'library' || page === 'cat') {
    page = 'search';
    history.replaceState(null, '', '#search' + (query ? '?' + query : ''));
  }
  if (page === 'path') {
    history.replaceState(null, '', '#paths');
    page = 'paths';
  }
  const wasFiltering = document.activeElement?.closest('.work-filters, .framework-scenarios');
  if (Object.hasOwn(workPages, page)) {
    workPages[page](id, params);
  } else if (page === 'paths') {
    app.innerHTML = '<div class="work-page"><div class="work-heading"><h1>项目路线</h1></div></div>';
  } else if (page === 'search') {
    searchPage(params);
  } else {
    workHome();
  }
  document.querySelectorAll('.site-header a').forEach(link => {
    const key = link.hash.slice(1);
    const active = key === 'home' ? !page || page === 'home'
      : key === 'paths' ? page === 'paths' || page === 'path'
      : key === page;
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (wasFiltering) app.querySelector('.work-filters [aria-current], .framework-scenarios [aria-current]')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('hashchange', route);
document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey ||
      event.target.closest('input, textarea, select, [contenteditable]')) return;
  event.preventDefault();
  if (location.hash.startsWith('#search')) app.querySelector('input')?.focus();
  else location.hash = 'search';
});
route();
