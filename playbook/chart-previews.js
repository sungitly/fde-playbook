// The gallery and its interactive detail pages share these illustrative datasets.
const { renderChartPreview, bindChartPreview } = (() => {
  const colors = ['#3d529c', '#b15438', '#309478'];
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
  // DECC energy.csv via D3 Sankey /2. Layout precomputed with d3-sankey 0.12.3.
  // Node fields: name, x, top, bottom, category color.
  const energyNodes = [
    ["Agricultural 'waste'",1,133.277,150.841,"#1f77b4"],
    ["Bio-conversion",131.143,137.968,192.733,"#ff7f0e"],
    ["Liquid",261.286,470.193,561.38,"#2ca02c"],
    ["Losses",912,5,128.677,"#d62728"],
    ["Solid",261.286,148.419,211.429,"#9467bd"],
    ["Gas",261.286,255.11,283.849,"#8c564b"],
    ["Biofuel imports",1,590.072,595,"#e377c2"],
    ["Biomass imports",1,225.394,230.322,"#7f7f7f"],
    ["Coal imports",1,250.938,252.573,"#bcbd22"],
    ["Coal",131.143,234.512,245.153,"#bcbd22"],
    ["Coal reserves",1,262.573,271.58,"#bcbd22"],
    ["District heating",521.571,205.737,216.907,"#17becf"],
    ["Industry",912,209.224,289.335,"#1f77b4"],
    ["Heating and cooling - commercial",912,378.546,397.438,"#ff7f0e"],
    ["Heating and cooling - homes",912,299.335,351.744,"#ff7f0e"],
    ["Electricity grid",521.571,231.838,361.187,"#2ca02c"],
    ["Over generation / exports",912,138.677,153.385,"#d62728"],
    ["H2 conversion",651.714,348.784,352.606,"#9467bd"],
    ["Road transport",912,427.637,455.029,"#8c564b"],
    ["Agriculture",912,361.744,363.297,"#e377c2"],
    ["Rail transport",912,407.438,409.166,"#7f7f7f"],
    ["Lighting & appliances - commercial",912,163.385,176.059,"#bcbd22"],
    ["Lighting & appliances - homes",912,186.059,199.224,"#bcbd22"],
    ["Gas imports",1,313.714,319.448,"#8c564b"],
    ["Ngas",131.143,320.27,337.583,"#17becf"],
    ["Gas reserves",1,340.433,352.012,"#8c564b"],
    ["Thermal generation",391.429,9.485,205.491,"#1f77b4"],
    ["Geothermal",1,302.727,303.714,"#ff7f0e"],
    ["H2",781.857,352.4,355.342,"#9467bd"],
    ["Hydro",1,329.448,330.433,"#2ca02c"],
    ["International shipping",912,465.029,483.15,"#d62728"],
    ["Domestic aviation",912,493.15,495.186,"#9467bd"],
    ["International aviation",912,505.186,534.23,"#d62728"],
    ["National navigation",912,544.23,548.908,"#8c564b"],
    ["Marine algae",1,240.322,240.938,"#e377c2"],
    ["Nuclear",1,5,123.277,"#7f7f7f"],
    ["Oil imports",1,483.897,554.906,"#bcbd22"],
    ["Oil",131.143,476.534,562.709,"#bcbd22"],
    ["Oil reserves",1,564.906,580.072,"#bcbd22"],
    ["Other waste",1,196.469,215.394,"#17becf"],
    ["Pumped heat",1,436.766,473.897,"#1f77b4"],
    ["Solar PV",131.143,255.153,263.588,"#ff7f0e"],
    ["Solar Thermal",131.143,273.588,276.3,"#ff7f0e"],
    ["Solar",1,281.58,292.727,"#ff7f0e"],
    ["Tidal",1,362.012,363.343,"#2ca02c"],
    ["UK land based bioenergy",1,160.841,186.469,"#d62728"],
    ["Wave",1,373.343,376.02,"#9467bd"],
    ["Wind",1,386.02,426.766,"#8c564b"]
  ];
  // Link fields: source and target indices, TWh, exit and entry heights, band width.
  const energyLinks = [
    [0,1,124.729,142.059,146.75,17.563],
    [1,2,0.597,192.691,470.235,0.084],
    [1,3,26.862,139.859,117.727,3.782],
    [1,4,280.322,161.487,168.155,39.472],
    [1,5,81.144,186.936,260.823,11.426],
    [6,2,35,592.536,558.915,4.928],
    [7,4,35,227.858,198.323,4.928],
    [8,9,11.606,251.755,235.329,1.634],
    [10,9,63.965,267.076,240.65,9.007],
    [9,4,75.571,239.833,206.108,10.641],
    [11,12,10.639,206.486,216.518,1.498],
    [11,13,22.505,215.322,380.131,3.169],
    [11,14,46.184,210.486,302.586,6.503],
    [15,16,104.453,247.175,146.031,14.708],
    [15,14,113.726,340.376,313.845,16.014],
    [15,17,27.14,330.459,350.695,3.822],
    [15,12,342.165,304.458,241.357,48.18],
    [15,18,37.797,358.526,430.298,5.322],
    [15,19,4.412,348.694,362.179,0.621],
    [15,13,40.858,351.881,384.592,5.753],
    [15,3,56.691,235.829,123.61,7.983],
    [15,20,7.863,355.311,407.991,1.107],
    [15,21,90.008,260.866,169.722,12.674],
    [15,22,93.494,273.785,192.642,13.165],
    [23,24,40.719,316.581,323.137,5.734],
    [25,24,82.233,346.222,331.793,11.579],
    [5,13,0.129,283.84,387.477,0.018],
    [5,3,1.401,255.209,127.7,0.197],
    [5,26,151.891,266.001,194.797,21.388],
    [5,19,2.096,283.683,362.637,0.295],
    [5,12,48.58,280.115,268.867,6.841],
    [27,15,7.013,303.22,314.766,0.988],
    [17,28,20.897,351.135,353.871,2.943],
    [17,3,6.242,349.224,128.238,0.879],
    [28,18,20.897,353.871,434.431,2.943],
    [29,15,6.995,329.94,315.753,0.985],
    [2,12,121.066,478.716,280.811,17.047],
    [2,30,128.69,516.561,474.089,18.121],
    [2,18,135.835,497.937,445.465,19.127],
    [2,31,14.458,526.64,494.168,2.036],
    [2,32,206.267,542.18,519.708,29.045],
    [2,19,3.64,487.496,363.041,0.513],
    [2,33,33.218,559.041,546.569,4.677],
    [2,20,4.413,488.063,408.856,0.621],
    [34,1,4.375,240.63,192.425,0.616],
    [24,5,122.952,328.926,275.192,17.313],
    [35,26,839.978,64.139,68.624,118.277],
    [36,37,504.287,519.402,512.039,71.009],
    [38,37,107.703,572.489,555.126,15.166],
    [37,2,611.99,519.622,513.364,86.174],
    [39,4,56.587,211.41,191.875,7.968],
    [39,1,77.81,201.948,186.638,10.956],
    [40,14,193.026,450.356,338.154,27.18],
    [40,13,70.672,468.922,392.462,9.951],
    [41,15,59.901,259.37,310.055,8.435],
    [42,14,19.263,274.944,323.208,2.712],
    [43,42,19.263,291.37,274.944,2.712],
    [43,41,59.901,285.797,259.37,8.435],
    [4,19,0.882,211.366,361.806,0.124],
    [4,26,400.12,176.589,155.933,56.341],
    [4,12,46.477,208.032,212.496,6.544],
    [26,15,525.531,168.491,268.838,74],
    [26,3,787.129,64.903,60.418,110.836],
    [26,11,79.329,125.906,211.322,11.17],
    [44,15,9.452,362.677,316.911,1.331],
    [45,1,182.01,173.655,168.346,25.629],
    [46,15,19.013,374.682,318.915,2.677],
    [47,15,289.366,406.393,340.626,40.746]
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
    const direction = (from, to) => selected(from) && selected(to) ? '组内引用' : selected(from) ? '向外引用' : '被外部引用';
    const directionColors = {'向外引用':'#a8583d','被外部引用':'#34539a','组内引用':'#30826f'};
    const visibleNodes = new Set(degree.flatMap(([from, to]) => [from, to]));
    const cx = 240, cy = 143, r = 94;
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
      const color = selection && show ? directionColors[direction(a,b)] : '#42535c';
      const opacity = selection ? (show ? .82 : .07) : (techNodes[a].group === techNodes[b].group ? .24 : .53);
      return `<path d="${curve(a, b)}" fill="none" stroke="${color}" stroke-width="${.55 + count / 5.2}" opacity="${opacity}" stroke-linecap="round"><title>${techNodes[a].name} → ${techNodes[b].name} · ${count} 次</title></path>`;
    }).join('');
    const arcs = sectors.map(({name}, i) => `<path d="${arc(cx, cy, r + 7, i * 120 + 3, i * 120 + 116)}" fill="none" stroke="${colors[i]}" stroke-width="2.4" stroke-linecap="round" data-pv-choice="${name}"><title>${name}</title></path>`).join('');
    const labels = techNodes.map(({name, group: g, angle}, i) => {
      const [x, y] = nodes[i], [tx, ty] = point(cx, cy, r + 16, angle);
      const flip = angle > 180;
      const size = selected(i) ? 4.6 : 2.8;
      const marker = g === 0 ? `<circle r="${size}"/>`
        : `<rect x="${-size}" y="${-size}" width="${2 * size}" height="${2 * size}" ${g === 2 ? 'transform="rotate(45) scale(.82)"' : ''}/>`;
      return `<g data-pv-choice="${name}" opacity="${visibleNodes.has(i) ? 1 : .32}"><title>${sectors[g].name} · ${name}</title>
        <g transform="translate(${x} ${y})" fill="${colors[g]}" stroke="var(--pv-surface)" stroke-width="1.1">${marker}</g>
        <text transform="translate(${tx},${ty}) rotate(${angle - 90 + (flip ? 180 : 0)})" text-anchor="${flip ? 'end' : 'start'}" dominant-baseline="central" font-size="11.5">${name}</text></g>`;
    }).join('');
    const directions = Object.keys(directionColors).filter(type => degree.some(([a,b]) => direction(a,b) === type));
    return { drawing: lines + arcs + labels,
      legend: selection ? swatches(directions, '', directions.map(type => directionColors[type])) : swatches(sectors.map(s => s.name)),
      readout: selection ? directions.map(type => type + ' ' + sum(degree.filter(([a,b]) => direction(a,b) === type), 2) + ' 次').join(' · ')
        : '线宽表示引用次数。点一个技术节点，区分它引用了谁、又被谁引用。',
      rows: degree.map(([a,b,val]) => [techNodes[a].sector + ' / ' + techNodes[a].name, techNodes[b].sector + ' / ' + techNodes[b].name, val]) };
  }

  function sunburstView(selection) {
    const path = selection ? selection.split('/') : [];
    const visible = portfolios.filter(row => path.every((name, depth) => row[depth] === name));
    const total = sum(visible, 3), cx = 240, cy = 143, inner = 50, outer = 131;
    const levels = 3 - path.length;
    function bands(rows, prefix, start, end) {
      const column = prefix.length;
      const radius = inner + (column - path.length) * (outer - inner) / levels;
      const outside = radius + (outer - inner) / levels;
      let angle = start;
      const totalHere = sum(rows, 3);
      return unique(rows, column).map(name => {
        const children = rows.filter(row => row[column] === name);
        const count = sum(children, 3);
        const a = angle;
        angle += (end - start) * count / totalHere;
        const next = [...prefix, name];
        const nodePath = next.join('/');
        const color = colors[sectors.findIndex(s => s.name === children[0][0])];
        const opacity = [.32, .21, .12][column];
        const title = `${next.join(' / ')} · ${count} 件`;
        const half = (angle + a) / 2;
        const [x, y] = point(cx, cy, (outside + radius) / 2, half);
        const sweep = angle - a;
        const arcLength = (outside + radius) * .5 * sweep * Math.PI / 180;
        const show = arcLength > name.length * 11 + 10;
        const rotation = column === 0 ? 0 : half > 90 && half < 270 ? half - 180 : half;
        const gap = Math.min(.75, sweep / 4);
        const sector = `<g${column < 2 ? ` data-pv-choice="${nodePath}"` : ''}><title>${title} · ${Math.round(count / total * 100)}%</title>
          <path d="${wedge(cx, cy, radius + 1.2, outside - 1.2, a + gap, angle - gap)}" fill="${color}" fill-opacity="${opacity}"/>
          ${column === 0 ? `<path d="${arc(cx, cy, radius + 2, a + gap, angle - gap)}" fill="none" stroke="${color}" stroke-width="2.5"/>` : ''}
          ${show ? textAt(x, y, name, 11, `class="pv-sun-label" transform="rotate(${rotation},${x},${y})"`) : ''}</g>`;
        return sector + (column < 2 ? bands(children, next, a, angle) : '');
      }).join('');
    }
    const center = textAt(cx, cy - 6, total, 30, 'font-weight="650"') +
      textAt(cx, cy + 17, path.at(-1) || '件专利', 11);
    const centerMark = selection ? `<g data-pv-back><title>返回上层</title><circle cx="${cx}" cy="${cy}" r="${inner-3}" fill="transparent"/>${center}</g>` : center;
    const overall = sum(portfolios, 3);
    const shares = sectors.map(({name}) => name + ' ' + Math.round(sum(portfolios.filter(row => row[0] === name), 3) / overall * 100) + '%');
    const activeShare = shares[sectors.findIndex(sector => sector.name === path[0])];
    return { drawing: bands(visible, path, 0, 360) + centerMark, legend: swatches(shares, activeShare),
      readout: selection ? `${path.join(' / ')} · 占总数 ${Math.round(total / overall * 100)}%` : '全部技术 · 扇区角度表示专利数量占比',
      rows: visible };
  }

  function sankeyView(selection) {
    const rows = [];
    const gradients = [];
    const paths = energyLinks.map(([from,to,value,y0,y1,width],i) => {
      const [source,left,,,start] = energyNodes[from];
      const [target,right,,,end] = energyNodes[to];
      const x = left + 15, mid = (x + right) / 2;
      const visible = !selection || source === selection || target === selection;
      if (visible) rows.push([source,target,value]);
      gradients.push(`<linearGradient id="energy-flow-${i}" gradientUnits="userSpaceOnUse" x1="${x}" x2="${right}"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient>`);
      return `<path d="M${x} ${y0} C${mid} ${y0} ${mid} ${y1} ${right} ${y1}" fill="none" stroke="url(#energy-flow-${i})" stroke-width="${Math.max(1,width)}" opacity="${visible ? .5 : .035}"><title>${source} → ${target} · ${value} TWh</title></path>`;
    });
    const neighbors = new Set(rows.flatMap(([a,b])=>[a,b]));
    const blocks = energyNodes.map(([name,x,top,bottom,color])=>{
      const onLeft = x < 464;
      return `<g data-pv-choice="${name}" opacity="${neighbors.has(name)?1:.19}"><title>${name}</title>
        <rect x="${x}" y="${top}" width="15" height="${bottom-top}" fill="${color}" stroke="#141414"/>
        <text x="${onLeft?x+21:x-6}" y="${(top+bottom)/2}" dy=".35em" text-anchor="${onLeft?'start':'end'}">${name}</text></g>`;
    });
    return {viewBox:'-3 0 934 600', drawing:`<defs>${gradients.join('')}</defs>${paths.join('')}${blocks.join('')}`,
      legend:'能源流量 · TWh', readout:selection ? `${selection} · ${rows.length} 条相邻流向` : '点选节点，查看它的直接流入与流出。',
      rows};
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

  const durationSamples = {
    '机械组': [18,22,25,25,27,29,31,33,34,38,42,52],
    '材料组': [12,15,17,19,20,25,40,42,44,46,48,50],
    '电气组': [15,17,18,19,19,20,21,22,23,25,27,31]
  };
  function ridgelineView(selection) {
    const names = Object.keys(durationSamples);
    const x = value => 103 + value * 5.7;
    const grid = [0,10,20,30,40,50,60].map(value =>
      `<path d="M${x(value)} 30V243" stroke="#d5d8ce"/>${textAt(x(value),258,value,11)}`
    ).join('');
    const ridges = names.map((name,index) => {
      const base = 87 + index * 75;
      const samples = durationSamples[name];
      const heights = Array.from({length:61}, (_, day) => samples.reduce((value, sample) =>
        value + Math.exp(-.5 * ((day - sample) / 3.5) ** 2), 0) * 116 / samples.length);
      const trace = heights.map((height, day) => `L${x(day)} ${base-height}`).join(' ');
      const opacity = selection && selection !== name ? .26 : 1;
      return `<g data-pv-choice="${name}" opacity="${opacity}">
        <path d="M${x(0)} ${base} ${trace} L${x(60)} ${base}Z" fill="#9abdaf" stroke="#32715f" stroke-width="1.5"/>
        <path d="M${x(0)} ${base}H${x(60)}" stroke="#54796a"/>
        ${samples.map(day => `<path d="M${x(day)} ${base+3}v5" stroke="#416b5c"/>`).join('')}
        ${textAt(54,base-5,name,13)}
      </g>`;
    }).join('');
    const rows = names.filter(name => !selection || name === selection)
      .flatMap(name => durationSamples[name].map(day => [name,day]));
    return {drawing:grid+ridges+textAt(274,279,'处理时长（天）',11),
      legend:'基线短线表示样本 · 各组使用同一平滑带宽', rows,
      readout:selection ? `${selection} · ${rows.length} 个样本` : '材料组有两峰，电气组更集中。密度反映分布形状，样本数见表格。'};
  }

  const survey = [
    ['仪表盘布局',8,12,16,38,26],
    ['智能摘要',13,15,18,33,21],
    ['批量导出',4,9,12,38,37],
    ['提醒频率',23,20,20,23,14]
  ];
  function likertView(selection) {
    const labels = ['强烈反对','反对','中立','同意','强烈同意'];
    const palette = ['#934d3b','#bf887b','#9ca5a4','#6ea398','#386f65'];
    const center = 284, step = 2.14;
    const rows = survey.filter(([name]) => !selection || selection === name);
    const grid = [-75,-50,-25,0,25,50,75].map(value => {
      const x = center + value * step;
      return `<path d="M${x} 27V244" stroke="${value === 0 ? '#53605a' : '#d9d9cf'}"/>${textAt(x,261,Math.abs(value)+'%',10)}`;
    }).join('');
    const bars = survey.map(([name,...values], index) => {
      let x = center - (values[0] + values[1] + values[2] / 2) * step;
      const y = 45 + index * 53;
      const marks = values.map((value, i) => {
        const width = value * step;
        const mark = `<rect x="${x}" y="${y}" width="${width}" height="24" rx="1" fill="${palette[i]}">
          <title>${name} · ${labels[i]} ${value}%</title></rect>`;
        x += width;
        return mark;
      }).join('');
      return `<g data-pv-choice="${name}" opacity="${!selection || selection === name ? 1 : .25}">${textAt(58,y+12,name,12)}${marks}</g>`;
    }).join('');
    const chosen = rows[0];
    return {drawing:grid+bars, legend:swatches(labels,'',palette), rows,
      readout:selection ? `${selection} · 反对 ${chosen[1]+chosen[2]}%，中立 ${chosen[3]}%，同意 ${chosen[4]+chosen[5]}%`
        : '中立居中，反对向左，同意向右。每题假设 100 份有效回答。'};
  }

  const eventMonths = ['一月','二月','三月','四月','五月','六月'];
  const relatedEvents = [
    ['东辰实验室','联合申请',0],['渝科大学','联合申请',1],['东辰实验室','联合申请',2],
    ['北海研究所','技术转让',2],['渝科大学','联合申请',3],
    ['东辰实验室','技术转让',4],['北海研究所','联合申请',5],['渝科大学','技术转让',5]
  ];
  function linkedTimelineView(selection) {
    const people = [...new Set(relatedEvents.map(([name]) => name))];
    const types = ['联合申请','技术转让'];
    const palette = ['#34539a','#ab614b'];
    const visible = ([name]) => !selection || name === selection;
    const network = people.map((name,index) => {
      const y = 43 + index * 38;
      const count = relatedEvents.filter(row => row[0] === name).length;
      return `<g data-pv-choice="${name}" opacity="${visible([name]) ? 1 : .24}">
        <path d="M130 82 C198 82 245 ${y} 318 ${y}" fill="none" stroke="#628072" stroke-width="${count+1}"/>
        <circle cx="318" cy="${y}" r="6" fill="#416d5b"/>${textAt(384,y,name,12)}
      </g>`;
    }).join('');
    const timeline = eventMonths.map((month,index) => textAt(153 + index*50,272,month,10)).join('');
    const rows = relatedEvents.filter(visible).map(([name,type,index]) => [eventMonths[index],name,type]);
    const dates = people.map((name,index) => {
      const y = 166 + index*40;
      const marks = relatedEvents.filter(row => row[0] === name).map(([,type,month]) => {
        const x = 153 + month*50, color = palette[types.indexOf(type)];
        return type === '联合申请' ? `<circle cx="${x}" cy="${y}" r="6" fill="${color}"><title>${type} · ${eventMonths[month]}</title></circle>`
          : `<rect x="${x-5}" y="${y-5}" width="10" height="10" fill="${color}"><title>${type} · ${eventMonths[month]}</title></rect>`;
      }).join('');
      return `<g data-pv-choice="${name}" opacity="${visible([name]) ? 1 : .24}">
        <path d="M136 ${y}H417" stroke="#c6cdc3"/>${textAt(74,y,name,11)}${marks}</g>`;
    }).join('');
    return {drawing:network+'<circle cx="126" cy="82" r="8" fill="#416d5b"/>'+textAt(62,82,'中心机构',12)+dates+timeline,
      legend:swatches(types,'',palette), rows,
      readout:selection ? `${selection} · ${rows.length} 个事件。上下两区同步突出。` : '选择一个合作方，上方看关系，下方定位事件发生的月份。'};
  }

  const moves = [
    ['检索服务',490,72,270,89],
    ['资料管线',420,69,350,76],
    ['核稿任务',220,80,310,83],
    ['看板加载',380,80,140,78]
  ];
  function displacementView(selection) {
    const x = value => 77 + value / 600 * 350;
    const y = value => 246 - (value-60) / 40 * 203;
    const rows = moves.filter(([name]) => !selection || name === selection);
    const grid = [60,70,80,90,100].map(value =>
      `<path d="M77 ${y(value)}H428" stroke="#d5d8ce"/>${textAt(58,y(value),value+'%',10)}`
    ).join('') + [0,150,300,450,600].map(value =>
      `${textAt(x(value),261,value,10)}`
    ).join('');
    const marks = moves.map(([name,d0,q0,d1,q1]) => {
      const endX=x(d1), endY=y(q1), startX=x(d0), startY=y(q0);
      const angle = Math.atan2(endY-startY,endX-startX)*180/Math.PI;
      return `<g data-pv-choice="${name}" opacity="${!selection || selection === name ? 1 : .22}">
        <path d="M${startX} ${startY}L${endX} ${endY}" fill="none" stroke="#416c66" stroke-width="2.2"/>
        <circle cx="${startX}" cy="${startY}" r="4" fill="#f3f0e9" stroke="#416c66" stroke-width="2"/>
        <path d="M0 0L-9 -4.5V4.5Z" transform="translate(${endX} ${endY}) rotate(${angle})" fill="#416c66"/>
        ${textAt(endX,endY-10,name,11)}
        <title>${name}：${d0} → ${d1} 毫秒，${q0}% → ${q1}%</title>
      </g>`;
    }).join('');
    const axes = textAt(57,21,'成功率',11)+textAt(252,282,'耗时（毫秒，越低越好）',11);
    return {drawing:grid+marks+axes, legend:'空心点为调整前 · 箭头为调整后', rows,
      readout:selection ? `${rows[0][0]} · 耗时 ${rows[0][1]} → ${rows[0][3]} ms，成功率 ${rows[0][2]}% → ${rows[0][4]}%`
        : '左上表示耗时下降且成功率提高。看板加载更快，但成功率略降。'};
  }

  const specs = {
    ridgeline: {label:'分组处理时长分布',filter:'查看组别',columns:['组别','时长（天）'],
      groups:[['组别',Object.keys(durationSamples)]],draw:ridgelineView},
    'survey-balance': {label:'意见分布',filter:'查看题目',columns:['题目','强烈反对 %','反对 %','中立 %','同意 %','强烈同意 %'],
      groups:[['题目',unique(survey,0)]],draw:likertView},
    'linked-timeline': {label:'机构关系与事件时间轴',filter:'聚焦合作方',columns:['月份','合作方','事件'],
      groups:[['合作方',unique(relatedEvents,0)]],draw:linkedTimelineView},
    'before-after-movement': {label:'两个指标的前后变化',filter:'聚焦流程',columns:['流程','前耗时（ms）','前成功率（%）','后耗时（ms）','后成功率（%）'],
      groups:[['流程',unique(moves,0)]],draw:displacementView},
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
      label: '能源供应、转换与消费', filter: '追踪节点', columns: ['来源', '去向', '流量（TWh）'],
      groups: [['能源节点', unique(energyNodes, 0).sort()]],
      draw: sankeyView
    }
  };

  function illustration(view, label, expandRadial) {
    const box = expandRadial ? '50 -18 380 320' : '0 -18 480 320';
    return `<svg class="pv-svg" viewBox="${view.viewBox || box}" role="img" aria-label="${label}，示例数据">${view.drawing}</svg>`;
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
      ${interactive && chart.key === 'sankey' ? `<div class="pv-presets" aria-label="常用节点">${['Nuclear','Electricity grid','Oil imports','Losses'].map(name => `<button type="button" data-pv-preset="${name}" aria-pressed="false">${name}</button>`).join('')}</div>` : ''}
      <div class="pv-stage"><div class="pv-illustration">${illustration(view, spec.label, interactive && ['edge-bundle','zoom-sunburst'].includes(chart.key))}</div>
        <div class="pv-foot"><div class="pv-keys">${view.legend}</div><span class="pv-sample-note">${chart.key === "sankey" ? "DECC · 经 D3 收录" : "示例数据"}</span></div>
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
    const presets = [...preview.querySelectorAll('[data-pv-preset]')];
    for (const button of presets) button.onclick = () => update(button.dataset.pvPreset);
    function update(selection) {
      select.value = selection;
      if (select.value !== selection) return;
      const view = spec.draw(selection);
      preview.querySelector('.pv-illustration').innerHTML = illustration(view, spec.label, ['edge-bundle','zoom-sunburst'].includes(chart.key));
      preview.querySelector('.pv-keys').innerHTML = view.legend;
      preview.querySelector('.pv-readout').textContent = view.readout;
      preview.querySelector('tbody').innerHTML = dataRows(view.rows);
      reset.disabled = !selection;
      for (const button of presets) button.setAttribute('aria-pressed', String(button.dataset.pvPreset === selection));
    }
    select.onchange = () => update(select.value);
    reset.onclick = () => {
      const back = chart.key === 'zoom-sunburst' ? select.value.split('/').slice(0, -1).join('/') : '';
      update(back);
      if (reset.disabled) select.focus({ preventScroll: true });
    };
    preview.querySelector('.pv-illustration').onclick = event => {
      if (event.target.closest('[data-pv-back]')) reset.click();
      const mark = event.target.closest('[data-pv-choice]');
      if (mark) update(mark.dataset.pvChoice);
    };
  }
  return { renderChartPreview, bindChartPreview };
})();
