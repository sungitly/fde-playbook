const iconPaths = {
  frameworks: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
  ui: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
  motion: '<path d="m10 5 10 7-10 7V5ZM3 8h3m-5 4h5m-3 4h3"/>',
  charts: '<path d="M3 4v16h18M7 16v-4m5 4V8m5 8V5"/>',
  cases: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12c5 4 13 4 18 0"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  external: '<path d="M7 17 17 7M7 7h10v10"/>',
  route: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 5h8a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h8"/>'
};

function workIcon(name) {
  return `<svg class="work-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
}

function workLink(label, url, style = '') {
  const external = /^https?:/.test(url);
  return `<a class="work-link ${style}" href="${esc(url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(label)}${external ? workIcon('external') : ''}</a>`;
}

function workHeading(title, desc, back) {
  return `<div class="work-heading">${back ? `<a class="work-back" href="#${back.key}">返回${back.title}</a>` : ''}
    <h1>${esc(title)}</h1><p>${esc(desc)}</p></div>`;
}

function workFilters(options, value, page, parameter) {
  return `<div class="work-filters" aria-label="筛选">${options.map(([key, label]) =>
    `<a href="#${page}?${parameter}=${key}"${value === key ? ' aria-current="true"' : ''}>${label}</a>`).join('')}</div>`;
}

let homeSection = 'frameworks';
let homeScene = null;

function unmountHome() {
  homeScene?.destroy();
  homeScene = null;
}

function workHome() {
  const cards = (rows, section) => rows.map(item => ({
    title: item.name,
    url: '#' + section + '/' + encodeURIComponent(item.key),
    detail: item.goal || item.author || item.credit,
    image: item.image || item.preview?.poster
  }));
  const collections = {
    frameworks: starterScenarios.map(item => ({
      title: item.label, detail: item.choices[0]?.title, url: frameworkUrl(item)
    })),
    ui: cards(uiSamples, 'ui'),
    motion: cards(motionSamples, 'motion'),
    charts: cards(chartSamples, 'charts'),
    cases: featuredCases.map(item => ({
      title: item.name, detail: item.visibility === 'private' ? '内网案例' : '公开案例',
      image: caseScreenshots(item)[0]?.src,
      url: '#cases?' + new URLSearchParams({ type: item.visibility, case: item.key })
    }))
  };
  const units = { frameworks: '个项目场景', ui: '套界面', motion: '组动效', charts: '种图表', cases: '个项目' };
  const panelContent = key => {
    const section = sections.find(item => item.key === key);
    const entries = collections[key];
    return `<div class="studio-detail-head">
      <span class="studio-count">${workIcon(key)} ${entries.length} ${units[key]}</span>
      <h2>${esc(section.title)}</h2><p>${esc(section.desc)}</p></div>
      <ul class="studio-items">${entries.slice(0, 4).map(item => `<li><a href="${esc(item.url)}">
        ${item.image ? `<img alt="" src="${esc(item.image)}">` : ''}
        <span><strong>${esc(item.title)}</strong>${item.detail ? `<small>${esc(item.detail)}</small>` : ''}</span>${workIcon('arrow')}
      </a></li>`).join('')}</ul>
      <a class="studio-open" href="#${key}">进入${esc(section.title)}${workIcon('arrow')}</a>`;
  };
  const picks = [collections.ui[0], collections.motion.find(item => item.image), collections.cases[0]].filter(item => item?.image);
  app.innerHTML = `<div class="work-page studio-home">
    <div class="studio-mast"><div><h1><span lang="en">FDE</span> 项目参考台</h1></div>
      <form class="studio-search" role="search">${workIcon('search')}<input name="q" type="search" aria-label="搜索 Playbook" placeholder="搜索框架、样例或案例"><button type="submit" aria-label="提交搜索">${workIcon('arrow')}</button></form>
    </div>
    <div class="studio-board" data-active="${homeSection}">
      <div class="studio-exhibit">
        <div class="studio-stage-wrap">
          <div class="home-scene" aria-hidden="true"></div>
          <span class="studio-help" aria-hidden="true"><span>点选模型查看资料</span><span>从下方选择栏目</span></span>
        </div>
        <div class="studio-tabs" role="tablist" aria-label="选择参考栏目">${sections.map(section => `
          <button id="studio-tab-${section.key}" role="tab" type="button" data-section="${section.key}"
             aria-controls="studio-detail" aria-selected="${section.key === homeSection}" tabindex="${section.key === homeSection ? 0 : -1}">
            <i aria-hidden="true"></i><span>${esc(section.title)}</span>
          </button>`).join('')}
        </div>
      </div>
      <section id="studio-detail" role="tabpanel" tabindex="0" aria-labelledby="studio-tab-${homeSection}">${panelContent(homeSection)}</section>
    </div>
    ${picks.length ? `<section class="studio-picks"><h2>样例速览</h2>
      <div class="studio-pick-row">${picks.map(item => `<a href="${esc(item.url)}"><img src="${esc(item.image)}" loading="lazy" alt="">
        <span><small>${esc(sections.find(section => item.url.startsWith('#' + section.key)).title)}</small>
        <strong>${esc(item.title)}</strong></span>${workIcon('arrow')}</a>`).join('')}</div>
    </section>` : ''}
  </div>`;
  const board = app.querySelector('.studio-board');
  const panel = board.querySelector('[role="tabpanel"]');
  const tabs = [...board.querySelectorAll('[role="tab"]')];
  const stage = board.querySelector('.home-scene');
  function select(key) {
    if (!Object.hasOwn(collections, key) || homeSection === key) return;
    homeSection = key;
    board.dataset.active = key;
    for (const tab of tabs) {
      const active = tab.dataset.section === key;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', 'studio-tab-' + key);
    panel.innerHTML = panelContent(key);
    homeScene?.setActive(key);
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(tab.dataset.section);
    tab.onkeydown = event => {
      const next = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      select(tabs[next].dataset.section);
    };
  });
  import('./home-scene.js').then(({ mountHomeScene }) => {
    if (stage.isConnected) homeScene = mountHomeScene(stage, {active: homeSection, onSelect: select, onOpen: key => { location.hash = key; }});
  }).catch(() => { stage.dataset.sceneState = 'fallback'; });
  app.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get('q').trim();
    location.hash = q ? 'search?q=' + encodeURIComponent(q) : 'search';
  };
}

