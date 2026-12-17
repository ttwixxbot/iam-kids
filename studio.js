const photo=(id,k=0)=>'photos/'+id+'-'+k+'.webp'+(id===11?'?v=8':'')
const hero='photos/home.webp'
let searchText='',styleId=1
const modeFor=g=>{
 const prev=s.logs.filter(l=>l.id===g.id)
 if(g.k===3)return 0
 if(!prev.length&&p.mimic>=3)return 0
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
 return btn('game:'+g.id,`<img loading="${big?'eager':'lazy'}" src="${photo(g.id,g.id===1?2:0)}" alt=""><span><em>${s.fav.includes(g.id)?'♥ ':''}${groups[g.k]} · ${g.k===3?'до минуты':p.time?'5 мин':'2 мин'}</em><b>${g.title}</b><small>${big?u.goal:g.tools}</small>${big?'<span class="open">Открыть игру</span>':''}</span>`,big?'card big':'card')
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
function mountPhoto(root,id,initial,stepsOnly=false){
 if(id===11&&!stepsOnly)return mailLoop(root,initial)
 const lines=stories[id],mail=id===11
 let n=initial,timer,playing=false,origin,tracking,zoom=null,loaded=false
 const captions=mail?['Подготовьте письмо','Вложите открытку наполовину','Отправьте письмо']:['Начните игру','Покажите движение','Продолжите вместе']
 const speech=p?.speech??1
 root.className='lesson story8'
 root.innerHTML=`<div class="strip">${[0,1,2].map(j=>'<button aria-label="Шаг '+(j+1)+'" type="button">Шаг '+(j+1)+'</button>').join('')}</div>
 <div class="shot" role="group" aria-label="Фотографии игры"><div class="loadNote" role="status">Загружаем кадр…</div>${[0,1,2].map(j=>'<img alt="" decoding="async" src="'+photo(id,j)+'">').join('')}</div>
 <div class="controls"><button type="button" class="play">▶ Смотреть</button><button type="button" class="nextframe">На весь экран</button></div>
 <div class="direction" aria-live="polite"></div><div class="row"><button class="prev">Ранее</button><button class="advance cta">Дальше</button></div>`
 const get=q=>root.querySelector(q),play=get('.play'),next=get('.advance'),prev=get('.prev'),shot=get('.shot'),note=get('.loadNote'),images=[...shot.querySelectorAll('img')]
 const say=()=>lines[n+3].split('/')[speech]
 const title=()=>mail?captions[n]:['С чего начать','Ваш ход','Что дальше'][n]
 function updatePlay(){play.textContent=playing?'Ⅱ Пауза':n===2?'↻ Сначала':n===1?'▶ Продолжить':'▶ Автопоказ'}
 function stop(){clearTimeout(timer);playing=false;updatePlay()}
 function schedule(){
 clearTimeout(timer)
 if(!playing||!loaded)return
 timer=setTimeout(()=>{if(!root.isConnected||document.hidden||n===2){stop();return}n++;draw()},Math.max(5000,lines[n].length*75))
 }
 function imageStatus(){
 const img=images[n]
 loaded=img.complete&&img.naturalWidth>0
 note.hidden=loaded
 if(loaded){shot.style.aspectRatio=img.naturalWidth+'/'+img.naturalHeight;schedule()}
 else if(img.complete){stop();note.innerHTML='<button type="button">Загрузить фото ещё раз</button>';note.firstElementChild.onclick=()=>{note.textContent='Загружаем кадр…';img.src=photo(id,n)+(location.protocol==='file:'?'':(id===11?'&':'?')+'retry='+Date.now())}}
 else note.textContent='Загружаем кадр…'
 }
 function draw(){
 root.dataset.step=n
 images.forEach((img,j)=>{img.classList.toggle('visible',j===n);img.alt=j===n?lines[n]:''})
 root.querySelectorAll('.strip button').forEach((el,j)=>el.setAttribute('aria-current',j===n))
 get('.direction').innerHTML='<h2>'+title()+'</h2><p>'+lines[n]+'</p><div class="speech"><span class="brow">'+(mail&&n<2?'Если на картинке мяч':'Можно сказать')+'</span>«'+say()+'»</div>'
 prev.disabled=!n;next.textContent=n===2?($('#observe')?'К наблюдениям':'Повторить'):'Следующий шаг'
 updatePlay();imageStatus()
 if(zoom){
 zoom.querySelector('img').src=photo(id,n);zoom.querySelector('img').alt=lines[n]
 zoom.querySelector('small').textContent='Шаг '+(n+1)+' из 3'
 zoom.querySelector('p').textContent=lines[n]
 zoom.querySelector('b').textContent='«'+say()+'»'
 zoom.querySelector('.zprev').disabled=!n
 zoom.querySelector('.znext').textContent=n===2?'Готово':'Дальше'
 }
 }
 images.forEach((img,j)=>{img.onload=img.onerror=()=>{if(j===n&&root.isConnected)imageStatus()}})
 const go=k=>{stop();n=Math.max(0,Math.min(2,k));draw()}
 function swipe(el){
 el.ontouchstart=e=>{tracking=e.touches.length===1;if(tracking)origin=e.touches[0]}
 el.ontouchend=e=>{if(!tracking)return;let dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)go(n+(dx<0?1:-1))}
 }
 play.onclick=()=>{if(playing)return stop();if(n===2)n=0;playing=true;draw()}
 get('.nextframe').onclick=()=>{
 stop()
 zoom=document.createElement('dialog');zoom.className='storyZoom'
 zoom.innerHTML='<div class="row"><small></small><button class="closeZ">Закрыть</button></div><img><p></p><b></b><div class="row"><button class="zprev">Ранее</button><button class="znext cta">Дальше</button></div>'
 zoom.querySelector('.closeZ').onclick=()=>zoom.close()
 zoom.querySelector('.zprev').onclick=()=>go(n-1)
 zoom.querySelector('.znext').onclick=()=>n===2?zoom.close():go(n+1)
 zoom.onkeydown=e=>{if(e.key==='ArrowRight')go(n+1);if(e.key==='ArrowLeft')go(n-1)}
 swipe(zoom.querySelector('img'))
 zoom.onclose=()=>{zoom.remove();zoom=null;get('.nextframe').focus({preventScroll:true})}
 document.body.append(zoom);draw();zoom.showModal()
 }
 root.onclick=e=>e.stopPropagation()
 root.querySelectorAll('.strip button').forEach((el,j)=>el.onclick=()=>go(j))
 next.onclick=()=>{if(n===2&&$('#observe')){stop();$('#observe').scrollIntoView({block:'start'});return}go((n+1)%3);if(shot.getBoundingClientRect().top<40)root.scrollIntoView({block:'start'})}
 prev.onclick=()=>go(n-1)
 swipe(shot);draw();return stop
}
function difficulty(g){
 const u=Guide.items[g.id],box=$('#difficulty')
 const draw=()=>{
 box.innerHTML='<h2>Как играть сегодня</h2><div class="options">'+Guide.levels.map((v,i)=>'<button aria-pressed="'+(styleId===i)+'">'+v.title+'</button>').join('')+'</div><p>'+[u.easy,stories[g.id][6],u.hard][styleId]+'</p><small>'+Guide.levels[styleId].desc+'</small>'
 box.querySelectorAll('button').forEach((el,i)=>el.onclick=e=>{e.stopPropagation();styleId=i;draw();box.querySelectorAll('button')[i].focus({preventScroll:true})})
 };draw()
}
function mailLoop(root,initial){
 root.className='lesson'
 root.onclick=e=>e.stopPropagation()
 root.innerHTML=`<img src="post.gif" alt="Открытка с подсолнухом плавно входит в конверт и выходит обратно" style="width:100%;display:block;max-width:560px;margin:auto" width="560"><div class="row" style="padding:12px"><button class="cta" type="button">Остановить</button><button type="button">Фото по шагам</button></div><div class="direction"><h2>Спрячем картинку?</h2><p>Цветок — только пример. Подойдёт любая картинка, которую малыш легко узнаёт. Назовите её знакомым словом, например «мяч», «кот» или «дом».</p><p>Держите конверт сбоку. Предложите малышу вставить открытку и медленно продвинуть её, пока картинка не спрячется. Оставьте краешек, чтобы письмо было легко достать.</p><div class="speech"><span class="brow">Если на картинке мяч</span>«Вот мяч! Где мяч? Спрятался! Достанем?»</div></div>`
 const img=root.querySelector('img'),[toggle,steps]=root.querySelectorAll('button')
 const still=document.createElement('canvas')
 still.style.cssText=img.style.cssText
 still.setAttribute('role','img');still.setAttribute('aria-label',img.alt)
 let paused=false
 const freeze=()=>{
 if(!img.naturalWidth)return
 still.width=img.naturalWidth;still.height=img.naturalHeight
 // Browsers draw only the first GIF frame to canvas. Stop at the start of the demonstration.
 still.getContext('2d').drawImage(img,0,0)
 img.replaceWith(still);paused=true;toggle.textContent='Смотреть GIF'
 }
 toggle.onclick=()=>{if(!paused)return freeze();still.replaceWith(img);paused=false;toggle.textContent='Остановить'}
 img.onload=()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches&&!paused)freeze()}
 steps.onclick=()=>{
 const stop=mountPhoto(root,11,initial,true)
 const back=document.createElement('button');back.textContent='← Вернуться к GIF';back.type='button'
 back.onclick=()=>{stop();mailLoop(root,initial)}
 root.querySelector('.direction').before(back)
 back.style.gridColumn='1/-1';back.style.gridRow='5'
 }
 img.onerror=()=>mountPhoto(root,11,initial,true)
}
