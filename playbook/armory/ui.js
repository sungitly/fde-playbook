const names=['枪','弓','剑','双钩','软鞭','铁扇','刀','戟'],nums=['壹','贰','叁','肆','伍','陆','柒','捌'];
const route=[[0,1,'选技术底座'],[2,0,'定视觉系统'],[2,1,'排首屏信息'],[5,0,'选图表库'],[3,0,'理顺导航'],[6,3,'约定验收']];
const state=window.hallState={index:5,open:false,ranked:false,overview:false,detail:false};
const $=s=>document.querySelector(s), esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tagbox=$('#weapons'),paper=$('#paper');
names.forEach((name,i)=>{const b=document.createElement('button');b.className='tag';b.innerHTML='<span class="seal">'+name+'</span><small>'+catalog[i].name+'</small>';b.onclick=()=>pick(i,true);tagbox.append(b)});
function record(e,before=''){return '<article class="record">'+before+'<h3>'+esc(e.title)+'</h3><p>'+esc(e.desc)+'</p>'+e.sources.map(s=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(s.url.startsWith('..')?'../'+s.url:s.url)+'">'+esc(s.label)+'</a>').join('')+'</article>'}
function show(){
 const i=state.index;$('#weapon').textContent=state.overview?'看板点榜':names[i];$('#category').textContent=state.overview?'五件兵器 · 六条参考':catalog[i].name+' · '+catalog[i].entries.length+' 条参考';$('#serial').textContent=state.overview?'PROJECT ROUTE':'藏品 '+nums[i]+' / 捌';$('#counter').textContent=String(i+1).padStart(2,'0')+' / 08';
 $('#fold').hidden=i!==5||state.overview;$('#fold').textContent=state.open?'合起铁扇':'展开铁扇';$('#open').textContent=state.overview?'阅读路线':'查看谱页';$('#rank').setAttribute('aria-pressed',state.ranked);$('#shelfHint').textContent=state.ranked?'金色铭牌为看板路线所选兵器':'选择铭牌，移至展柜';
 [...tagbox.children].forEach((b,j)=>{b.classList.toggle('active',!state.overview&&j===i);b.classList.toggle('lit',state.ranked&&route.some(([c])=>c===j));b.setAttribute('aria-pressed',!state.overview&&j===i)});
 paper.hidden=!(state.detail||state.ranked);if(paper.hidden)return;
 const list=state.detail?catalog[i].entries.map(e=>record(e)).join(''):route.map(([c,k,label],j)=>record(catalog[c].entries[k],'<button class="step" data-pick="'+c+'">'+(j+1)+' · '+label+' · '+names[c]+'</button>')).join('');
 paper.innerHTML='<div class="paperhead"><h2>'+(state.detail?names[i]+' · '+catalog[i].name:'做一个数据看板')+'</h2><button id="dismiss">'+(state.detail&&state.ranked?'返回点榜':'收起谱页')+'</button></div><p>'+(state.detail?'适合什么时候参考，以及可以打开的来源。':'按开工顺序阅读六条参考。点步骤铭牌可近看对应兵器。')+'</p><div class="list">'+list+'</div>';
 $('#dismiss').onclick=()=>{if(state.detail&&state.ranked){state.detail=false;state.overview=true}else{state.ranked=false;state.detail=false;state.overview=false}show();$('#exhibit').scrollIntoView({block:'center'})};
 paper.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{pick(+b.dataset.pick,true);$('#exhibit').scrollIntoView({block:'center'})});
}
function pick(i,detail){state.index=i;state.detail=detail;state.overview=false;state.open=i===5&&detail;show();window.hallFallback?.()}
window.hallPick=pick;$('#prev').onclick=()=>pick((state.index+7)%8,state.detail);$('#next').onclick=()=>pick((state.index+1)%8,state.detail);
$('#fold').onclick=()=>{state.open=!state.open;show();window.hallFallback?.()};$('#rank').onclick=()=>{state.ranked=true;state.overview=true;state.detail=false;state.index=5;state.open=true;show();window.hallFallback?.()};
$('#open').onclick=()=>{if(!state.overview)pick(state.index,true);paper.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();location.href='../#search'}});show();
import('./scene.js').catch(error=>{console.warn('三维展柜不可用',error);const img=document.createElement('img');img.className='fallback';$('#scene').replaceChildren(img);window.hallFallback=()=>{img.src='stills/'+(state.overview?'route':state.index===5&&state.open?'fan-open':state.index)+'.jpg';img.alt=state.overview?'数据看板点榜的展柜全景':names[state.index]+'展柜静帧'};window.hallFallback();$('#shelfHint').textContent='静帧预览 · 选择铭牌查看参考'});
