// The gallery and its interactive detail pages share these illustrative datasets.
const { renderChartPreview, bindChartPreview, mountRankStory } = (() => {
  const colors = ['#3d529c', '#b15438', '#309478'];
  const flowInks = ['#344c72', '#667e9b', '#9caebf'];
  const sectors = [
    { name: '储能', nodes: ['固态电池', '负极材料', '电池管理', '热管理', '快充'] },
    { name: '智算', nodes: ['芯片封装', '边缘计算', '模型压缩', '并行计算', '智能调度'] },
    { name: '感知', nodes: ['视觉传感', '环境监测', '激光雷达', '信号处理', '传感融合'] }
  ];
  const citations = [
    [0, 1, 8], [0, 3, 5], [1, 4, 3], [2, 3, 7], [2, 4, 6], [4, 0, 4],
    [5, 6, 9], [5, 8, 6], [6, 7, 5], [7, 8, 3], [8, 9, 7], [9, 6, 4],
    [10, 13, 8], [10, 14, 4], [11, 13, 5], [12, 14, 6], [14, 13, 4],
    [2, 6, 6], [2, 9, 4], [2, 11, 7], [3, 11, 5], [4, 9, 4],
    [5, 3, 3], [6, 10, 6], [7, 14, 4], [9, 2, 5], [10, 7, 6],
    [11, 2, 3], [12, 6, 3], [13, 8, 5], [14, 6, 8]
  ];
  const techNodes = sectors.flatMap(({ name, nodes }, group) =>
    nodes.map((node, j) => ({ name: node, sector: name, group, angle: group * 120 + 13 + j * 23.5 })));
  const portfolios = [
    ['储能', '电池材料', '正极', 16], ['储能', '电池材料', '电解质', 11],
    ['储能', '电池系统', '热管理', 9], ['储能', '电池系统', '快充', 6],
    ['智算', '计算架构', '边缘', 10], ['智算', '计算架构', '并行', 8],
    ['智算', '模型效率', '量化', 10], ['智算', '模型效率', '剪枝', 6],
    ['感知', '光学感知', '视觉', 8], ['感知', '光学感知', '激光', 6],
    ['感知', '多源融合', '校准', 6], ['感知', '多源融合', '配准', 4]
  ];
  const routes = [
    ['检索', '自动提取', '采纳', 26], ['检索', '自动提取', '待补充', 9],
    ['检索', '人工复核', '采纳', 12], ['检索', '人工复核', '归档', 5],
    ['订阅', '自动提取', '采纳', 10], ['订阅', '自动提取', '待补充', 5],
    ['订阅', '人工复核', '采纳', 8], ['订阅', '人工复核', '归档', 7],
    ['上传', '自动提取', '待补充', 4], ['上传', '人工复核', '采纳', 8],
    ['上传', '人工复核', '归档', 6]
  ];

  const sum = (rows, column) => rows.reduce((total, row) => total + row[column], 0);
  const unique = (rows, column) => [...new Set(rows.map(row => row[column]))];
  const point = (cx, cy, r, angle) => {
    const rad = (angle - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  const coords = ([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`;
  function arc(cx, cy, r, start, end) {
    return `M${coords(point(cx, cy, r, start))} A${r},${r} 0 ${end - start > 180 ? 1 : 0} 1 ${coords(point(cx, cy, r, end))}`;
  }
  function wedge(cx, cy, inner, outer, start, end) {
    const large = end - start > 180 ? 1 : 0;
    return `${arc(cx, cy, outer, start, end)} L${coords(point(cx, cy, inner, end))}
      A${inner},${inner} 0 ${large} 0 ${coords(point(cx, cy, inner, start))} Z`;
  }
  function textAt(x, y, value, size = 12, attrs = '') {
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" ${attrs}>${value}</text>`;
  }
  function swatches(names, active = '', palette = colors) {
    return `<div class="pv-legend">${names.map((name, index) => `<span${active && name !== active ? ' class="pv-subdued"' : ''}><i style="background:${palette[index]}"></i>${name}</span>`).join('')}</div>`;
  }

  function citationView(selection) {
    const group = sectors.findIndex(sector => sector.name === selection);
    const focus = techNodes.findIndex(node => node.name === selection);
    const selected = index => group >= 0 ? techNodes[index].group === group : index === focus;
    const relevant = ([from, to]) => !selection || selected(from) || selected(to);
    const degree = citations.filter(relevant);
    const visibleNodes = new Set(degree.flatMap(([from, to]) => [from, to]));
    const cx = 240, cy = 143, r = 89;
    const nodes = techNodes.map(node => point(cx, cy, r, node.angle));
    const parents = sectors.map((_, g) => point(cx, cy, r * .62, g * 120 + 60));
    function curve(a, b) {
      const start = nodes[a], end = nodes[b];
      const ga = techNodes[a].group, gb = techNodes[b].group;
      if (ga === gb) return `M${coords(start)} Q${coords(parents[ga])} ${coords(end)}`;
      // Bend through both branch ancestors and a softened common-root point.
      const root = [(cx + (start[0] + end[0]) / 2) / 2, (cy + (start[1] + end[1]) / 2) / 2];
      const mid = [(parents[ga][0] + root[0]) / 2, (parents[ga][1] + root[1]) / 2];
      const next = [(parents[gb][0] + root[0]) / 2, (parents[gb][1] + root[1]) / 2];
      return `M${coords(start)} Q${coords(parents[ga])} ${coords(mid)} Q${coords(root)} ${coords(next)} Q${coords(parents[gb])} ${coords(end)}`;
    }
    const lines = [...citations].sort((a, b) => Number(relevant(a)) - Number(relevant(b))).map(([a, b, count]) => {
      const show = relevant([a, b]);
      return `<path d="${curve(a, b)}" fill="none" stroke="${colors[techNodes[a].group]}" stroke-width="${1.15 + count / 3.3}" opacity="${show ? (selection ? 1 : .86) : .10}"><title>${techNodes[a].name} → ${techNodes[b].name} · ${count} 次</title></path>`;
    }).join('');
    const arcs = sectors.map(({name}, i) => `<path d="${arc(cx, cy, r + 7, i * 120 + 3, i * 120 + 116)}" fill="none" stroke="${colors[i]}" stroke-width="5" stroke-linecap="round" data-pv-choice="${name}"><title>${name}</title></path>`).join('');
    const labels = techNodes.map(({name, group: g, angle}, i) => {
      const [x, y] = nodes[i], [tx, ty] = point(cx, cy, r + 16, angle);
      const flip = angle > 180;
      const size = selected(i) ? 4.9 : 3.8;
      const marker = g === 0 ? `<circle r="${size}"/>`
        : `<rect x="${-size}" y="${-size}" width="${2 * size}" height="${2 * size}" ${g === 2 ? 'transform="rotate(45) scale(.82)"' : ''}/>`;
      return `<g data-pv-choice="${name}" opacity="${visibleNodes.has(i) ? 1 : .32}"><title>${sectors[g].name} · ${name}</title>
        <g transform="translate(${x} ${y})" fill="${colors[g]}" stroke="var(--pv-surface)" stroke-width="1.1">${marker}</g>
        <text transform="translate(${tx},${ty}) rotate(${angle - 90 + (flip ? 180 : 0)})" text-anchor="${flip ? 'end' : 'start'}" dominant-baseline="central" font-size="11.5">${name}</text></g>`;
    }).join('');
    return { drawing: lines + arcs + labels, legend: swatches(sectors.map(s => s.name)),
      readout: selection ? `${selection}相关 · ${degree.length} 组引用，共 ${sum(degree, 2)} 次` : `15 个技术节点 · ${citations.length} 组引用，线越粗表示次数越多`,
      rows: degree.map(([a,b,val]) => [techNodes[a].sector + ' / ' + techNodes[a].name, techNodes[b].sector + ' / ' + techNodes[b].name, val]) };
  }

  function sunburstView(selection) {
    const path = selection ? selection.split('/') : [];
    const visible = portfolios.filter(row => path.every((name, depth) => row[depth] === name));
    const total = sum(visible, 3), cx = 240, cy = 143, inner = 44, outer = 129;
    const levels = 3 - path.length;
    function bands(rows, prefix, start, end) {
      const column = prefix.length;
      const radius = inner + (column - path.length) * (outer - inner) / levels;
      const outside = radius + (outer - inner) / levels;
      let angle = start;
      const totalHere = sum(rows, 3);
      return unique(rows, column).map((name, i) => {
        const children = rows.filter(row => row[column] === name);
        const count = sum(children, 3);
        const a = angle;
        angle += (end - start) * count / totalHere;
        const next = [...prefix, name];
        const nodePath = next.join('/');
        const color = colors[sectors.findIndex(s => s.name === children[0][0])];
        const opacity = [.94, .77, .62][column] - (column > 0 && i % 2 ? .06 : 0);
        const title = `${next.join(' / ')} · ${count} 件`;
        const half = (angle + a) / 2;
        const [x, y] = point(cx, cy, (outside + radius) / 2, half);
        const arcLength = (outside + radius) * .5 * (angle - a) * Math.PI / 180;
        const show = arcLength > name.length * 12.2 + 8;
        const rotation = half > 90 && half < 270 ? half - 180 : half;
        const sector = `<g${column < 2 ? ` data-pv-choice="${nodePath}"` : ''}><title>${title}</title>
          <path d="${wedge(cx, cy, radius, outside, a, angle)}" fill="${color}" fill-opacity="${opacity}" stroke="var(--pv-surface)" stroke-width="1.7"/>
          ${show ? textAt(x, y, name, 12.2, `class="pv-ring-label" transform="rotate(${rotation},${x},${y})"`) : ''}</g>`;
        return sector + (column < 2 ? bands(children, next, a, angle) : '');
      }).join('');
    }
    const center = textAt(cx, cy - 6, total, 27, 'font-weight="650"') + textAt(cx, cy + 15, '件专利', 11);
    const overall = sum(portfolios, 3);
    return { drawing: bands(visible, path, 0, 360) + center, legend: swatches(sectors.map(s => s.name), path[0]),
      readout: selection ? `${path.join(' / ')} · 占总数 ${Math.round(total / overall * 100)}%` : '全部技术 · 扇区角度表示专利数量占比',
      rows: visible };
  }

  function sankeyView(selection) {
    const x = [67, 240, 412], width = 10, unit = 1.58;
    const names = [0, 1, 2].map(col => unique(routes, col));
    const order = (a, b) => a - b;
    const positions = [0, 1, 2].map(col => {
      const group = {};
      const span = sum(routes, 3) * unit + 18 * (names[col].length - 1);
      let top = 152 - span / 2;
      names[col].forEach(node => {
        const ids = routes.map((_, i) => i).filter(i => routes[i][col] === node);
        if (col === 0) ids.sort((a,b) => names[1].indexOf(routes[a][1]) - names[1].indexOf(routes[b][1]) || order(a,b));
        if (col === 1) ids.sort((a,b) => names[0].indexOf(routes[a][0]) - names[0].indexOf(routes[b][0]) || order(a,b));
        if (col === 2) ids.sort((a,b) => names[1].indexOf(routes[a][1]) - names[1].indexOf(routes[b][1]) || order(a,b));
        const y = top, slices = {};
        ids.forEach(i => { const h = routes[i][3] * unit; slices[i] = top + h / 2; top += h; });
        group[node] = { y, h: top - y, slices };
        top += 18;
      });
      return group;
    });
    const matches = row => !selection || row.slice(0, 3).includes(selection);
    const rows = routes.filter(matches);
    const links = routes.map((row, id) => {
      const color = flowInks[names[0].indexOf(row[0])];
      return [0, 1].map(col => {
        const from = positions[col][row[col]].slices[id], to = positions[col+1][row[col+1]].slices[id];
        const a = x[col] + width / 2, b = x[col+1] - width / 2, mid = (a+b)/2;
        return `<path d="M${a},${from} C${mid},${from} ${mid},${to} ${b},${to}" fill="none" stroke="${color}" stroke-width="${row[3]*unit}" opacity="${matches(row) ? .85 : .1}"><title>${row.slice(0,3).join(' → ')} · ${row[3]} 项任务</title></path>`;
      }).join('');
    }).join('');
    const blocks = names.map((column, i) => {
      const header = textAt(x[i], 20, ['来源', '处理', '结果'][i], 13, 'class="pv-stage-label"');
      return header + column.map((name, j) => {
        const { y, h } = positions[i][name];
        const count = sum(rows.filter(row => row[i] === name), 3);
        const color = i === 0 ? flowInks[j] : '#606b71';
        const labelX = i === 0 ? x[i] - 10 : i === 2 ? x[i] + 10 : x[i];
        const anchor = ['end', 'middle', 'start'][i];
        const labelY = i === 1 ? y - 8 : y + h/2 - 4;
        return `<g data-pv-choice="${name}" opacity="${count ? 1 : .32}"><title>${name} · ${count} 项</title>
          <rect x="${x[i]-width/2}" y="${y}" width="${width}" height="${h}" rx="2" fill="${color}"/>
          <text x="${labelX}" y="${labelY}" text-anchor="${anchor}" font-size="12" class="pv-node-label">${name}</text>
          ${i === 1 ? '' : `<text x="${labelX}" y="${labelY+16}" text-anchor="${anchor}" font-size="11">${count}</text>`}</g>`;
      }).join('');
    }).join('');
    return { drawing: links + blocks, legend: swatches(names[0], '', flowInks),
      readout: selection ? `经过${selection} · ${sum(rows,3)} 项任务，${rows.length} 条路径` : `${sum(routes,3)} 项任务 · 颜色跟随来源，带宽表示任务数`,
      rows };
  }

  const topics = ['材料', '工艺', '检测', '控制'];
  // Each family belongs to exactly one of these membership patterns.
  const intersections = [
    [[0,1],32], [[1],24], [[1,2],18], [[0],14], [[2,3],12],
    [[0,1,2],9], [[1,3],7], [[0,2,3],5], [[0,1,2,3],3]
  ];
  function intersectionView(selected) {
    const rows = [];
    const labels = topics.map((name,i) => textAt(48,153+i*31,name)).join('');
    const marks = intersections.map(([members,count],col) => {
      const match = !selected || members.includes(topics.indexOf(selected));
      const names = members.map(i => topics[i]).join(' + ');
      if (match) rows.push([names,count]);
      const x = 91+col*43;
      const dots = topics.map((_,i) => '<circle cx="'+x+'" cy="'+(153+i*31)+'" r="5" fill="'+(members.includes(i)?'#374b67':'#d3d5cf')+'"/>').join('');
      return `<g opacity="${match?1:.2}"><title>${names} · ${count} 族</title>
        <rect x="${x-11}" y="${125-count*2.9}" width="22" height="${count*2.9}" fill="#576f90"/>
        ${textAt(x,115-count*2.9,count)}<path d="M${x} ${153+members[0]*31} V${153+members.at(-1)*31}" stroke="#374b67" stroke-width="3"/>${dots}</g>`;
    }).join('');
    return {drawing:labels+marks,legend:'亮点为命中标签 · 柱高为家族数',readout:`${rows.length} 种互斥组合，共 ${sum(rows,1)} 个专利族`,rows};
  }

  const cohortYears = ['2019','2020','2021','2022','2023'];
  const citedShares = [[12,27,38,46,54],[15,32,44,51,null],[16,35,48,null,null],[20,37,null,null,null],[21,null,null,null,null]];
  function cohortView(selected) {
    const rows = [];
    let drawing = '';
    for (let age=0; age<5; age++) drawing += textAt(122+age*71,30,'第 '+(age+1)+' 年');
    cohortYears.forEach((year,i) => {
      drawing += textAt(51,65+42*i,year);
      citedShares[i].forEach((share,age) => {
        const x=122+age*71, y=65+42*i;
        const value=share===null?'—':share+'%';
        if (!selected || selected===year) rows.push([year,age+1,share===null?'未满观察期':value]);
        drawing += `<g data-pv-choice="${year}" opacity="${!selected||selected===year?1:.24}"><title>${year} 队列 · 第 ${age+1} 年 · ${value}</title>
          <rect x="${x-33}" y="${y-19}" width="66" height="38" rx="3" fill="${share===null?'#e6e4dd':'#287260'}" fill-opacity="${share===null?1:.08+share/97}"/>
          ${textAt(x,y,value)}</g>`;
      });
    });
    return {drawing,legend:'累计获引比例 · — 未满观察期',readout:'各队列各含 100 个专利族。沿同一列比较相同观察时长。',rows};
  }

  const firms=['甲研究院','乙科技','丙工业'];
  const years=[2019,2020,2021,2022,2023];
  const counts=[[32,35,38,45,53],[24,30,41,54,62],[18,38,48,47,46]];
  function rankView(selected) {
    const rows=[];
    let drawing=years.map((year,i)=>textAt(50+i*80,250,year)).join('');
    firms.forEach((name,i)=>{
      const points=counts[i].map((n,j)=>{
        const rank=1+counts.filter(series=>series[j]>n).length;
        if (!selected||selected===name) rows.push([name,years[j],n,rank]);
        return [50+j*80,49+78*(rank-1),rank];
      });
      const marks=points.map(([x,y,rank],j)=>`<circle cx="${x}" cy="${y}" r="6" fill="${colors[i]}"><title>${name} · ${years[j]} · ${counts[i][j]} 族 · 第 ${rank}</title></circle>`).join('');
      drawing+=`<g data-pv-choice="${name}" opacity="${!selected||selected===name?1:.18}"><polyline points="${points.map(([x,y])=>x+','+y).join(' ')}" fill="none" stroke="${colors[i]}" stroke-width="3"/>${marks}${textAt(408,points.at(-1)[1],name)}</g>`;
    });
    return {drawing,legend:swatches(firms,selected),readout:'按最早优先权年统计家族数，在三家申请人内排名。点节点可聚焦申请人。',rows};
  }

  function mountRankStory(root) {
    let year = 3;
    let measure = 'rank';
    const inks = ['#b0a292', '#adf0c7', '#899fe3'];
    const order = index => firms.map((name, i) => ({name, i, value:counts[i][index]}))
      .sort((a,b) => b.value-a.value);
    const x = i => 48+i*123;
    const y = (firm,index) => measure === 'rank'
      ? 45+79*order(index).findIndex(item=>item.i===firm)
      : 233-counts[firm][index]*3;
    function draw() {
      const leaders=order(year);
      const axis=measure==='rank' ? [[45,'第 1'],[124,'第 2'],[203,'第 3']] : [[53,'60'],[113,'40'],[173,'20']];
      const grid=axis.map(([v,label])=>`<path d="M48 ${v}H540" stroke="#39433f" stroke-dasharray="2 6"/>${textAt(19,v,label,12)}`).join('');
      const lines=firms.map((name,i)=>{
        const path=years.map((_,j)=>[x(j),y(i,j)]);
        const trace=path.map(([px,py],j)=>j?`C${px-62},${path[j-1][1]} ${px-62},${py} ${px},${py}`:`M${px},${py}`).join(' ');
        const points=path.map(([px,py],j)=>`<circle cx="${px}" cy="${py}" r="${j===year?6:3}" fill="${inks[i]}" stroke="#18221e" stroke-width="2"><title>${name} · ${years[j]} · ${counts[i][j]} 族</title></circle>`).join('');
        return `<path d="${trace}" fill="none" stroke="${inks[i]}" stroke-width="${i===leaders[0].i?4:2.5}"/>${points}`;
      }).join('');
      root.querySelector('svg').innerHTML=grid+`<rect x="${x(year)-17}" y="24" width="34" height="211" rx="14" fill="#d8f0df" opacity=".07"/>`+lines;
      const margin = leaders[0].value-leaders[1].value;
      const priorGap = year ? counts[leaders[1].i][year-1]-counts[leaders[0].i][year-1] : 0;
      root.querySelector('.rank-intro h2').textContent = priorGap > 0
        ? '从落后 '+priorGap+' 族，到领先 '+margin+' 族。'
        : leaders[0].name+'以 '+leaders[0].value+' 族领跑。';
      root.querySelector('.rank-result').textContent=leaders[0].name+'领先 '+(leaders[0].value-leaders[1].value)+' 族';
      root.querySelector('.rank-note').textContent=year && order(year-1)[0].i!==leaders[0].i
        ? years[year-1]+' 年的第一名是'+order(year-1)[0].name+'。'
        : year ? leaders[0].name+'延续了上一年的领先位置。' : '从这一年开始追踪三家申请人。';
      root.querySelector('ol').innerHTML=leaders.map(({name,i,value})=>`<li><i style="background:${inks[i]}"></i>${name}<strong>${value} <small>族</small></strong></li>`).join('');
      root.querySelectorAll('[data-year]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.year===year)));
      root.querySelectorAll('[data-measure]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.measure===measure)));
    }
    root.innerHTML=`<div class="rank-intro"><div class="rank-meta">竞争位次变迁图 · 示例数据</div><h2></h2><a href="#charts/bump">查看数据与实现 ↗</a></div>
      <div class="rank-plot"><div class="rank-modes" role="group" aria-label="图表纵轴"><button data-measure="rank">看排名</button><button data-measure="count">看族数</button></div><svg viewBox="0 0 590 238" role="img" aria-label="三家申请人五年竞争变化"></svg>
      <div class="rank-years" role="group" aria-label="选择分析年份">${years.map((yr,i)=>`<button style="left:${x(i)/590*100}%" data-year="${i}">${yr}</button>`).join('')}</div></div>
      <div class="rank-detail" aria-live="polite"><h3 class="rank-result"></h3><p class="rank-note"></p><ol></ol></div>`;
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.hasAttribute('data-year'))year=+b.dataset.year;
      if(b.dataset.measure)measure=b.dataset.measure;
      draw();
    };
    draw();
  }

  const specs = {
    upset: {label:'技术标签交集',filter:'包含标签',columns:['精确组合','专利族数'],groups:[['技术标签',topics]],draw:intersectionView},
    cohort: {label:'同龄专利族获引率',filter:'首次公开年',columns:['首次公开年','观察年数','累计获引率'],groups:[['公开队列',cohortYears]],draw:cohortView},
    bump: {label:'申请人位次变化',filter:'关注申请人',columns:['申请人','最早优先权年','专利族数','名次'],groups:[['申请人',firms]],draw:rankView},
    'edge-bundle': {
      label: '技术引用关系', filter: '聚焦范围', columns: ['引用方（领域 / 节点）', '被引方（领域 / 节点）', '引用次数'],
      groups: [['技术领域', sectors.map(s => s.name)], ...sectors.map(s => [s.name, s.nodes])],
      draw: citationView
    },
    'zoom-sunburst': {
      label: '技术布局占比', filter: '查看层级', columns: ['一级方向', '二级方向', '技术主题', '专利件数'],
      groups: unique(portfolios, 0).map(name => [name, [name, ...unique(portfolios.filter(row => row[0] === name), 1).map(sub => name + '/' + sub)]]),
      draw: sunburstView
    },
    sankey: {
      label: '任务流向', filter: '追踪节点', columns: ['来源', '处理方式', '结果', '任务数'],
      groups: ['来源', '处理方式', '结果'].map((name, col) => [name, unique(routes, col)]),
      draw: sankeyView
    }
  };

  function illustration(view, label, expandRadial) {
    const box = expandRadial ? '50 -18 380 320' : '0 -18 480 320';
    return `<svg class="pv-svg" viewBox="${box}" role="img" aria-label="${label}，示例数据">${view.drawing}</svg>`;
  }
  function dataRows(rows) {
    return rows.map(row => '<tr>' + row.map(value => `<td>${value}</td>`).join('') + '</tr>').join('');
  }
  function renderChartPreview(chart, interactive = false) {
    const spec = specs[chart.key];
    if (!spec) return '';
    const view = spec.draw('');
    const options = () => spec.groups.map(([group, values]) => `<optgroup label="${group}">${values.map(value =>
      `<option value="${value}">${value.replace('/', ' / ')}</option>`).join('')}</optgroup>`).join('');
    return `<div class="pv-preview${interactive ? ' pv-interactive' : ''}" data-chart-preview="${chart.key}">
      ${interactive ? `<div class="pv-controls"><label>${spec.filter}<select class="pv-select"><option value="">全部</option>${options()}</select></label>
          <button type="button" class="pv-return" disabled>${chart.key === 'zoom-sunburst' ? '返回上层' : '显示全部'}</button></div>` : ''}
      <div class="pv-stage"><div class="pv-illustration">${illustration(view, spec.label, interactive && ['edge-bundle','zoom-sunburst'].includes(chart.key))}</div>
        <div class="pv-foot"><div class="pv-keys">${view.legend}</div><span class="pv-sample-note">示例数据</span></div>
      </div>
      ${interactive ? `<div class="pv-readout" role="status">${view.readout}</div>
        <details class="pv-data"><summary>查看示例数据</summary><div class="pv-data-scroll">
          <table><thead><tr>${spec.columns.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
          <tbody>${dataRows(view.rows)}</tbody></table></div></details>` : ''}
    </div>`;
  }

  function bindChartPreview(root, chart) {
    const preview = root.matches?.('.pv-interactive') ? root : root.querySelector('.pv-interactive[data-chart-preview="' + chart.key + '"]');
    if (!preview) return;
    const spec = specs[chart.key];
    const select = preview.querySelector('.pv-select');
    const reset = preview.querySelector('.pv-return');
    function update(selection) {
      select.value = selection;
      if (select.value !== selection) return;
      const view = spec.draw(selection);
      preview.querySelector('.pv-illustration').innerHTML = illustration(view, spec.label, ['edge-bundle','zoom-sunburst'].includes(chart.key));
      preview.querySelector('.pv-keys').innerHTML = view.legend;
      preview.querySelector('.pv-readout').textContent = view.readout;
      preview.querySelector('tbody').innerHTML = dataRows(view.rows);
      reset.disabled = !selection;
    }
    select.onchange = () => update(select.value);
    reset.onclick = () => {
      const back = chart.key === 'zoom-sunburst' ? select.value.split('/').slice(0, -1).join('/') : '';
      update(back);
      if (reset.disabled) select.focus({ preventScroll: true });
    };
    preview.querySelector('.pv-illustration').onclick = event => {
      const mark = event.target.closest('[data-pv-choice]');
      if (mark) update(mark.dataset.pvChoice);
    };
  }
  return { renderChartPreview, bindChartPreview, mountRankStory };
})();
