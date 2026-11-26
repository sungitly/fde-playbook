const labels=['枪','弓','剑','双钩','软鞭','铁扇','刀','戟'];
const spots=['东列 · 长兵架','西壁 · 挂弓柱','西列 · 刀剑架','北壁 · 双钩挂座','中库 · 盘鞭木案','东库 · 绢面扇座','西列 · 刀剑架','东列 · 长兵架'];
const order=[[0,1,'选底座'],[2,0,'定视觉'],[2,1,'排首屏'],[5,0,'选图表'],[3,0,'理导航'],[6,3,'做验收']];
const glyphs=['M5 27L52 4M43 6L57 1 49 11 52 4M41 9L40 15 44 12','M7 24Q11 6 24 11Q41 17 52 3L7 24','M4 27L16 20M12 17L20 25M16 20L50 3 56 2 52 7 19 22','M9 26L34 7Q41 1 42 6Q42 10 37 11M18 28L43 10Q51 2 51 8Q51 11 46 12','M51 23Q34 28 21 22T19 9Q35 1 44 11T32 21Q21 21 22 15L8 25','M30 28L4 12Q24 -6 55 12ZM30 28L12 8M30 28L20 5M30 28L29 3M30 28L39 5M30 28L47 8','M7 26L19 20M16 16L22 24M19 20Q40 14 52 3Q49 14 22 22','M7 27L51 4 56 2 52 7M41 10Q53 13 55 5Q57 17 40 15'];
const $=s=>document.querySelector(s), escapeText=v=>v.replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
let scene,loading,inside=false,selected=null,ranked=false,opened=false,panel=null;
const shelf=$('#shelf'),markers=$('#markers');
labels.forEach((name,i)=>{
 const b=document.createElement('button');b.className='slot';b.setAttribute('aria-label',name+' · '+catalog[i].name);
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 60 30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[i]+'"/></svg><strong>'+name+'</strong><small>'+catalog[i].name+'</small>';
 b.onclick=()=>choose(i);shelf.append(b);
 const pin=document.createElement('button');pin.className='pin';pin.textContent=name;pin.hidden=true;pin.onclick=()=>choose(i);markers.append(pin);
});
async function enter(){
 if(!loading)loading=import('./vault-scene.js').then(async m=>{scene=await m.createVault($('#world'),Array.from(markers.children),i=>choose(i));sync();return scene}).catch(e=>{console.warn('WebGL rendering unavailable',e);document.body.dataset.fallback='true';sync()});
 inside=true;sync();return loading;
}
function gate(){inside=false;panel=null;selected=null;ranked=false;opened=false;sync()}
function choose(i){inside=true;selected=i;opened=i===5;panel=null;enter();sync()}
function overall(){inside=true;selected=null;panel=null;opened=false;sync()}
function ranking(){inside=true;ranked=true;selected=null;panel='route';enter();sync()}
function source(s){let href=s.url.startsWith('..')?'../'+s.url:s.url;return '<a target="_blank" rel="noopener noreferrer" href="'+escapeText(href)+'">'+escapeText(s.label)+'</a>'}
function redrawPanel(){const drawer=$('#drawer');drawer.hidden=!panel;if(!panel)return;const isRoute=panel==='route';$('#sheetLabel').textContent=isRoute?'项目点榜 · 六步':'馆藏谱页 · '+spots[selected];$('#sheetTitle').textContent=isRoute?'做一个数据看板':labels[selected]+' · '+catalog[selected].name;
 const rows=isRoute?order:catalog[selected].entries.map((_,k)=>[selected,k,'']);
 $('#entries').innerHTML=rows.map(([c,k,h],j)=>{const e=catalog[c].entries[k];return '<article class="entry">'+(isRoute?'<button class="step" data-id="'+c+'">'+(j+1)+' / '+h+' · 近看'+labels[c]+'</button>':'')+'<h3>'+escapeText(e.title)+'</h3><p>'+escapeText(e.desc)+'</p>'+e.sources.map(source).join('')+'</article>'}).join('');
 drawer.scrollTop=0;drawer.querySelectorAll('.step').forEach(b=>b.onclick=()=>choose(+b.dataset.id));
}
function sync(){
 document.body.classList.toggle('loading',inside&&!scene&&!document.body.dataset.fallback);document.body.classList.toggle('inside',inside);document.body.classList.toggle('sheetOpen',!!panel);$('#intro').hidden=inside;$('#toGate').hidden=!inside;$('#worldHead').hidden=!inside;$('.worldTools').hidden=!inside;$('#inspect').hidden=!inside||selected===null;$('#fan').hidden=selected!==5||!!document.body.dataset.fallback;
 $('#viewTag').textContent=!inside?'阁门 · 夜':document.body.dataset.fallback?'图录模式':'实时三维 · 库内';$('#guidance').textContent=!inside?'从下方兵器可直达对应馆藏':document.body.dataset.fallback?'当前设备使用图录，可打开谱页':selected===null?(matchMedia('(pointer:coarse)').matches?'拖动环视 · 点铭牌近看':'拖动环视 · 方向键移动 · 点击兵器近看'):'拖动环绕器物 · Esc 回到全景';
 $('#headLabel').textContent=ranked?'看板路线 · 五件入榜':'库房全景';$('#rank').textContent=ranked?'查看点榜':'点亮看板路线';$('#markers').hidden=!inside||selected!==null||!!document.body.dataset.fallback;
 if(selected!==null){$('#region').textContent=spots[selected];$('#itemTitle').textContent=labels[selected];$('#read').textContent='读谱 · '+catalog[selected].entries.length+' 条';$('#fan').textContent=opened?'收拢铁扇':'展开铁扇'}
 Array.from(shelf.children).forEach((b,i)=>{b.classList.toggle('active',selected===i);b.setAttribute('aria-pressed',selected===i);const lit=ranked&&order.some(([c])=>c===i);b.classList.toggle('lit',lit);markers.children[i].classList.toggle('lit',lit);markers.children[i].classList.toggle('dim',ranked&&!lit)});
 redrawPanel();scene?.update({inside,selected,ranked,opened,panel});
}
$('#enter').onclick=()=>enter();$('#toGate').onclick=gate;$('#routeGate').onclick=ranking;$('#rank').onclick=ranking;$('#resetView').onclick=()=>{overall();scene?.reset()};$('#read').onclick=()=>{panel='item';sync()};$('#closeDrawer').onclick=()=>{panel=null;sync()};
$('#fan').onclick=()=>{opened=!opened;sync()};$('#walk').onclick=()=>{if(selected!==null)overall();scene?.advance()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(panel){panel=null;sync()}else if(selected!==null)overall();else gate()}else if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();location.href='../#search'}});
sync();
