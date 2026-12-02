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
  return `<div class="work-heading">${back ? `<a class="work-back" href="#${esc(back.key)}">返回${esc(back.title)}</a>` : ''}
    <h1>${esc(title)}</h1><p>${esc(desc)}</p></div>`;
}

function workFilters(options, value, page, parameter) {
  return `<div class="work-filters" aria-label="筛选">${options.map(([key, label]) =>
    `<a href="#${page}?${parameter}=${key}"${value === key ? ' aria-current="true"' : ''}>${label}</a>`).join('')}</div>`;
}

const projectTasks = [
  ['frameworks', '搭项目骨架', '内网工作台、公网 SaaS、Agent 工作台'],
  ['charts', '选一种图表', '引用、布局、流向、交集、趋势'],
  ['ui', '找界面参考', '从成品界面里借布局和层次'],
  ['motion', '找交互做法', '试切换、重排和吸附反馈'],
  ['cases', '看完整案例', '按工作流查看截图与可借用的做法'],
  ['references', '找视觉灵感', '按标签浏览图表、叙事与交互资源站'],
  ['paths', '项目路线', '从已有的项目参考开始']
];

function taskLinks(tasks) {
  return `<div class="task-links">${tasks.map(([key, name, description]) =>
    `<a href="#${key}"><span><strong>${name}</strong><small>${description}</small></span>${workIcon('arrow')}</a>`
  ).join('')}</div>`;
}

function workFooter() {
  return '<footer class="reference-footer">FDE Playbook · 项目参考台</footer>';
}

let homeScene = null;

function unmountHome() {
  homeScene?.destroy();
  homeScene = null;
}

function workHome() {
  app.innerHTML = `<div class="work-page studio-home">
    <section class="reference-mast">
      <div class="reference-lead"><p>FDE 项目参考台</p><h1>新项目，从哪开始？</h1>
        <p>选框架、找界面、试图表。把能借用的做法带进下一次交付。</p>
        ${workLink('搜索全站 →', '#search', 'work-primary')}
      </div>
      <figure class="reference-desk">
        <div class="studio-stage-wrap"><div class="home-scene" aria-hidden="true"></div></div>
        <figcaption>框架、界面、动效、图表与案例</figcaption>
      </figure>
    </section>
    <section class="reference-task-section"><h2>按任务开始</h2>${taskLinks(projectTasks)}</section>
    ${workFooter()}
  </div>`;
  const stage = app.querySelector('.home-scene');
  import('./home-scene.js').then(({ mountHomeScene }) => {
    if (stage.isConnected) homeScene = mountHomeScene(stage, {
      onSelect: key => { if (sections.some(section => section.key === key)) location.hash = key; }
    });
  }).catch(() => { stage.dataset.sceneState = 'fallback'; });
}

function projectRoutesPage() {
  const groups = [
    ['搭项目骨架', [['框架选型', '#frameworks']]],
    ['整理一个分析页面', [['看界面', '#ui'], ['看图表', '#charts']]],
    ['找端到端的工作流', [['浏览项目案例', '#cases']]]
  ];
  app.innerHTML = `<div class="work-page">${workHeading('项目路线', '团队路线待整理。可以先从下面几个常用入口开始。')}
    <div class="work-route-list">${groups.map(([title, links]) => `<section><h2>${title}</h2><div class="work-actions">
      ${links.map(([label, href]) => workLink(label, href)).join('')}</div></section>`).join('')}</div>${workFooter()}</div>`;
}

function frameworkUrl(scenario, compare = false) {
  return `#frameworks${compare ? '/compare' : ''}?scenario=${scenario.key}`;
}

function frameworkLinks(choice, primary = false) {
  return `<div class="work-actions">${choice.links.map(([label, url], index) =>
    workLink(label, url, primary && index === 0 ? 'work-primary' : '')).join('')}</div>`;
}

