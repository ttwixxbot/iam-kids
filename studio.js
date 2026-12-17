const photo=(id,k=0)=>'photos/'+id+'-'+k+'.webp'
const hero='photos/home.webp'
let searchText='',styleId=1
const modeFor=g=>{
 const prev=s.logs.filter(l=>l.id===g.id)
 if(g.k===3)return 0
 if((g.k===1&&!p.hands)||(g.k===2&&p.body!==2)||[1,2,3].includes(prev[0]?.res))return 0
 if(prev.length>=2&&prev.slice(0,2).every(l=>l.res===0))return 2
 if(!prev.length&&((g.k===0&&p.understand!==1)||p.months<24))return 0
 return 1
}
function interest(g){
 const latest=s.logs.find(l=>l.id===g.id)
 if(latest?.res===3)return 'Можно выбрать другую игру'
 if(latest?.res===1||latest?.res===2)return 'Повтор с подсказкой'
 if(modeFor(g)===2)return 'Можно поменяться ролями'
 return p.likes.includes(g.t)?interests[g.t]:'Идея на сегодня'
}
function tile(g,big=false){
 const u=Guide.items[g.id]
 return btn('game:'+g.id,`<img loading="${big?'eager':'lazy'}" src="${photo(g.id,g.id===1?2:0)}" alt=""><span><em>${s.fav.includes(g.id)?'♥ ':''}${groups[g.k]} · ${g.k===3?'до минуты':p.time?'5 мин':'2 мин'}</em><b>${g.title}</b><small>${big?u.goal:g.tools}</small>${big?'<span class="open">Начать игру</span>':''}</span>`,big?'card big':'card')
}
function plan(){
 from='today'
 let ks=level(p)>=3?[0]:[...p.goals];if(p.touch&&level(p)<2)ks.push(3)
 const ordered=ks.map(k=>{const set=pool(k);return set.length?set[(s.off[k]||0)%set.length]:null}).filter(Boolean)
 const plays=k=>s.logs.filter(l=>l.date===date()&&db[l.id]?.k===k).length
 ordered.sort((a,b)=>plays(a.k)-plays(b.k))
 const picked=ordered[0]
 const count=s.logs.filter(l=>l.date===date()).length
 show(`<span class="brow">${name()} · ${age(p.months)}</span><h1>${count?'Что ещё поиграем?':'Игра на сегодня'}</h1>
 ${count?'<p>Сегодня уже сыграли · '+count+'. Можно закончить или выбрать ещё одну игру.</p>':''}${warning(p)}
 ${picked?tile(picked,true)+btn('swap:'+picked.k,'Предложить другую игру','link swap'):'<article>Подходящие игры скрыты. Вернуть их можно в профиле.</article>'}
 ${picked?`<details><summary>Почему именно эта игра?</summary><p>${interest(picked)}. ${Guide.items[picked.id].goal}</p><p>${p.understand===1?'Сопровождайте знакомые действия словами.':'Сначала покажите действие и только потом назовите его.'} ${['Можно ответить взглядом, жестом или звуком.','Можно добавить одно слово к реплике ребёнка.','Предложите придумать своё продолжение.'][p.speech]}</p><p>Если в прошлый раз нужна была помощь, начнём с показа. После двух самостоятельных попыток предложим ведущую роль. Вы всегда можете изменить вариант.</p></details>`:''}
 ${ordered.length>1?'<h2>Ещё из вашего плана</h2>'+ordered.slice(1).map(g=>tile(g)+btn('swap:'+g.k,'Заменить','link swap')).join(''):''}
 ${safe}${sourcesPanel()}`,'today')
}
function sourcesPanel(){return '<details class="sourceList"><summary>На чём основаны игры</summary><p>Мы использовали общие рекомендации по общению, совместной игре и движению. Сценарии и уровни составлены для этого сборника и не проходили оценку этих организаций. Возраст — ориентир для подбора игр.</p>'+Guide.sources.map(x=>'<a target="_blank" rel="noopener noreferrer" href="'+x.url+'">'+x.title+'</a>').join('')+'</details>'}
function catalog(){
 from='all'
 show(`<h1>Игры</h1><input id="find" type="search" aria-label="Поиск по названию или предмету" placeholder="Например, мяч или книга" value="${esc(searchText)}"><select id="filter" aria-label="Направление">${['Избранное','Все направления',...groups].map((x,i)=>'<option value="'+(i-2)+'" '+(filter===i-2?'selected':'')+'>'+x+'</option>').join('')}</select><div id="catalog"></div>${level(p)<2?'<details><summary>Ещё 49 тем для разговоров</summary><p>В дополнительной библиотеке можно выбрать одну из восьми ситуаций на тему. Здесь нет фильтров по возрасту и двигательным навыкам. Записи хранятся отдельно.</p><a href="library.html">Открыть текстовые игры</a></details>':''}${safe}${sourcesPanel()}`,'all')
 const draw=()=>{
 filter=+$('#filter').value;searchText=$('#find').value
 const list=db.filter(g=>allowed(g)&&(filter===-1||filter===g.k||filter===-2&&s.fav.includes(g.id))&&(g.title+' '+g.tools+' '+Guide.items[g.id].goal).toLowerCase().includes(searchText.toLowerCase().trim()))
 $('#catalog').innerHTML=list.map(g=>tile(g)).join('')||'<article>Нет подходящих игр. Попробуйте другое слово или направление.</article>'
 }
 $('#filter').onchange=$('#find').oninput=draw;draw()
}
function mountPhoto(root,id,initial){
 const lines=stories[id],u=Guide.items[id]
 let n=initial,playing=false,timer,origin=0,stopped=false
 root.className='lesson'
 root.innerHTML=`<div class="shot">${[0,1,2].map(j=>'<img alt="" src="'+photo(id,j)+'">').join('')}</div><div class="controls"><span class="badge"></span><button class="play" type="button"></button><button type="button" class="nextframe" aria-label="Открыть кадр крупно">Увеличить</button></div><div class="strip">${[0,1,2].map(j=>'<button aria-label="Шаг '+(j+1)+'"><img alt="" src="'+photo(id,j)+'"><span>'+(j+1)+'</span></button>').join('')}</div><div class="direction" aria-live="polite"></div><div class="row"><button class="prev">Ранее</button><button class="advance cta">Дальше</button></div>`
 const get=q=>root.querySelector(q),play=get('.play'),next=get('.advance'),prev=get('.prev'),shot=get('.shot')
 const draw=()=>{
 root.dataset.step=n
 shot.querySelectorAll('img').forEach((el,j)=>{el.classList.toggle('visible',j===n);el.alt=j===n?lines[n]:''})
 root.querySelectorAll('.strip button').forEach((el,j)=>el.setAttribute('aria-current',j===n))
 get('.badge').textContent='Шаг '+(n+1)+' из 3'
 get('.direction').innerHTML='<span class="brow">Для взрослого</span><p>'+lines[n]+'</p><div class="speech"><span class="brow">Скажите ребёнку</span>«'+lines[n+3].split('/')[p.speech]+'»</div>'
 prev.disabled=!n;next.textContent=n===2?'К наблюдениям':'Дальше'
 play.textContent=playing?'Ⅱ Пауза':n===2?'↻ Сначала':stopped?'▶ Продолжить':'▶ Смотреть'
 }
 const first=shot.querySelector('img')
 const fit=()=>{if(first.naturalWidth)shot.style.aspectRatio=first.naturalWidth+'/'+first.naturalHeight}
 first.onload=fit;fit()
 const stop=()=>{clearTimeout(timer);playing=false;stopped=true}
 const go=k=>{stop();n=k;draw()}
 function run(){if(!root.isConnected)return
 playing=true;draw();timer=setTimeout(()=>{if(!root.isConnected)return;if(n===2||document.hidden){stop();draw();return}n++;run()},Math.max(4200,lines[n].length*67))}
 play.onclick=()=>{if(playing){stop();draw()}else{if(n===2)n=0;run()}}
 get('.nextframe').onclick=()=>{
 stop();draw()
 const dlg=document.createElement('dialog');dlg.style.cssText='max-width:96vw;padding:10px;border:0;border-radius:20px;background:#fffaf0;color:#163d34'
 dlg.innerHTML='<img style="display:block;width:min(85vw,920px);max-height:62dvh;object-fit:contain" src="'+photo(id,n)+'" alt="'+esc(lines[n])+'"><p style="max-width:580px;margin:12px auto">'+lines[n]+'</p><button class="cta">Закрыть</button>'
 dlg.querySelector('button').onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()
 }
 root.onclick=e=>e.stopPropagation()
 root.querySelectorAll('.strip button').forEach((el,j)=>el.onclick=()=>go(j))
 next.onclick=()=>{if(n<2){go(n+1);if(shot.getBoundingClientRect().top<40)root.scrollIntoView({block:'start'})}else{stop();draw();$('#observe').scrollIntoView({block:'start'})}}
 prev.onclick=()=>go(Math.max(0,n-1))
 shot.ontouchstart=e=>origin=e.touches[0].clientX
 shot.ontouchend=e=>{let dx=e.changedTouches[0].clientX-origin;if(Math.abs(dx)>55)go(Math.max(0,Math.min(2,n+(dx<0?1:-1))))}
 draw()
}
function difficulty(g){
 const u=Guide.items[g.id],box=$('#difficulty')
 const draw=()=>{
 box.innerHTML='<h2>Как играть сегодня</h2><div class="options">'+Guide.levels.map((v,i)=>'<button aria-pressed="'+(styleId===i)+'">'+v.title+'</button>').join('')+'</div><p>'+[u.easy,stories[g.id][6],u.hard][styleId]+'</p><small>'+Guide.levels[styleId].desc+'</small>'
 box.querySelectorAll('button').forEach((el,i)=>el.onclick=e=>{e.stopPropagation();styleId=i;draw();box.querySelectorAll('button')[i].focus({preventScroll:true})})
 };draw()
}