function frameworkUrl(scenario, compare = false) {
  return `#frameworks${compare ? '/compare' : ''}?scenario=${scenario.key}`;
}

function frameworkLinks(choice, primary = false) {
  return `<div class="work-actions">${choice.links.map(([label, url], index) =>
    workLink(label, url, primary && index === 0 ? 'work-primary' : '')).join('')}</div>`;
}

function frameworkComparison(scenario) {
  const rows = [['适合什么', 'fit'], ['可以复用', 'why'], ['项目还要做', 'work']];
  return `
    <section class="framework-compare" aria-labelledby="framework-compare-title">
      <div class="work-section-head"><h2 id="framework-compare-title">怎么选</h2>
        ${workLink('返回推荐', frameworkUrl(scenario))}</div>
      <p class="framework-tradeoff">${esc(scenario.tradeoff)}</p>
      <p class="framework-scroll-hint">左右滑动查看全部方案</p>
      <div class="framework-table-wrap" tabindex="0" role="region" aria-label="${esc(scenario.label)}方案对比表">
        <table class="framework-table">
          <thead><tr><th scope="col">维度</th>${scenario.choices.map((choice, index) => `
            <th scope="col"${index === 0 ? ' class="framework-highlight"' : ''}>${esc(choice.title)}${index === 0 ? '<small>推荐起点</small>' : ''}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(([label, key]) => `<tr><th scope="row">${label}</th>${scenario.choices.map((choice, index) =>
            `<td${index === 0 ? ' class="framework-highlight"' : ''}>${esc(choice[key])}</td>`).join('')}</tr>`).join('')}
          <tr><th scope="row">查看来源</th>${scenario.choices.map((choice, index) =>
            `<td${index === 0 ? ' class="framework-highlight"' : ''}>${frameworkLinks(choice)}</td>`).join('')}</tr></tbody>
        </table>
      </div>
    </section>`;
}

function frameworksPage(id, params) {
  const section = sections.find(item => item.key === 'frameworks');
  const scenario = starterScenarios.find(item => item.key === params.get('scenario')) || starterScenarios[0];
  if (!scenario) {
    app.innerHTML = '<div class="work-page">' + workHeading(section.title, section.desc) + '</div>';
    return;
  }
  const [recommended, ...alternatives] = scenario.choices;
  const compare = id === 'compare';
  app.innerHTML = `<div class="work-page framework-page">
    ${workHeading(compare ? `${scenario.label}方案对比` : section.title, compare ? '对照每套方案的适用条件、可复用能力和接入工作。' : section.desc)}
    <nav class="framework-scenarios" aria-label="项目场景">
      ${starterScenarios.map(item => `<a class="framework-scenario" href="${frameworkUrl(item, compare)}"${scenario === item ? ' aria-current="true"' : ''}>
        ${workIcon(item.icon)}<span><strong>${esc(item.label)}</strong><small>${esc(item.description)}</small></span>
        ${workIcon('arrow')}</a>`).join('')}
    </nav>
    ${compare ? frameworkComparison(scenario) : `
      <section class="work-recommendation" aria-label="推荐起步方案">
        <div><h2>${esc(recommended.title)}</h2><p class="framework-verdict">推荐起点 · ${esc(recommended.fit)}</p><p>${esc(recommended.why)}</p>
          ${frameworkLinks(recommended, true)}</div>
        <div class="work-next"><h3>项目里还要做</h3><p>${esc(recommended.work)}</p></div>
      </section>
      <section class="work-comparison">
        <div class="work-section-head"><h2>同场景备选</h2>
          ${workLink('对比全部方案', frameworkUrl(scenario, true), 'work-primary')}</div>
        ${alternatives.map(choice => `<article class="framework-alternative">
          <div><h3>${esc(choice.title)}</h3><p>${esc(choice.fit)}</p></div>
          ${frameworkLinks(choice)}</article>`).join('')}
      </section>`}
  </div>`;
}

function motionMedia(item) {
  const { type, src, poster } = item.preview;
  const label = esc(item.name);
  if (type === 'video') {
    return `<video class="motion-media" controls muted playsinline preload="metadata" aria-label="${label}，预览视频"
      ${poster ? `poster="${esc(poster)}"` : ''} src="${esc(src)}">浏览器无法播放此视频。</video>`;
  }
  if (!['image', 'html'].includes(type)) return '';
  return `<div class="motion-embed">
    <div class="motion-embed-surface">${poster ? `<img src="${esc(poster)}" alt="${label}预览封面">` : ''}</div>
    <button class="work-link" type="button" data-motion-embed="${esc(item.key)}" aria-expanded="false">打开展示</button>
  </div>`;
}

function motionPage(id) {
  const section = sections.find(s => s.key === 'motion');
  const active = motionSamples.find(item => item.key === id);
  const samples = active ? [active] : motionSamples;
  app.innerHTML = `<div class="work-page motion-page">${active ? workHeading(active.name, active.note, section) : workHeading(section.title, section.desc)}
    <div class="${active ? 'motion-showcase' : 'work-gallery motion-origin-gallery'}">${samples.map(item => `<article class="work-sample motion-origin-card">
      ${motionMedia(item)}
      <div class="motion-origin-copy">
        ${active ? '' : `<h2><a href="#motion/${esc(item.key)}">${esc(item.name)}</a></h2><p>${esc(item.note)}</p>`}
        <div class="motion-origin-source"><span>${esc(item.credit)}</span>${workLink(item.sourceLabel, item.url)}</div>
      </div></article>`).join('')}</div></div>`;
  app.querySelectorAll('[data-motion-embed]').forEach(button => {
    const item = samples.find(entry => entry.key === button.dataset.motionEmbed);
    const surface = button.previousElementSibling;
    const cover = surface.innerHTML;
    button.onclick = () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? '关闭展示' : '打开展示';
      if (!open) { surface.innerHTML = cover; return; }
      const { type, src } = item.preview;
      surface.innerHTML = type === 'html'
        ? `<iframe sandbox="allow-scripts" title="${esc(item.name)}" src="${esc(src)}"></iframe>`
        : `<img alt="${esc(item.name)}" src="${esc(src)}">`;
    };
  });
}

function uiPage(id) {
  const section = sections.find(s => s.key === 'ui');
  const sample = uiSamples.find(item => item.key === id);
  if (sample) {
    app.innerHTML = `<div class="work-page">${workHeading(sample.name, sample.note, section)}
      <div class="work-detail"><figure><img src="${sample.image}" alt="${esc(sample.name)} 原作截图"></figure>
      <aside><h2>参考来源</h2><p>${esc(sample.author)}</p>${workLink('打开原作', sample.url, 'work-primary')}</aside></div></div>`;
    return;
  }
  app.innerHTML = `<div class="work-page">${workHeading(section.title, section.desc)}
    <div class="work-gallery">${uiSamples.map(item => `<article class="work-sample">
      <a class="work-image ui-preview" href="#ui/${item.key}" aria-label="查看 ${esc(item.name)} 大图">
        <img src="${item.image}" alt="" loading="lazy">
      </a>
      <div class="work-sample-copy ui-sample-copy">
        <div><h2><a href="#ui/${item.key}">${esc(item.name)}</a></h2><p>${esc(item.note)}</p></div>
        ${workLink('打开原作', item.url)}
      </div></article>`).join('')}</div>
  </div>`;
}

function caseScreenshots(item) {
  if (item.screenshots?.length) return item.screenshots;
  if (!item.image) return [];
  return [{ src: item.image, caption: item.imageAlt || item.name + ' 界面预览', source: item.url }];
}

function caseCard(item) {
  const shots = caseScreenshots(item);
  const detailUrl = '#cases?' + new URLSearchParams({ type: item.visibility, case: item.key });
  const viewLabel = shots.length ? '看 ' + shots.length + ' 张截图' : '查看案例';
  return `<article class="work-sample case-card">
    <div class="case-card-head"><div><h3><a href="${esc(detailUrl)}">${esc(item.name)}</a></h3><p class="case-question">${esc(item.note)}</p></div>
      ${workLink(viewLabel, detailUrl, 'work-primary')}</div>
    ${shots.length ? `<a class="case-preview" href="${esc(detailUrl)}" aria-label="查看 ${esc(item.name)} 的界面截图">
      <img src="${esc(shots[0].src)}" alt="${esc(shots[0].caption)}">
    </a>` : ''}
    <div class="case-copy"><p class="case-takeaway"><strong>可借用的设计</strong>${esc(item.takeaway)}</p>
      <div class="work-actions">${workLink(item.linkLabel || '打开项目', item.url)}</div>
    </div>
  </article>`;
}

function caseGallery(item, shots, initialIndex) {
  const index = Number.isInteger(initialIndex) && initialIndex >= 0 && initialIndex < shots.length ? initialIndex : 0;
  const panel = document.createElement('section');
  panel.className = 'case-gallery';
  panel.setAttribute('aria-label', item.name + ' 界面截图');
  panel.innerHTML = `${shots.length > 1 ? `<div class="case-thumbs" role="group" aria-label="选择截图">${shots.map((shot, i) =>
      `<button type="button" data-shot="${i}" title="${esc(shot.caption)}" aria-label="第 ${i + 1} 张，${esc(shot.caption)}"><img src="${esc(shot.src)}" alt="" loading="lazy">
      <span>${i + 1}</span></button>`).join('')}</div>` : ''}
    <figure class="case-gallery-view"><figcaption><div class="case-gallery-caption" aria-live="polite"><b></b><span></span></div>
        <div class="case-gallery-tools"><a class="work-inline case-original" target="_blank" rel="noopener">查看原图</a>
          <a class="work-inline case-source" target="_blank" rel="noopener noreferrer">截图出处 ${workIcon('external')}</a>
        </div></figcaption>
      <a class="case-gallery-zoom" target="_blank" rel="noopener" aria-label="打开本地原图"><img alt=""></a></figure>`;
  const preview = panel.querySelector('.case-gallery-zoom');
  const img = preview.querySelector('img');
  const count = panel.querySelector('.case-gallery-caption b');
  const caption = panel.querySelector('.case-gallery-caption span');
  const original = panel.querySelector('.case-original');
  const source = panel.querySelector('.case-source');
  const buttons = [...panel.querySelectorAll('[data-shot]')];

  function show(i) {
    const shot = shots[i];
    img.src = shot.src;
    preview.href = shot.src;
    original.href = shot.src;
    img.alt = shot.caption;
    caption.textContent = shot.caption;
    source.href = shot.source || item.url;
    source.title = shot.capturedAt ? '截图收录于 ' + shot.capturedAt : '打开截图出处';
    count.textContent = (i + 1) + ' / ' + shots.length;
    buttons.forEach((button, n) => {
      if (n === i) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }
  show(index);
  function select(i) {
    show(i);
    const params = new URLSearchParams({ type: item.visibility, case: item.key, shot: String(i + 1) });
    history.replaceState(null, '', '#cases?' + params);
  }
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (i + 1) % shots.length;
      else if (event.key === 'ArrowLeft') next = (i + shots.length - 1) % shots.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = shots.length - 1;
      else return;
      event.preventDefault();
      buttons[next].focus();
      select(next);
    });
  });
  return panel;
}

function casesPage(params) {
  const section = sections.find(item => item.key === 'cases');
  const hasPrivate = featuredCases.some(item => item.visibility === 'private');
  const directCase = featuredCases.find(item => item.key === params.get('case'));
  const shots = directCase ? caseScreenshots(directCase) : [];
  const requestedShot = Number(params.get('shot'));
  const selectedShot = Number.isInteger(requestedShot) && requestedShot >= 1 && requestedShot <= shots.length ? requestedShot : 1;
  const requestedType = params.get('type');
  const migratedType = { team: 'private', external: 'public' }[requestedType] || requestedType;
  const filter = hasPrivate ? (['private', 'public'].includes(migratedType) ? migratedType : 'all') : 'public';
  const levels = { private: ['Private', '仅内网可访问'], public: ['Public', '公开可访问'] };
  if (params.has('type') || params.has('case')) {
    const query = new URLSearchParams({ type: directCase?.visibility || filter });
    if (directCase) query.set('case', directCase.key);
    if (shots.length && params.has('shot')) query.set('shot', String(selectedShot));
    const canonical = '#cases?' + query;
    if (location.hash !== canonical) history.replaceState(null, '', canonical);
  }
  if (directCase) {
    app.innerHTML = `<div class="work-page case-detail">${workHeading(directCase.name, directCase.note, section)}
      <div class="case-detail-info"><p class="case-takeaway"><strong>可借用的设计</strong>${esc(directCase.takeaway)}</p>
        <div class="work-actions">${workLink(directCase.linkLabel || '打开项目', directCase.url, 'work-primary')}
          ${(directCase.links || []).map(([label, url]) => workLink(label, url)).join('')}</div></div>
      <p class="case-visibility">${levels[directCase.visibility].join(' · ')}${directCase.license ? ` · <a href="${esc(directCase.license.file)}" target="_blank" rel="noopener">项目许可与署名</a>` : ''}</p>
    </div>`;
    if (shots.length) app.querySelector('.case-detail').append(caseGallery(directCase, shots, selectedShot - 1));
    return;
  }
  app.innerHTML = `<div class="work-page">${workHeading(section.title, section.desc)}
    ${hasPrivate ? workFilters([['all', '全部案例'], ['private', 'Private'], ['public', 'Public']], filter, section.key, 'type') : ''}
    ${Object.entries(levels).map(([level, [title, access]]) => {
      const items = featuredCases.filter(item => item.visibility === level);
      if (!items.length || (filter !== 'all' && filter !== level)) return '';
      return `<section class="case-section" aria-labelledby="case-${level}-title">
        <div class="case-section-head"><h2 id="case-${level}-title">${title}</h2><span>${access}</span></div>
        <div class="work-gallery case-grid">${items.map(item => caseCard(item)).join('')}</div>
      </section>`;
    }).join('')}
  </div>`;
}

function axisPlot(chart) {
  const left = 48, right = 374, top = 37, bottom = 174;
  const maximum = chart.scale.at(-1);
  const y = value => bottom - value / maximum * (bottom - top);
  const isScatter = chart.option === 'scatter';
  const isBar = chart.option === 'bar';
  const span = (right - left) / chart.rows.length;
  const x = (value, i) => isScatter ? left + value / 20 * (right - left) : left + span * (i + 0.5);
  const grid = chart.scale.map(value => `<path class="plot-grid" d="M${left} ${y(value)}H${right}"/>
    <text x="37" y="${y(value) + 4}" text-anchor="end">${value}</text>`).join('');
  const xTicks = (isScatter ? [0, 5, 10, 15, 20] : chart.rows.map(row => row[0])).map((value, i) =>
    `<text x="${x(value, i)}" y="193" text-anchor="middle">${value}</text>`).join('');
  const line = chart.option === 'line' ? `<polyline class="plot-line" points="${chart.rows.map(([value, amount], i) => `${x(value, i)},${y(amount)}`).join(' ')}"/>` : '';
  const barWidth = chart.key === 'histogram' ? span - 2 : Math.min(38, span - 4);
  const marks = chart.rows.map(([value, amount], i) => {
    const title = `<title>${value} · ${amount}</title>`;
    if (isBar) {
      return `<rect class="plot-mark" x="${x(value, i) - barWidth / 2}" y="${y(amount)}" width="${barWidth}" height="${bottom - y(amount)}" rx="2">${title}</rect>`;
    }
    return `<circle class="plot-mark" cx="${x(value, i)}" cy="${y(amount)}" r="4.5">${title}</circle>`;
  }).join('');
  return `<text x="${left}" y="23">${chart.fields[1]}</text>${grid}${line}${marks}${xTicks}
    <text x="${right}" y="215" text-anchor="end">${chart.fields[0]}</text>`;
}

function chartOption(chart) {
  const data = chart.rows;
  const tooltip = { trigger: ['bar', 'line'].includes(chart.option) ? 'axis' : 'item' };
  const scatter = chart.option === 'scatter';
  return { tooltip,
    xAxis: scatter ? { type: 'value', name: chart.fields[0] } : { type: 'category', name: chart.fields[0], data: data.map(([key]) => key) },
    yAxis: { type: 'value', name: chart.fields[1] },
    series: [{ type: chart.option, data: scatter ? data : data.map(([, value]) => value), ...(chart.key === 'histogram' ? { barCategoryGap: 0 } : {}) }]
  };
}

function basicChartPage(chart) {
  const table = `<table class="work-data-table"><thead><tr>${chart.fields.map(field => `<th scope="col">${field}</th>`).join('')}</tr></thead>
    <tbody>${chart.rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const code = esc('const option = ' + JSON.stringify(chartOption(chart), null, 2) + ';');
  app.innerHTML = `<div class="work-page">${workHeading(chart.name, chart.goal, sections.find(item => item.key === 'charts'))}
    <div class="work-detail work-chart-detail"><figure><svg viewBox="0 0 400 225" class="work-plot" role="img" aria-label="${esc(chart.goal)}">${axisPlot(chart)}</svg><figcaption>示例数据</figcaption></figure>
      <aside><h2>需要的数据字段</h2><p>${chart.fields.join('、')}</p>
      <details><summary>查看示例数据</summary>${table}</details>
      <div class="work-actions">${workLink('ECharts 示例库', 'https://echarts.apache.org/examples/zh/index.html', 'work-primary')}</div></aside></div>
    <details class="work-code"><summary>查看 ECharts 配置示例</summary><pre><code>${code}</code></pre></details></div>`;
}