const scenarioDecisions = {
  internal: ['api', 'identity', 'storage'],
  saas: ['api', 'storage', 'identity'],
  agent: ['api', 'workflow', 'documents']
};

function decisionUrl(decision, scenario) {
  return '#frameworks/' + encodeURIComponent(decision.key)
    + (scenario ? '?scenario=' + encodeURIComponent(scenario.key) : '');
}

function decisionLinks(decisions, scenario, active) {
  return `<nav class="decision-links" aria-label="架构选型">${decisions.map(decision =>
    `<a href="${esc(decisionUrl(decision, scenario))}"${decision === active ? ' aria-current="page"' : ''}>${esc(decision.label)}${workIcon('arrow')}</a>`
  ).join('')}</nav>`;
}

function architecturePage(decision, scenario) {
  const back = scenario
    ? { key: frameworkUrl(scenario).slice(1), title: scenario.label }
    : { key: 'frameworks', title: '框架选型' };
  app.innerHTML = `<div class="work-page architecture-page">
    ${workHeading(decision.label, decision.description, back)}
    <p class="architecture-verdict">${esc(decision.tradeoff)}</p>
    <div class="architecture-choices">${decision.choices.map(choice => `<article>
      <header><h2>${esc(choice.title)}</h2><p>${esc(choice.fit)}</p></header>
      <div><dl><dt>选用理由</dt><dd>${esc(choice.why)}</dd><dt>接入工作</dt><dd>${esc(choice.work)}</dd></dl>
      ${frameworkLinks(choice)}</div>
    </article>`).join('')}</div>
    <section class="work-related"><h2>架构选型</h2>${decisionLinks(architectureDecisions, scenario, decision)}</section>
    ${workFooter()}</div>`;
}

