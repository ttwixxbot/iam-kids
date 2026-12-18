const photo=(id,k=0)=>'photos/'+id+'-'+k+'.webp'+(id===11?'?v=8':'')
const hero='photos/home.webp'
let searchText='',styleId=1
const modeFor=g=>{
 const prev=s.logs.filter(l=>l.id===g.id)
 if(g.k===3)return 0
 const byAction=selectedLevel(g);if(byAction!=null&&level(p)<2&&!(g.k===1&&!p.hands)&&!(g.k===2&&p.body!==2))return byAction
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
 return btn('game:'+g.id,`<img loading="${big?'eager':'lazy'}" src="${photo(g.id,g.id===1?2:0)}" alt=""><span class="kind${g.k}"><em>${s.fav.includes(g.id)?'♥ ':''}${groups[g.k]} · ${g.k===3?'до минуты':p.time?'5 мин':'2 мин'}</em><b>${g.title}</b><small>${big?purposes[g.id][1]:purposes[g.id][0]+' · '+g.tools}</small>${big?'<span class="open">Открыть игру</span>':''}</span>`,big?'card big':'card')
}
function sourcesPanel(){return '<details class="sourceList"><summary>На чём основаны игры</summary><p>Мы использовали общие рекомендации по общению, совместной игре и движению. Сценарии и уровни составлены для этого сборника и не проходили оценку этих организаций. Возраст — ориентир для подбора игр.</p>'+Guide.sources.map(x=>'<a target="_blank" rel="noopener noreferrer" href="'+x.url+'">'+x.title+'</a>').join('')+'</details>'}
let personalOnly=false
function gallery(g){
 current=g;returnPage='all';returnY=scrollY
 show('<div class="intro"><small>'+groups[g.k]+' · от '+g.min+' мес.</small><h1>'+g.title+'</h1></div><aside>Только для ознакомления взрослым. Игра вне подбора по анкете. Не предлагайте ребёнку повторять движения.</aside><div id="demo"></div>','all')
 topbar.innerHTML=btn('return','Назад','return')+'<small>Просмотр для взрослых</small>'
 showLoop($('#demo'),g.id,0,false,previewCaptions[g.id])
}
function catalog(){
 from='all'
 const count=db.filter(allowed).length
 show(`<div class="catalogTop"><h1>Игры</h1><button id="favorites">♡ Избранное · ${s.fav.length}</button></div>
 <div class="options scope"><button id="complete">Все игры · ${db.length}</button><button id="personal">По анкете · ${count}</button></div>
 <div class="filters"><input id="find" type="search" aria-label="Поиск по названию или предмету" placeholder="Поиск по играм" value="${esc(searchText)}"><select id="filter" aria-label="Направление"></select>${quickFilter()}</div>
 <div class="resultLine"><small role="status" id="found"></small><button id="clearFilters">Сбросить фильтры</button></div>
 <small id="scopeHint"></small><div id="catalog"></div>
 <details><summary>Ещё 49 тем для разговоров</summary><p>Библиотека для взрослых без подбора по анкете. Учитывайте ограничения ребёнка.</p><a href="library.html">Открыть текстовые игры</a></details>${safe}${sourcesPanel()}`,'all')
 const draw=()=>{
  const base=db.filter(g=>!personalOnly||allowed(g))
  const fav=filter===-2
  const options=[-1,...groups.map((_,i)=>i).filter(i=>base.some(g=>g.k===i))]
  if(!fav&&!options.includes(filter))filter=-1
  $('#filter').innerHTML=(fav?'<option value="-2">Избранное</option>':'')+options.map(i=>'<option value="'+i+'">'+(groups[i]||'Все направления')+'</option>').join('')
  $('#filter').value=filter
  const group=base.filter(g=>filter===-1||filter===g.k||fav&&s.fav.includes(g.id))
  const situations=situationList.map((_,i)=>i).filter(i=>!i||group.some(g=>situationList[i][1].includes(g.id)))
  if(!situations.includes(situation))situation=0
  $('#situation').innerHTML=situations.map(i=>'<option value="'+i+'">'+situationList[i][0]+'</option>').join('')
  $('#situation').value=situation
  const ids=situationList[situation][1]
  const normalize=t=>t.toLowerCase().replaceAll('ё','е').trim()
  const list=group.filter(g=>(!ids||ids.includes(g.id))&&normalize([g.title,g.tools,...purposes[g.id],Guide.items[g.id].goal].join(' ')).includes(normalize(searchText)))
  $('#favorites').setAttribute('aria-pressed',fav)
  $('#complete').setAttribute('aria-pressed',!personalOnly&&!fav)
  $('#personal').setAttribute('aria-pressed',personalOnly)
  $('#found').textContent='Показано '+list.length+' из '+base.length
  $('#clearFilters').hidden=!(filter!==-1||situation||searchText)
  $('#scopeHint').textContent=level(p)>=3?'По ответам анкеты включён просмотр для взрослых. Не просите ребёнка повторять движения.':personalOnly?'Подбор учитывает возраст и ответы анкеты.':'Игры вне подбора доступны для просмотра взрослым.'
  $('#catalog').innerHTML=list.map(g=>allowed(g)?tile(g):btn('gallery:'+g.id,'<img loading="lazy" src="'+photo(g.id,0)+'" alt=""><span class="kind'+g.k+'"><em>Только просмотр · от '+g.min+' мес.</em><b>'+g.title+'</b><small>'+purposes[g.id][0]+'</small></span>','card')).join('')||'<article>'+(fav&&!s.fav.length?'Добавьте игру в избранное с помощью ♡.':'По этому запросу игр нет. Измените поиск или сбросьте фильтры.')+'</article>'
 }
 function reset(personal=false,next=-1){personalOnly=personal;filter=next;situation=0;searchText=$('#find').value='';draw()}
 $('#complete').onclick=()=>reset()
 $('#personal').onclick=()=>reset(true)
 $('#clearFilters').onclick=()=>reset(personalOnly)
 $('#favorites').onclick=()=>reset(false,filter===-2?-1:-2)
 $('#filter').onchange=e=>{filter=+e.target.value;situation=0;draw()}
 $('#situation').onchange=e=>{situation=+e.target.value;draw()}
 $('#find').oninput=e=>{searchText=e.target.value;draw()}
 draw()
}
function mountPhoto(root,id,initial,stepsOnly=false,preview=null){
 if(!stepsOnly)return showLoop(root,id,initial)
 const lines=preview?[...preview,...stories[id].slice(3)]:stories[id],mail=id===11
 let n=initial,timer,playing=false,origin,tracking,zoom=null,loaded=false
 const captions=mail?['Подготовьте письмо','Вложите открытку наполовину','Отправьте письмо']:['Начните игру','Покажите движение','Продолжите вместе']
 const speech=p?.speech??1
 root.className='lesson story8'
 root.innerHTML=`<div class="strip">${[0,1,2].map(j=>'<button aria-label="Шаг '+(j+1)+'" type="button">Шаг '+(j+1)+'</button>').join('')}</div>
 <div class="shot" role="group" aria-label="Фотографии игры"><div class="loadNote" role="status">Загружаем кадр…</div>${[0,1,2].map(j=>'<img alt="" decoding="async" src="'+photo(id,j)+'">').join('')}</div>
 <div class="controls"><button type="button" class="play">▶ Смотреть</button><button type="button" class="nextframe">На весь экран</button></div>
 <div class="direction" aria-live="polite"></div><div class="row"><button class="prev">Ранее</button><button class="advance cta">Дальше</button></div>`
 const get=q=>root.querySelector(q),play=get('.play'),next=get('.advance'),prev=get('.prev'),shot=get('.shot'),note=get('.loadNote'),images=[...shot.querySelectorAll('img')]
 const say=()=>preview?preview[n]:lines[n+3].split('/')[speech]
 const title=()=>preview?'Кадр '+(n+1)+' из 3':mail?captions[n]:['С чего начать','Ваш ход','Что дальше'][n]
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
 get('.direction').innerHTML='<h2>'+title()+'</h2><p>'+lines[n]+'</p>'+(n===0&&!mail&&!preview?'<p>'+activities[id][2]+'</p>':'')+'<div class="speech"><span class="brow">'+(mail&&n<2?'Если на картинке мяч':'Можно сказать')+'</span>«'+say()+'»</div>'
 if(preview)get('.speech').remove()
 prev.disabled=!n;next.textContent=n===2?($('#observe')?'К наблюдениям':'Повторить'):'Следующий шаг'
 updatePlay();imageStatus()
 if(zoom){
 zoom.querySelector('img').src=photo(id,n);zoom.querySelector('img').alt=lines[n]
 zoom.querySelector('small').textContent='Шаг '+(n+1)+' из 3'
 zoom.querySelector('p').textContent=lines[n]
 zoom.querySelector('b').hidden=!!preview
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
 const toGif=get('.toGif')
 if(toGif){
  const returnBtn=toGif.cloneNode(true)
  zoom.querySelector('.row').prepend(returnBtn)
  returnBtn.onclick=()=>{zoom.close();toGif.click()}
 }
 zoom.querySelector('.zprev').onclick=()=>go(n-1)
 zoom.querySelector('.znext').onclick=()=>n===2?zoom.close():go(n+1)
 zoom.onkeydown=e=>{if(e.key==='ArrowRight')go(n+1);if(e.key==='ArrowLeft')go(n-1)}
 swipe(zoom.querySelector('img'))
 zoom.onclose=()=>{zoom.remove();zoom=null;get('.nextframe')?.focus({preventScroll:true})}
 document.body.append(zoom);draw();zoom.showModal()
 }
 root.onclick=e=>e.stopPropagation()
 root.querySelectorAll('.strip button').forEach((el,j)=>el.onclick=()=>go(j))
 next.onclick=()=>{if(n===2&&$('#observe')){stop();$('#observe').scrollIntoView({block:'start'});return}go((n+1)%3);if(shot.getBoundingClientRect().top<40)root.scrollIntoView({block:'start'})}
 prev.onclick=()=>go(n-1)
 swipe(shot);draw();return stop
}
function difficulty(g){
 const box=$('#difficulty')
 const draw=()=>{
 box.innerHTML='<h2>Выберите уровень</h2><div class="options">'+Guide.levels.map((v,i)=>'<button aria-pressed="'+(styleId===i)+'">'+v.title+'</button>').join('')+'</div><p id="variant" aria-live="polite"></p><small>'+Guide.levels[styleId].desc+'</small>'
 showVariant(g.id)
 box.querySelectorAll('button').forEach((el,i)=>el.onclick=e=>{e.stopPropagation();styleId=i;draw();if(document.querySelector('#demo.animated'))document.querySelector('#demo .direction').scrollIntoView({block:'center'});box.querySelectorAll('button')[i].focus({preventScroll:true})})
 };draw()
}
const activities = `Куда поедем?|Поставьте рядом две открытые коробки. Подкатите машинку к ним и остановитесь. Когда малыш посмотрит на одну из коробок или укажет на неё, закатите туда машинку.|Два домика можно сделать из диванных подушек. Если ребёнку проще сказать «би-би», назовите машинку так.
Кто там прячется?|Прикройте ладонью героя в книжке. Оставьте видимым одно ухо. Издайте знакомый звук и чуть сдвиньте руку. Дождитесь взгляда или звука в ответ и откройте картинку.|Вместо кота выберите знакомого зверя. Утёнка можно позвать «кря-кря», а собаку — «ав-ав».
Что выберет мишка?|Посадите игрушку между пустой чашкой и ложкой. Поверните её к ребёнку. Если малыш потянется к чашке, изобразите глоток. Если к ложке, покормите игрушку.|Подойдёт любимая кукла или зверёк. Используйте привычное ребёнку имя и короткое «ам» или «пить».
Два удара и тишина|Легко хлопните обеими ладонями по своим коленям. Чуть приподнимите руки и хлопните ещё тише. Снова поднимите ладони и замрите. Если ребёнок стукнет один раз, ответьте одним ударом.|Постучите по подушке или столу. Попробуйте один звук на удар — «тук» или «бум».
Где остановка?|Положите игрушку на ладонь и медленно везите вдоль дивана. Малыш может остановить автобус взглядом, жестом или словом. Высадите пассажира и помашите ему.|Пассажиром может стать любая любимая игрушка. Называйте остановки по знакомым предметам — «стол», «дом».
Кто сказал «мяу»?|Пусть щенок мяукнет. Подождите, заметит ли ребёнок шутку. Затем ответьте от имени кота собачьим лаем. Если малыш поправит вас, повторите его звук.|Выберите двух животных, голоса которых ребёнок уже узнаёт. Например, корова говорит «му», утка — «кря».
Алло, где тапок?|Оставьте один тапочек на виду, другой спрячьте за подушкой. Поднесите руку к уху и попросите помочь. Проверьте место, которое покажет малыш.|Спрятать можно носок или любимую игрушку. Назовите пропажу одним словом и дайте время на ответ.
Посылка в корзине|Поставьте корзину рядом. Возьмите кубик за бока, перенесите через бортик и разожмите пальцы у самого дна. Предложите малышу доставить следующий груз.|Вместо кубика возьмите пару свёрнутых носков, вместо корзины — коробку. Назовите действие «вверх», потом «бух».
Где спрятались лапки?|Уложите зайца и оставьте край полотенца у его лап. Покажите, за какой угол потянуть. Мордочку игрушки оставьте открытой.|Можно укрыть куклу салфеткой из ткани. Назовите то, что прячется, — «лапы» или «ножки».
Маленькая внутри большой|Покажите две чашки рядом. Придерживайте широкую, пока малыш опускает в неё маленькую. Пусть край выступает, чтобы чашку можно было достать.|Подойдут две гладкие пластиковые миски, которые свободно входят одна в другую. Попробуйте слова «в» и «из».
Пальчики проснулись|Положите ладони на стол. Слегка поднимите и опустите пальцы одной руки, потом другой. Сделайте паузу, чтобы малыш выбрал, с какой руки начать.|Если удобнее, поднимайте всю кисть. Сопровождайте движение короткими словами «вверх» и «вниз».
Спрячем картинку?|Держите конверт сбоку. Предложите малышу вставить открытку и медленно продвинуть её, пока картинка не спрячется. Оставьте краешек, чтобы письмо было легко достать.|Цветок — только пример. Подойдёт любая картинка, которую малыш легко узнаёт. Назовите её знакомым словом, например «мяч», «кот» или «дом».
Прокатимся между бортиками?|Разложите полотенце на полу. Заверните оба длинных края внутрь, оставив полосу шире машинки. Прокатите её посередине и предложите ребёнку поправить край.|По дорожке может ехать игрушечный автобус или катиться большой мяч. Для старта подойдёт «би-би» или «оп».
Кто на следующей странице?|Придержите книгу у корешка. Слегка поднимите внешний угол плотной страницы. Дайте малышу подхватить его и перелистнуть. Назовите нового героя.|Выберите книжку со знакомыми рисунками. Если на странице машина, скажите «би-би», если кот — «мяу».
Лови и кати обратно|Сядьте на полу напротив друг друга. Легко подтолкните мяч снизу, чтобы он докатился до малыша. Раскройте ладони и подождите ответного движения.|Попробуйте мягкий мяч побольше или поменьше. Начните совсем близко и скажите «на», а затем «мне».
Сова расправляет крылья|Сядьте рядом с опорой. Прижмите локти к бокам, медленно разведите до удобной высоты и снова опустите. Между взмахами дайте сове отдохнуть.|Сова может стать знакомой птичкой. Вместе выберите её голос — «у-у» или «чив».
Мягкая посылка|Сядьте рядом. Медленно сдвиньте лёгкую подушку по сиденью к малышу. Когда он её примет, протяните руки и дождитесь обратной передачи.|Подойдёт свёрнутое полотенце. Если ребёнку легче, придвиньте его поближе и скажите «на».
Теперь я за тобой|Сядьте лицом друг к другу. Дождитесь, пока ребёнок поднимет руку или наклонит ладонь. Повторите движение, как в зеркале, и замрите.|Можно кивнуть или улыбнуться в ответ. Если слова отвлекают, сыграйте молча.
Два шага и стоп|На свободном нескользком полу сделайте два спокойных шага. Поднимите ладонь и остановитесь. Подождите сигнала малыша, прежде чем пойти снова.|Роль светофора может играть ваша ладонь. Если удобнее сидеть, шагайте пальцами по столу под «топ-топ» и «стоп».
Не разбудим кота|Посадите игрушку в стороне от прохода. Сделайте пару обычных шагов, затем замедлитесь. Тихо пройдите рядом с игрушкой и остановитесь послушать.|Пусть спит любимый мишка или кукла. Вместо шагов можно тихонько пройти пальцами по столу и прошептать «тс-с».
Куда пропала песенка?|Напевайте знакомый мотив и переступайте на месте. Замолчите и замрите. Выдержите паузу, снова запойте и продолжите танец.|Сидя можно качать кистями в такт. Для начала хватит «ля-ля», для остановки — тишины.
Ладошка рядом|Предложите свою открытую ладонь и оставьте её неподвижной. Пусть малыш сам решит, положить ли свою руку и когда её убрать. Не сжимайте его пальцы.|Можно просто положить руки рядом. Спросите «Можно?» и примите любой ответ, в том числе если малыш отвёл руку.
Один круг на рукаве|Сначала нарисуйте пальцем круг на собственном рукаве. Спросите разрешения. Только при явном согласии легко проведите один круг по ткани на предплечье ребёнка и уберите палец.|Пусть улитка гуляет по вашему рукаву или по подушке. Назовите движение коротко — «круг».
Дорожка до кисти|Покажите движение на себе и спросите разрешения. Только при явном согласии один раз легко проведите ладонью по рукаву ребёнка в сторону кисти. Остановитесь перед кистью и поднимите руку.|Можно провести дорожку по своему рукаву или в воздухе. Скажите «едет», а в конце — «стоп».
Куда сядет бабочка?|Покажите полёт пальцами. Спросите, можно ли бабочке сесть. Если малыш согласен и сам подставляет руку, едва коснитесь тыльной стороны кисти кончиками пальцев и сразу поднимите их.|Бабочка может сесть на стол или подушку. Придумайте вместе звук взлёта, например «фьють».`.split('\n').map(row=>row.split('|'))
const loopURL=id=>id===11?'post.gif':'loops/'+id+'.gif'+'?v=16'
function showLoop(root,id,initial=0,photos=false,preview=null){
 const [heading,how,tip]=preview?['Что происходит',preview.join(' '),'']:activities[id]
 const speech=Math.min(2,Math.max(0,p?.speech??1))
 const quote=id===11?['Мяч!','Вот мяч! Где мяч?','Вот мяч! Где мяч? Спрятался! Достанем?'][speech]:stories[id].slice(3,6).map(row=>row.split('/')[speech]).join(' ')
 root.dataset.step=initial||0

 root.className='lesson animated kind'+(id<7?0:id<14?1:id<21?2:3)
 root.onclick=e=>e.stopPropagation()
 root.innerHTML=`<img alt="${heading} ${how}" style="width:100%;display:block;max-width:560px;margin:auto;height:auto;aspect-ratio:560/432" width="560"><div class="row" style="padding:12px"><button class="cta" type="button" disabled>Загрузка…</button><button type="button">Фото по шагам</button></div><div class="direction"><h2>${heading}</h2><p>${how}</p><div class="speech"><span class="brow">${id===11?'Если на картинке мяч':'Можно сказать'}</span>«${quote}»</div><details class="altPlay"><summary>Как изменить игру</summary><p>${tip}</p></details></div>`
 if(preview){root.querySelector('.altPlay').remove();if(!allowed(db[id]))root.querySelector('.speech').remove()}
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
 img.onload=()=>{if(!root.contains(img)||!toggle.disabled)return;toggle.disabled=false;toggle.textContent="Остановить";if(matchMedia('(prefers-reduced-motion: reduce)').matches&&!paused)freeze()}
 steps.onclick=()=>{
 const stop=mountPhoto(root,id,initial,true,preview)
 if(document.querySelector('#difficulty'))showVariant(id)
 root.querySelector('.strip button[aria-current=true]')?.focus({preventScroll:true})
 const back=document.createElement('button');back.textContent='← GIF';back.setAttribute('aria-label','Вернуться к GIF');back.type='button';back.className='toGif'
 back.onclick=()=>{stop();showLoop(root,id,+root.dataset.step,false,preview);if(document.querySelector('#difficulty'))showVariant(id);root.querySelector('button:last-child')?.focus({preventScroll:true});if(root.getBoundingClientRect().top<55)root.scrollIntoView({block:'start'})}
 root.querySelector('.controls').prepend(back)
 if(root.getBoundingClientRect().top<55)root.scrollIntoView({block:'start'})
 }
 img.onerror=()=>{if(root.contains(img)){steps.click();const retry=root.querySelector('.toGif');retry.textContent='↻ GIF';retry.setAttribute('aria-label','Загрузить GIF ещё раз')}}
 if(photos)steps.click();else img.src=loopURL(id)
}
