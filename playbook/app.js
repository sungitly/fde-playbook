const app=document.querySelector('#app'),all=catalog.flatMap((cat,c)=>cat.entries.map(item=>({...item,c})));
const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
function entry(r){return '<article class="entry"><div class="meta">'+catalog[r.c].name+'</div><h3>'+esc(r.title)+'</h3><p>'+esc(r.desc)+'</p><div class="sources">'+r.sources.map(s=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+esc(s.label)+'</a>').join('')+'</div></article>'}
function searchPage(params) {
  const categories = ['全部','分类','框架方案','UI 样例','交互动效','图表样例','项目案例','视觉参考'];
  let category = categories.includes(params.get('type')) ? params.get('type') : '全部';
  app.innerHTML = `<div class="work-page work-search-page">
    ${workHeading('搜索', '按名称、场景或交互效果查找。')}
    <label class="reference-search-label" for="reference-query">搜索内容</label>
    <input class="search" id="reference-query" type="search" placeholder="例如：Agent、看板、引用">
    <div class="search-examples" role="group" aria-label="常见搜索">${['Agent','引用','看板'].map(value => `<button class="action" type="button" data-example="${value}">${value}</button>`).join('')}</div>
    <div class="work-filters search-types" role="group" aria-label="按类型筛选">${categories.map(label => `<button type="button" data-type="${label}" aria-pressed="false">${label}</button>`).join('')}</div>
    <div class="result" role="status"></div><div id="suggestions"></div><div id="list"></div>
    ${workFooter()}
  </div>`;
  const input = app.querySelector('input');
  input.value = params.get('q') || '';
  const types = [...app.querySelectorAll('[data-type]')];

  function showResults() {
    const term = input.value.trim();
    const words = term.toLowerCase().split(/\s+/);
    const hits = term && category === '全部' ? all.filter(item => {
      const index = [item.title, item.desc, catalog[item.c].name, ...item.sources.map(source => source.label)].join(' ').toLowerCase();
      return words.every(word => index.includes(word));
    }) : [];
    const matches = searchSuggestions(term).filter(item => category === '全部' || item.label === category);
    const starting = !term && category === '全部';
    const suggestions = starting ? matches.slice(0, 6) : matches;
    for (const button of types) button.setAttribute('aria-pressed', String(button.dataset.type === category));
    app.querySelector('.result').textContent = starting ? '浏览条目' : `${suggestions.length} 个入口 · ${hits.length} 条资料`;
    app.querySelector('#suggestions').innerHTML = suggestions.map(item => `<a class="work-search-result" href="${esc(item.url)}">
      <span>${esc(item.label)}</span><div><strong>${esc(item.title)}</strong>${item.detail ? `<small>${esc(item.detail)}</small>` : ''}</div>${workIcon('arrow')}</a>`).join('');
    app.querySelector('#list').innerHTML = hits.map(entry).join('');
    if (!hits.length && !suggestions.length) {
      app.querySelector('#list').innerHTML = '<div class="empty">没有找到匹配的条目。<button type="button" class="action">清空筛选</button></div>';
      app.querySelector('.empty button').onclick = () => {
        category = '全部';
        input.value = '';
        refresh();
        input.focus();
      };
    }
  }
  function refresh() {
    const query = new URLSearchParams();
    if (input.value) query.set('q', input.value);
    if (category !== '全部') query.set('type', category);
    history.replaceState(null, '', '#search' + (query.size ? '?' + query : ''));
    showResults();
  }
  input.oninput = refresh;
  types.forEach(button => {
    button.onclick = () => { category = button.dataset.type; refresh(); };
  });
  app.querySelectorAll('[data-example]').forEach(button => {
    button.onclick = () => { input.value = button.dataset.example; category = '全部'; refresh(); };
  });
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
  const wasFiltering = document.activeElement?.closest('.work-filters');
  const scrollTop = page === 'charts' && wasFiltering ? window.scrollY : 0;
  if (Object.hasOwn(workPages, page)) {
    workPages[page](id, params);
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
  window.scrollTo({ top: scrollTop, behavior: 'instant' });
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