function frameworksPage(id, params) {
  const section = sections.find(item => item.key === 'frameworks');
  const requestedScenario = starterScenarios.find(item => item.key === params.get('scenario'));
  const decision = architectureDecisions.find(item => item.key === id);
  if (decision) return architecturePage(decision, requestedScenario);
  const scenario = requestedScenario || starterScenarios[0];
  if (!scenario) {
    app.innerHTML = '<div class="work-page">' + workHeading(section.title, section.desc) + '</div>';
    return;
  }
  const [recommended, ...alternatives] = scenario.choices;
  const compare = id === 'compare';
  const priorityKeys = scenarioDecisions[scenario.key] || [];
  const related = [
    ...priorityKeys.map(key => architectureDecisions.find(item => item.key === key)).filter(Boolean),
    ...architectureDecisions.filter(item => !priorityKeys.includes(item.key))
  ];
  app.innerHTML = `<div class="work-page framework-page">
    ${workHeading(section.title, section.desc)}
    <nav class="work-filters" aria-label="项目场景">
      ${starterScenarios.map(item => `<a href="${esc(frameworkUrl(item, compare))}"${scenario === item ? ' aria-current="true"' : ''}>${esc(item.label)}</a>`).join('')}
    </nav>
    <section class="work-recommendation" aria-label="推荐起步方案">
      <div><p class="framework-verdict">推荐起点 · ${esc(scenario.label)}</p><h2>${esc(recommended.title)}</h2>
        <p>${esc(recommended.fit)}</p><p>${esc(recommended.why)}</p>${frameworkLinks(recommended, true)}</div>
      <div class="work-next"><h3>项目里还要做</h3><p>${esc(recommended.work)}</p></div>
    </section>
    ${related.length ? `<section class="scenario-decisions"><h2>这个项目还要选</h2>${decisionLinks(related, scenario)}</section>` : ''}
    <section class="work-comparison">
      <div class="work-section-head"><h2>同场景方案</h2>${workLink(compare ? '收起对比' : '展开对比', frameworkUrl(scenario, !compare))}</div>
      <p class="framework-tradeoff">${esc(scenario.tradeoff)}</p>
      <div class="reference-options">${(compare ? scenario.choices : alternatives).map(choice => `<article>
        <p>${choice === recommended ? '推荐' : '备选'}</p><h3>${esc(choice.title)}</h3><p>${esc(choice.fit)}</p>
        ${compare ? `<dl><dt>可复用</dt><dd>${esc(choice.why)}</dd><dt>仍需接入</dt><dd>${esc(choice.work)}</dd></dl>` : ''}
        ${frameworkLinks(choice)}</article>`).join('')}</div>
    </section>${workFooter()}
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

function motionDemo(key) {
  if (key === 'snap-carousel') {
    return `<div class="motion-demo"><div class="demo-snap" tabindex="0" aria-label="横向滑动切换方案">
      <article><h2>方案 A</h2><p>复用内部框架</p></article><article><h2>方案 B</h2><p>复用开源模板</p></article>
      <article><h2>方案 C</h2><p>采用自有工作台</p></article></div></div>`;
  }
  const tabs = key === 'animated-tabs';
  if (!tabs && key !== 'grid-reflow') return '';
  const labels = tabs ? ['概览', '记录', '设置'] : ['三列', '四列', '五列'];
  return `<div class="motion-demo" data-demo-index="0">
    <div class="${tabs ? 'demo-tabs' : 'demo-columns'}" role="group" aria-label="${tabs ? '当前视图' : '网格列数'}">
    ${labels.map((label, index) => `<button type="button" data-demo-option="${index}" aria-pressed="${index === 0}">${label}</button>`).join('')}</div>
    ${tabs ? '<p class="demo-current" role="status">当前视图 · 概览</p>' :
    `<div class="demo-grid">${Array.from({length:10}, (_, index) => `<div>${String(index + 1).padStart(2, '0')}</div>`).join('')}</div>`}
    </div>`;
}

function bindMotionDemo(root) {
  const demo = root.querySelector('[data-demo-index]');
  if (!demo) return;
  const buttons = [...demo.querySelectorAll('[data-demo-option]')];
  const status = demo.querySelector('[role="status"]');
  const cards = [...demo.querySelectorAll('.demo-grid > div')];
  buttons.forEach(button => {
    button.onclick = () => {
      const before = cards.map(card => card.getBoundingClientRect());
      demo.dataset.demoIndex = button.dataset.demoOption;
      for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
      if (status) status.textContent = '当前视图 · ' + button.textContent;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      cards.forEach((card, index) => {
        const after = card.getBoundingClientRect();
        card.getAnimations().forEach(animation => animation.cancel());
        card.animate([
          { transform: `translate(${before[index].x-after.x}px,${before[index].y-after.y}px)` },
          { transform: 'none' }
        ], { duration: 280, easing: 'ease-out' });
      });
    };
  });
}

function sampleGallery(items) {
  return `<div class="sample-index">${items.map(({name, note, image, href, meta}) => `<a class="sample-index-card" href="${esc(href)}">
    ${image ? `<img src="${esc(image)}" alt="" loading="lazy">` : ''}
    <div><h2>${esc(name)}</h2><p>${esc(note)}</p><small>${esc(meta || '查看样例')}</small></div>${workIcon('arrow')}
  </a>`).join('')}</div>`;
}

function motionPage(id) {
  const active = motionSamples.find(item => item.key === id);
  if (!active) {
    const gallery = motionSamples.map(item => ({...item, image:item.preview.poster, href:'#motion/' + item.key, meta:'试交互与看录屏'}));
    app.innerHTML = `<div class="work-page">${workHeading('交互动效', '挑一种交互，打开后试一遍并查看原始录屏。')}${sampleGallery(gallery)}${workFooter()}</div>`;
    return;
  }
  const demo = active && motionDemo(active.key);
  app.innerHTML = `<div class="work-page motion-page">
    ${workHeading(active.name, active.note, {key:'motion', title:'交互动效'})}
    ${active ? `
      <div class="work-detail reference-reading">
        <div>${demo || motionMedia(active)}${demo ? '<p class="reference-caption">可操作的原型示例</p>' : ''}</div>
        <aside><h2>原作与实现</h2>
          ${demo ? motionMedia(active) : ''}<p class="reference-caption">${esc(active.credit)}</p>
          ${workLink(active.sourceLabel, active.url)}</aside>
      </div>` : ''}${workFooter()}</div>`;
  bindMotionDemo(app);
  const button = app.querySelector('[data-motion-embed]');
  if (!button) return;
  const surface = button.previousElementSibling;
  const cover = surface.innerHTML;
  button.onclick = () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? '关闭展示' : '打开展示';
    const { type, src } = active.preview;
    surface.innerHTML = !open ? cover : type === 'html'
      ? `<iframe sandbox="allow-scripts" title="${esc(active.name)}" src="${esc(src)}"></iframe>`
      : `<img alt="${esc(active.name)}" src="${esc(src)}">`;
  };
}

function sampleTabs(samples, active, route) {
  return `<nav class="work-filters" aria-label="切换样例">${samples.map(sample => `<a href="#${route}/${encodeURIComponent(sample.key)}"
    ${sample === active ? 'aria-current="true"' : ''}>${esc(sample.name)}</a>`).join('')}</nav>`;
}

function uiPage(id) {
  const sample = uiSamples.find(item => item.key === id);
  if (!sample) {
    const gallery = uiSamples.map(item => ({...item, href:'#ui/' + item.key, meta:item.author}));
    app.innerHTML = `<div class="work-page">${workHeading('UI 样例', '先比较界面，再打开大图看信息层次与操作位置。')}${sampleGallery(gallery)}${workFooter()}</div>`;
    return;
  }
  app.innerHTML = `<div class="work-page">${workHeading(sample.name, sample.note, {key:'ui', title:'UI 样例'})}
    <div class="work-detail reference-reading">
      <figure><a href="${esc(sample.image)}" target="_blank" rel="noopener"><img src="${esc(sample.image)}" alt="${esc(sample.name)} 原作截图"></a>
      <figcaption>${esc(sample.author)} · 点截图看原尺寸</figcaption></figure>
      <aside><h2>参考来源</h2><p>${esc(sample.author)}</p>${workLink('打开原作', sample.url)}</aside>
    </div>${workFooter()}</div>`;
}

function caseScreenshots(item) {
  if (item.screenshots?.length) return item.screenshots;
  if (!item.image) return [];
  return [{ src: item.image, caption: item.imageAlt || item.name + ' 界面预览', source: item.url }];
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

function caseUrl(item) {
  return '#cases?' + new URLSearchParams({ type: item.visibility, case: item.key });
}

function casesPage(params) {
  const hasPrivate = featuredCases.some(item => item.visibility === 'private');
  const requested = params.get('type');
  const directCase = featuredCases.find(item => item.key === params.get('case'));
  const team = hasPrivate && (directCase?.visibility === 'private' || (!directCase && ['private', 'team'].includes(requested)));
  const visibility = team ? 'private' : 'public';
  const active = directCase;
  const shots = active ? caseScreenshots(active) : [];
  const requestedShot = Number(params.get('shot'));
  const shot = directCase && Number.isInteger(requestedShot) && requestedShot >= 1 && requestedShot <= shots.length ? requestedShot : 1;
  if (params.has('case') || params.has('shot') || ['team','external','all'].includes(requested)) {
    const canonical = directCase ? caseUrl(directCase) + (params.has('shot') && shots.length ? '&shot=' + shot : '')
      : '#cases?type=' + visibility;
    if (location.hash !== canonical) history.replaceState(null, '', canonical);
  }
  const section = {key:'cases', title:'项目案例'};
  if (!active) {
    const groups = hasPrivate && !['public','external','private','team'].includes(requested) ? ['public','private'] : [visibility];
    app.innerHTML = `<div class="work-page">${workHeading('项目案例', '比较不同项目的工作流，打开截图看每一步的具体做法。')}
      ${groups.map(type => `<section class="sample-index-group"><h2>${type === 'private' ? '团队案例' : '公开案例'}</h2>
        ${sampleGallery(featuredCases.filter(item => item.visibility === type).map(item => ({
          ...item, image:caseScreenshots(item)[0]?.src, href:caseUrl(item),
          meta:caseScreenshots(item).length + ' 张截图'
        })))}</section>`).join('')}${workFooter()}</div>`;
    return;
  }
  app.innerHTML = `<div class="work-page case-detail reference-case-page">
    ${workHeading(active.name, active.note, section)}
    ${active ? `<header class="reference-case-head">
      ${workLink(active.linkLabel || '打开项目', active.url)}</header>
    <div class="work-detail reference-reading"><div class="reference-case-visual"></div>
      <aside><h2>可以借用的做法</h2><p>${esc(active.takeaway)}</p>
      <div class="work-actions">${(active.links || []).map(([label, url]) => workLink(label, url)).join('')}</div>
      ${active.license ? workLink('项目许可与署名', active.license.file) : ''}</aside></div>` : ''}
    ${workFooter()}</div>`;
  if (shots.length) app.querySelector('.reference-case-visual').append(caseGallery(active, shots, shot - 1));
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

function chartGallery(charts, preview) {
  return `<div class="chart-gallery">${charts.map(chart => `<a class="chart-gallery-card" href="#charts/${encodeURIComponent(chart.key)}">
    <div class="chart-gallery-preview" aria-hidden="true">${preview(chart)}</div>
    <div class="chart-gallery-label"><div><h2>${esc(chart.name)}</h2><p>${esc(chart.goal)}</p></div>${workIcon('arrow')}</div>
  </a>`).join('')}</div>`;
}

function basicChartPage(chart) {
  const table = `<table class="work-data-table"><thead><tr>${chart.fields.map(field => `<th scope="col">${field}</th>`).join('')}</tr></thead>
    <tbody>${chart.rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const code = esc('const option = ' + JSON.stringify(chartOption(chart), null, 2) + ';');
  app.innerHTML = `<div class="work-page">${workHeading('基础图表', '柱状图、折线图、直方图和散点图。', sections.find(item => item.key === 'charts'))}
    ${sampleTabs(basicChartSamples, chart, 'charts')}
    <div class="work-detail work-chart-detail"><figure><svg viewBox="0 0 400 225" class="work-plot" role="img" aria-label="${esc(chart.goal)}">${axisPlot(chart)}</svg><figcaption>${esc(chart.goal)} · 示例数据</figcaption></figure>
      <aside><h2>需要的数据字段</h2><p>${chart.fields.join('、')}</p>
      <details><summary>查看示例数据</summary>${table}</details>
      <div class="work-actions">${workLink('ECharts 示例库', 'https://echarts.apache.org/examples/zh/index.html', 'work-primary')}</div></aside></div>
    <details class="work-code"><summary>查看 ECharts 配置示例</summary><pre><code>${code}</code></pre></details>${workFooter()}</div>`;
}

function chartMedia(chart, detail = false) {
  if (chart.figures?.length) {
    if (!detail) {
      const cover = chart.figures[0];
      return `<img class="archived-chart chart-original" loading="lazy" src="${esc(chart.cover || cover.src)}" alt="${esc(cover.caption)}">`;
    }
    return chart.figures.map(figure => `<figure class="chart-original-figure">
      <a href="${esc(figure.src)}" target="_blank" rel="noopener noreferrer" aria-label="查看原图 · ${esc(figure.caption)}">
        <img class="archived-chart" src="${esc(figure.src)}" alt="${esc(figure.caption)}">
      </a><figcaption><span>${esc(figure.caption)}</span> ${workLink('来源', figure.url)} ${workLink('放大原图', figure.src)}</figcaption>
    </figure>`).join('') + (chart.preview.type === 'renderer'
      ? `<details><summary>试用交互示例</summary>${renderChartPreview(chart, true)}</details>` : '');
  }
  const media = chart.preview;
  if (media.type === 'plate') return `<img class="archived-chart chart-plate" src="chart-plates/${encodeURIComponent(chart.key)}.svg" alt="${esc(chart.goal)}" ${detail ? '' : 'loading="lazy"'}>`;
  if (media.type === 'renderer') return renderChartPreview(chart, detail);
  if (media.type === 'image' || (!detail && media.poster)) {
    return `<img class="archived-chart" src="${esc(media.poster || media.src)}" alt="${esc(chart.name)}">`;
  }
  if (media.type === 'video') return `<video class="archived-chart" ${detail ? 'controls' : 'muted'} playsinline preload="metadata" src="${esc(media.src)}"></video>`;
  return detail
    ? `<iframe class="archived-chart" title="${esc(chart.name)}" sandbox="allow-scripts" src="${esc(media.src)}"></iframe>`
    : `<span class="work-link">打开${esc(chart.name)}预览</span>`;
}

const chartFamilies = [
  ['all', '全部'],
  ['connections', '关系与流向'],
  ['composition', '构成与重叠'],
  ['trends', '趋势与竞争'],
  ['distributions', '分布']
];
const chartGroups = {
  'edge-bundle': 'connections',
  'zoom-sunburst': 'composition',
  sankey: 'connections',
  upset: 'composition',
  cohort: 'trends',
  bump: 'trends',
  ridgeline: 'distributions',
  'survey-balance': 'composition',
  'linked-timeline': 'connections',
  'before-after-movement': 'trends'
};

const intelligenceLayers = [
  ['macro', '宏观知识全景', '看领域的整体分布、热点和技术分支。'],
  ['relation', '关系网络', '沿引用、合作和迁移路径，找到实体间的联系。'],
  ['deep', '深度知识分析', '比较属性、成熟度和演进轨迹，判断差异出现在哪里。']
];

function chartsPage(id, params) {
  const section = sections.find(item => item.key === 'charts');
  const chart = chartSamples.find(item => item.key === id);
  if (chart) {
    app.innerHTML = `<div class="work-page">${workHeading(chart.name, chart.goal, section)}
      <div class="work-detail chart-feature-detail reference-reading">
        <div class="chart-feature-stage">${chartMedia(chart, true)}</div>
        <aside>
          <h2>什么时候用</h2><p>${esc(chart.fit)}</p>
          <h2>需要准备的数据</h2><p>${esc(chart.data)}</p>
          <div class="work-actions">${workLink(chart.source.label, chart.source.url)}${chart.codeUrl ? workLink('看原作源码', chart.codeUrl) : ''}</div>
          ${all[chart.catalogId]?.sources?.length ? `<p class="chart-inspiration">${workLink('看收藏来源', all[chart.catalogId].sources[0].url)}</p>` : ''}
        </aside>
      </div>${workFooter()}</div>`;
    if (chart.preview.type === 'renderer') bindChartPreview(app.querySelector('.chart-feature-stage'), chart);
    return;
  }
  const basic = basicChartSamples.find(item => item.key === id);
  if (basic) {
    basicChartPage(basic);
    return;
  }
  if (id === 'basic') {
    app.innerHTML = `<div class="work-page">${workHeading('基础图表', '打开任一图表查看示例数据和实现。', section)}
      ${chartGallery(basicChartSamples, item => `<svg class="work-plot" viewBox="0 0 400 225">${axisPlot(item)}</svg>`)}
      ${workFooter()}</div>`;
    return;
  }
  const family = params.get('family');
  const goal = params.get('goal');
  const selected = chartFamilies.some(([key]) => key === family) ? family : 'all';
  const samples = chartSamples.filter(item => {
    const group = chartGroups[item.key] || {relation:'connections',flow:'connections',hierarchy:'composition',composition:'composition',trend:'trends',distribution:'distributions'}[item.group];
    return (selected === 'all' || group === selected) && (!goal || item.group === goal);
  });
  const sectionsByLayer = [...intelligenceLayers, ['', '更多图形', '']].map(([key, title, description]) => {
    const rows = samples.filter(item => (item.layer || '') === key);
    if (!rows.length) return '';
    return `<section class="chart-layer"><h2>${title}</h2><p>${description}</p>${chartGallery(rows, item => chartMedia(item))}</section>`;
  }).join('');
  app.innerHTML = `<div class="work-page">
    ${workHeading('图表库', '从知识全景到实体关系，再到多维比较。选一张图，查看数据要求和原作。')}
    <section class="reference-chart-index" aria-label="图表预览">
      ${workFilters(chartFamilies, selected, 'charts', 'family')}
      ${samples.length ? sectionsByLayer : '<p>这一分类暂无图表。</p>'}
      ${workLink('查看基础图表 →', '#charts/basic')}
    </section>${workFooter()}</div>`;
}

function visualReferencesPage(_id, params) {
  const requestedTag = params.get('tag');
  const filtered = visualReferences.filter(reference => reference.tags.includes(requestedTag));
  const matching = filtered.length ? filtered : visualReferences;
  const external = (label, url) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${workIcon('external')}</a>`;
  app.innerHTML = `<div class="work-page visual-references-page">
    ${workHeading('视觉参考', '值得收藏的图表、数据叙事和交互资源站。')}
    ${filtered.length ? '<a class="work-back" href="#references">查看全部参考</a>' : ''}
    <ul class="reference-list">${matching.map(reference => `<li class="reference-site">
      <h2>${external(reference.name, reference.url)}</h2>
      <p>${esc(reference.note)} ${reference.example ? external(reference.example.label, reference.example.url) : ''}</p>
      <p class="reference-tags">${reference.tags.map(esc).join(' · ')}</p>
    </li>`).join('')}</ul>${workFooter()}</div>`;
}

function searchSuggestions(query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const includes = value => words.every(word => value.toLowerCase().includes(word));
  const matches = [];
  sections.forEach(section => {
    if (words.length && includes(section.title)) matches.push({ title: section.title, url: '#' + section.key, label: '分类' });
  });
  const add = (items, label, href, fields) => {
    items.forEach(item => {
      if (includes(fields(item).join(' '))) {
        matches.push({ title: item.title || item.name, url: href(item), label, detail: item.goal || item.note || item.fit || item.author });
      }
    });
  };
  starterScenarios.forEach(scenario => {
    add(scenario.choices, '框架方案', item => frameworkUrl(scenario, item !== scenario.choices[0]),
      item => item === scenario.choices[0] ? [scenario.label, item.title] : [item.title]);
  });
  architectureDecisions.forEach(decision => {
    const titles = decision.choices.map(choice => choice.title).join('、');
    const text = [decision.label, decision.description, decision.tradeoff, titles,
      ...decision.choices.map(choice => [choice.fit, choice.why, choice.work].join(' '))].join(' ');
    if (includes(text)) matches.push({title: decision.label, url: decisionUrl(decision), label: '框架方案', detail: titles});
  });
  add(uiSamples, 'UI 样例', item => '#ui/' + item.key, item => [item.name, item.author, item.note]);
  add(motionSamples, '交互动效', item => '#motion/' + item.key,
    item => ['交互动效', '动画', item.name, item.note, ...item.aliases]);
  add(chartSamples, '图表样例', item => '#charts/' + item.key, item => [item.name, item.goal, item.fit, ...item.aliases]);
  add(basicChartSamples, '图表样例', item => '#charts/' + item.key, item => [item.name, item.goal, ...item.fields]);
  add(visualReferences, '视觉参考', () => '#references', item => [item.name,item.note,...item.tags]);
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
  cases: (_id, params) => casesPage(params),
  references: visualReferencesPage,
  paths: projectRoutesPage
};