function chartMedia(chart, detail = false) {
  const media = chart.preview;
  if (media.type === 'renderer') return renderChartPreview(chart, detail);
  if (media.type === 'image' || (!detail && media.poster)) {
    return `<img class="archived-chart" src="${esc(media.poster || media.src)}" alt="${esc(chart.name)}">`;
  }
  if (media.type === 'video') return `<video class="archived-chart" ${detail ? 'controls' : 'muted'} playsinline preload="metadata" src="${esc(media.src)}"></video>`;
  return detail
    ? `<iframe class="archived-chart" title="${esc(chart.name)}" sandbox="allow-scripts" src="${esc(media.src)}"></iframe>`
    : `<span class="work-link">打开${esc(chart.name)}预览</span>`;
}

function chartsPage(id, params) {
  const section = sections.find(item => item.key === 'charts');
  const chart = chartSamples.find(item => item.key === id);
  if (chart) {
    app.innerHTML = `<div class="work-page">${workHeading(chart.name, chart.goal, section)}
      <div class="work-detail chart-feature-detail">
        <div class="chart-feature-stage">${chartMedia(chart, true)}</div>
        <aside>
          <h2>什么时候用</h2><p>${esc(chart.fit)}</p>
          <h2>需要准备的数据</h2><p>${esc(chart.data)}</p>
          <div class="work-actions">${workLink(chart.source.label, chart.source.url, 'work-primary')}${chart.codeUrl ? workLink('看原作源码', chart.codeUrl) : ''}</div>
          ${all[chart.catalogId]?.sources?.length ? `<p class="chart-inspiration">${workLink('看收藏来源', all[chart.catalogId].sources[0].url)}</p>` : ''}
        </aside>
      </div></div>`;
    if (chart.preview.type === 'renderer') bindChartPreview(app.querySelector('.chart-feature-stage'), chart);
    return;
  }
  const basic = basicChartSamples.find(item => item.key === id);
  if (basic) {
    basicChartPage(basic);
    return;
  }
  const filtered = chartSamples.filter(item => item.group === params.get('goal'));
  const samples = filtered.length ? filtered : chartSamples;
  const showStory = !filtered.length && chartSamples.some(item => item.key === 'bump');
  app.innerHTML = `<div class="work-page">${showStory ? '<header class="chart-library-head"><h1>图表库</h1><a href="#chart-index">浏览全部图表 ↓</a></header><section class="rank-story"></section><h2 id="chart-index" tabindex="-1">按分析问题选图</h2>' : workHeading(section.title, section.desc)}
    ${filtered.length ? '<a class="work-back" href="#charts">查看全部图表</a>' : ''}
    <div class="work-gallery work-chart-gallery">${samples.map(item => {
      const detailUrl = '#charts/' + item.key;
      return `<article class="work-sample chart-feature-card">
        <a class="chart-cover-link" href="${detailUrl}" aria-label="试用${esc(item.name)}">${chartMedia(item)}</a>
        <div class="chart-feature-copy">
          <p class="chart-form-name">${esc(item.name)}</p>
          <h2><a href="${detailUrl}">${esc(item.goal)}</a></h2>
          <div class="work-actions">${workLink(item.preview.type === 'renderer' || item.preview.type === 'html' ? '试交互' : '看样例', detailUrl, 'work-primary')}${workLink(item.source.label, item.source.url)}</div>
        </div></article>`;
    }).join('')}</div></div>`;
  if (showStory) {
    mountRankStory(app.querySelector('.rank-story'));
    app.querySelector('.chart-library-head a').onclick = event => {
      event.preventDefault();
      app.querySelector('#chart-index').focus();
      app.querySelector('#chart-index').scrollIntoView();
    };
  }
}

function searchSuggestions(query) {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  const matches = [];
  sections.forEach(section => {
    if (section.title.includes(term)) matches.push({ title: section.title, url: '#' + section.key, label: '分类' });
  });
  const add = (items, label, href, fields) => {
    items.forEach(item => {
      if (fields(item).join(' ').toLowerCase().includes(term)) {
        matches.push({ title: item.title || item.name, url: href(item), label });
      }
    });
  };
  starterScenarios.forEach(scenario => {
    add(scenario.choices, '框架方案', item => frameworkUrl(scenario, item !== scenario.choices[0]),
      item => item === scenario.choices[0] ? [scenario.label, item.title] : [item.title]);
  });
  add(uiSamples, 'UI 样例', item => '#ui/' + item.key, item => [item.name, item.author]);
  add(motionSamples, '交互动效', item => '#motion/' + item.key,
    item => ['交互动效', '动画', item.name, item.note, ...item.aliases]);
  add(chartSamples, '图表样例', item => '#charts/' + item.key, item => [item.name, item.goal, item.fit, ...item.aliases]);
  add(featuredCases, '项目案例', item => '#cases?type=' + item.visibility + '&case=' + item.key,
    item => [item.name, item.note, item.takeaway, ...(item.aliases || [])]);
  return matches;
}

const workPages = {
  home: workHome,
  frameworks: frameworksPage,
  ui: uiPage,
  motion: motionPage,
  charts: chartsPage,
  cases: (_id, params) => casesPage(params)
};
