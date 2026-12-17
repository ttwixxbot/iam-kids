const extraFields={
 voice:['Что малыш говорит сам, без просьбы повторить?','Звуки, пока без устойчивых слов','Постоянные звукоподражания, например «би-би»','До десяти знакомых слов','Больше десяти отдельных слов','Сочетания из двух слов','Предложения из трёх слов и длиннее'],
 request:['Как обычно просит желаемое?','Смотрит или указывает','Ведёт за руку или подаёт предмет','Использует звук или слог','Называет предмет','Просит фразой','Пока трудно понять'],
 mimic:['Что повторяет за вами в игре?','Движения и звуки','В основном движения','Знакомые звуки или слова','Редко повторяет','Пока не замечали'],
 growth:['Что изменилось за последние два месяца?','Часто появляются новые способы общения','Заметили несколько новых слов или жестов','Изменений не замечаем','Сложно оценить'],
 hearing:['Что известно о слухе?','Проверяли, вопросов нет','Есть вопросы или ждём результат','Проверяли только в роддоме','Не проверяли или не помню'],
 priority:['Что хочется попробовать в первую очередь?','Дать понять свой выбор','Начать игру по очереди','Назвать предмет или действие','Соединить слова','Придумать маленькую историю','Сделать что-то своими руками','Поучаствовать в подвижной игре'],
 context:['Когда удобнее играть?','На полу с игрушками','За столом','Во время обычных дел','В спокойную минуту без подготовки'],
 loss:['Бывает, что малыш перестал пользоваться знакомым словом или навыком?','Нет','Да','Пока не уверены'],
 example:['Как это звучит дома?'],situation:['Что ещё важно вашей семье?']
}
const freeKeys=['example','situation']
const stages=['Знакомство','Общение','Как малыш просит','Руки и движение','Что изменилось','Самочувствие','Любимые занятия','План семьи']
const pathSteps=[[],['voice','understand','example'],['request','mimic'],['hands','body'],['growth','loss','hearing'],['concern','touch'],['likes','context'],['goals','priority','time','situation']]
const prompts=['Покажите на предмет и подождите, куда посмотрит малыш. Назовите его выбор.','Когда малыш подводит вас или даёт предмет, помогите сразу и назовите действие.','Повторите его звук, добавьте одно слово и продолжайте игру.','Подхватите знакомое слово и добавьте действие. Например, «мяч» — «мяч катится».','Ответьте на просьбу, а затем добавьте к ней одну деталь.','Предложите два варианта и покажите их по очереди. Если сигнал неясен, спокойно помогите.']
const actions=['Покажите два варианта. Примите даже взгляд в сторону одного из них.','Сделайте один ход и освободите место для хода малыша.','Назовите то, что малыш уже делает, и дайте ему услышать слово ещё раз.','Добавьте к слову малыша одно своё. Если он молчит, коротко опишите действие сами.','Предложите придумать, что произойдёт дальше. Подхватите даже неожиданную идею.','Покажите движение медленно. Дайте попробовать удобным способом, не направляя руки силой.','Сначала покажите движение сами. Подстройтесь под удобный темп ребёнка.']
const focusGames=[[0,2,4,6,9,16],[3,5,14,16,17],[1,2,5,7,13],[0,2,4,6,12],[4,5,6,8,13],[7,8,9,10,11,12,13],[14,15,16,17,18,19,20]]
const placeGames=[[0,7,8,12,14,18,19],[1,2,5,9,10,11,13],[2,4,6,7,8,9,16],[3,10,15,17,20]]
function scoreFit(g){
 let v=0
 if(focusGames[p.priority]?.includes(g.id))v+=27
 if(placeGames[p.context]?.includes(g.id))v+=14
 if([1,3].includes(p.mimic)&&[3,10,15,17].includes(g.id))v+=10
 if([0,1,5].includes(p.request)&&[0,2,7,16].includes(g.id))v+=11
 if(p.speech===2&&[4,5,6,13].includes(g.id))v+=8
 if(p.months>=36&&g.min>=30)v+=6
 if(!p.hands&&[7,8,10].includes(g.id))v+=15
 if(!p.time&&[1,3,7,10,14,17].includes(g.id))v+=6
 return v
}
function describe(x,k){
 if(k==='months')return age(x.months)
 if(freeKeys.includes(k))return x[k]||'Не указано'
 if(x[k]==null)return 'Нет ответа'
 return [x[k]].flat().sort().map(i=>fields[k][i+1]||'Нет ответа').join(', ')
}
function fieldInput(k){
 const example=k==='example'
 return `<label>${fields[k][0]} <small>Необязательно</small><textarea rows="3" maxlength="240" data-text="${k}" placeholder="${example?'Например, «би» — машинка. Или показывает рукой на полку.':'Например, любит повторять за старшей сестрой.'}">${esc(d[k]||'')}</textarea></label><small>Сохранится в карте семьи. Не указывайте фамилию и контакты.</small>`
}
function alerts(x){
 let notes=[]
 if(x.loss===1||x.loss===2||x.concern.includes(3))notes.push('Если навык пропал или вы сомневаетесь, обсудите это с педиатром как можно скорее. Не ждите конца программы.')
 if(x.hearing===1||x.concern.includes(1))notes.push('Обсудите слух и развитие речи с педиатром. При вопросах о слухе стоит обратиться к специалисту по слуху.')
 else if(x.hearing>1)notes.push('Если вас беспокоит реакция на звуки, уточните у педиатра, нужна ли проверка слуха.')
 if(x.growth===2)notes.push('Если отсутствие новых навыков вас беспокоит, расскажите об этом педиатру.')
 if(x.concern.includes(2))notes.push('Обсудите трудности с движениями с врачом. Из плана убраны ходьба и прикосновения.')
 if(x.concern.includes(4))notes.push('При боли остановитесь. Уточните у врача, какие занятия допустимы.')
 if(level(x)>=3)notes.push('Пока доступны только игры на общение. Можно просто посмотреть карточки.')
 return notes.length?'<aside><b>Важно для семьи</b><p>'+notes.join('</p><p>')+'</p></aside>':''
}
const calendarDay=()=>{const n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000}
function reviewNotice(){
 if(p.voice==null)return '<article><h2>Дополните карту семьи</h2><p>В прошлой анкете не было вопросов о просьбах и подражании. Ваши записи сохранены.</p>'+btn('edit','Дополнить ответы','cta')+'</article>'
 const delta=calendarDay()-(s.checked??calendarDay())
 return delta>=14?'<article><h2>Как прошли две недели?</h2><p>Проверьте прошлые ответы. Мы сохраним обе анкеты и обновим следующие игры.</p>'+btn('edit','Сравнить с прошлой анкетой','cta')+'</article>':''
}
function familyMap(){
 return `<article class="familyMap"><span class="brow">Карта семьи · По вашим ответам</span>
 <h2>${esc(describe(p,'priority')==='Нет ответа'?describe(p,'goals'):describe(p,'priority'))}</h2>
 <p>${esc(describe(p,p.voice!=null?'voice':'speech'))}. ${p.understand===1?'Начните с короткой фразы.':'Сначала покажите действие.'}</p>
 ${p.example?'<blockquote>«'+esc(p.example)+'»<br><small>Ваш пример общения</small></blockquote>':''}
 <p>${prompts[p.request]||'Обратите внимание, как малыш приглашает вас в игру.'}</p>
 <p><b>Интересы и время</b><br>${describe(p,'likes')} · ${describe(p,'time').toLowerCase()}</p>
 ${p.situation?'<p><b>Заметка семьи</b><br>'+esc(p.situation)+'</p>':''}
 <small>Это ориентир для игры. Карта не оценивает соответствие возрастным нормам.</small></article>`
}
const weekThemes=[
 ['Поймать интерес','Посмотрите, что ребёнок выбрал первым. Повторите это действие за ним.'],
 ['Дождаться ответа','Сделайте короткую паузу в привычном месте. Продолжайте при любом знаке интереса.'],
 ['Обменяться ролями','Пусть малыш начинает, а вы повторите его ход.'],
 ['Узнать игру в быту','Попробуйте знакомое действие с другой вещью.'],
 ['Показать выбор','Предложите два предмета и следуйте за выбором малыша.'],
 ['Заметить перемену','Измените скорость или голос и понаблюдайте за реакцией.'],
 ['Соединить два хода','Повторите два знакомых действия подряд, если ребёнку интересно.'],
 ['Повторить с близким','Предложите другому взрослому разыграть знакомый сюжет.'],
 ['Начать самому','Разложите знакомые предметы и дайте малышу предложить первый ход.'],
 ['Придумать героя','Подключите любимую игрушку к привычной игре.'],
 ['Поменять правило','Предложите малышу показать свой способ игры.'],
 ['Вспомнить любимое','Вернитесь к первой записи и повторите любимую игру в похожих условиях.'],
 ['Дать новый предмет','Возьмите похожую вещь другого цвета или размера. Посмотрите, узнает ли малыш знакомую игру.'],
 ['Начать с жеста','Договоритесь, как показать «ещё» и «всё». Примите любой ответ ребёнка.'],
 ['Озвучить движение','Добавьте звук к одному движению и повторите именно тот звук, который заинтересовал малыша.'],
 ['Поменять место','Попробуйте знакомый сюжет в другой комнате, сохранив удобное положение.'],
 ['Рассказать игрушке','Предложите показать любимый ход плюшевому гостю.'],
 ['Сделать наоборот','Если малыш заинтересован, поменяйте порядок двух знакомых действий.'],
 ['Поиграть с темпом','Начните привычно, затем сделайте паузу и подождите, кто продолжит.'],
 ['Поймать инициативу','Посмотрите, как малыш сам приглашает вас играть, и ответьте таким же знаком.'],
 ['Попросить помощь','Попросите ребёнка помочь вам с одним знакомым действием. Оставьте возможность отказаться.'],
 ['Заметить детали','Назовите одну деталь, на которую посмотрел ребёнок. Дайте ему выбрать следующую.'],
 ['Придумать финал','Покажите два способа завершить сюжет. Какой выберет малыш?'],
 ['Собрать любимое','Повторите три самые приятные игры и сравните свои наблюдения с первыми записями.']
]
let routeDay=null
function routeInfo(){
 const r=s.route,days=r?.weeks?r.weeks*3:3
 const done=new Set(s.logs.filter(l=>l.route===r?.id&&Number.isInteger(l.slot)).map(l=>l.slot))
 let next=0;while(done.has(next)&&next<days)next++
 let active=Math.max(0,Math.min(routeDay??next,days-1))
 return {r,days,done,next,active,week:Math.floor(active/3)}
}
function startRoute(weeks){
 s.route={id:Date.now(),weeks,slots:{}}
 routeDay=null;save()
}
function routeOptions(n){
 const {r}=routeInfo()
 let ks=level(p)>=3?[0]:p.goals.slice()
 if(p.touch&&level(p)<2)ks.push(3)
 const allGames=ks.flatMap(k=>pool(k)),week=Math.floor(n/3),slot=n%3
 const first=p.priority===5?1:p.priority===6?2:0
 const preferred=ks[(Math.max(0,ks.indexOf(first))+week+slot)%ks.length]
 const earlier=new Set(Object.entries(r.slots).filter(([j])=>Number(j)<n).map(([,id])=>id))
 const last=s.logs.find(l=>l.route===r.id&&l.slot===n-1&&l.id===r.slots[l.slot])
 const rank=g=>score(g)+(g.k===3&&[5,6].includes(s.logs.find(l=>l.id===g.id)?.res)?-480:0)+(r.weeks&&week>0?(week*3+g.id)%7:0)+(g.k===preferred?38:0)-(earlier.has(g.id)?20:0)+(slot===2&&g.id===r.slots[n-2]&&g.k!==3&&![3,5,6].includes(s.logs.find(l=>l.id===g.id)?.res)?170:0)+(last&&last.id===g.id&&[1,2].includes(last.res)&&g.k!==3?190:0)
 return allGames.sort((a,b)=>rank(b)-rank(a))
}
function selected(n){
 const r=s.route,options=routeOptions(n)
 const recorded=s.logs.find(l=>l.route===r.id&&l.slot===n)
 if(recorded)return allowed(db[recorded.id])?db[recorded.id]:null
 let g=options.find(x=>x.id===r.slots[n])||options[0]
 if(g)r.slots[n]=g.id
 return g
}
function routePlan(){
 from='today'
 if(!s.route)startRoute(0)
 const {r,done,next,active,week,days}=routeInfo()
 for(let j=week*3;j<active;j++)selected(j)
 const g=selected(active),n=active%3,theme=weekThemes[week]
 const last=s.logs.find(l=>l.route===r.id&&l.slot===active)
 const [focusTitle,tip]=g?intentFor(g,active):['','']
  save()
 show(`<span class="brow">${name()} · ${age(p.months)}</span><h1>${r.weeks?'Неделя '+(week+1)+' из '+r.weeks:'Первые три дня'}</h1>
 ${reviewNotice()}${alerts(p)}
 ${s.showMap?familyMap():''}
 ${r.weeks?`<select aria-label="Неделя плана" id="selectWeek">${Array.from({length:r.weeks},(_,j)=>'<option value="'+j+'" '+(week===j?'selected':'')+'>Неделя '+(j+1)+' · '+weekThemes[j][0]+'</option>').join('')}</select><p class="fine">${theme[1]}</p>`:''}
 <div id="journeyBar"><small>Игровых дней с записью · ${done.size} из ${days}</small><progress aria-label="Дни с записями" max="${days}" value="${done.size}"></progress></div>
 <div class="options schedule">${[0,1,2].map(j=>`<button data-a="slot:${week*3+j}" aria-pressed="${n===j}">${done.has(week*3+j)?'✓ ':''}День ${j+1}</button>`).join('')}</div>
 ${g?tile(g,true)+(!done.has(active)&&routeOptions(active).length>1?btn('another','Другая игра','link swap'):''):'<article>Нет доступной игры для этого дня. Проверьте ограничения и скрытые игры в профиле.</article>'}
 ${last?'<article><small>Запись за '+esc(last.date)+'</small><h2>'+esc(db[last.id].title)+'</h2><p>'+result[last.res]+'</p>'+(next<days?btn('slot:'+next,'Следующий игровой день','cta'):'')+'</article>':''}
 ${g?`<article><span class="brow">${focusTitle}</span><p>${tip}</p><small>${g.k===3?'Вы можете пропустить этот день.':interest(g)} · ${Guide.levels[modeFor(g)].title}</small></article>`:''}
 ${!s.showMap?'<details><summary>Карта семьи</summary>'+familyMap()+'</details>':''}
 ${next===days?'<article><h2>Маршрут пройден</h2><p>Посмотрите записи и выберите, что хочется повторить.</p>'+btn('diary','К наблюдениям','cta')+'</article>':''}
 <details ${next===days?'open':''}><summary>${r.weeks?'Изменить длительность':'Продолжить после трёх дней'}</summary>
 <p>Три игровых дня в неделю в удобном темпе. План чередует знакомые игры и разные способы участия. Можно менять дни и повторять занятия. Все варианты бесплатны.</p>
 ${[4,12,24].map(w=>btn('course:'+w,(w===4?'1 месяц':w===12?'3 месяца':'6 месяцев')+' · '+w+' недель')).join('')}
 <small>Новый план начнётся с первой недели. Все наблюдения сохранятся.</small></details>
 <a class="bundleLink" href="family.html">Карточки для печати и ролики без интернета</a>${safe}${sourcesPanel()}`,'today')
 if($('#selectWeek'))$('#selectWeek').onchange=e=>{routeDay=3*Number(e.target.value);today()}
}

function adaptSurvey(){
 if(step===1){
 const box=$('[data-text="example"]')
 if(box)box.placeholder=d.voice>=4?'Например, «папа едет», «дай ещё сок».':d.voice>=2?'Какие слова использует сам? Например, «дай», «кот».':'Что означает жест или звук? Например, «би» — машина.'
 }
 if(step===5){
 const group=$('[data-a="pick:touch:0"]').closest('fieldset')
 const unavailable=level(d)>=2
 group.hidden=unavailable
 if(unavailable)d.touch=0
 group.querySelectorAll('button').forEach((el,j)=>{el.setAttribute('aria-pressed',j===d.touch);el.classList.toggle('active',j===d.touch)})
 }
}
function nextDate(){
 if(s.checked==null)return ''
 const target=new Date((s.checked+14)*86400000).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'long'})
 return '<small id="nextCheck">'+(calendarDay()-s.checked>=14?'Можно повторить анкету сейчас.':'Следующая проверка ответов · '+target)+'</small>'
}
function familyHint(g){
 const choice=p.request
 if(g.k===3)return 'Согласие нужно каждый раз. При неясном ответе покажите движение на себе.'
 if(g.k===1&&p.hands===0)return Guide.items[g.id].easy
 if(g.k===2&&p.body!==2)return Guide.items[g.id].easy
 if(p.mimic===1)return 'Сначала повторите движение ребёнка. Слова добавьте, только когда он заметит, что вы играете вместе.'
 if(p.mimic===2)return 'Начните со знакомого звука. Подождите, присоединится ли малыш, и только потом покажите новый ход.'
 return prompts[choice]||'Дайте малышу время присоединиться в своём темпе.'
}

function intentFor(g,slot){
 const last=s.logs.find(l=>l.id===g.id),u=Guide.items[g.id]
 if(g.k===3)return ['Выбор ребёнка',u.easy]
 if(last&&[1,2].includes(last.res)&&slot%3!==2)return ['Знакомая игра попроще',u.easy+' Оставьте малышу один посильный ход.']
 if(slot%3===2)return ['Попробуйте в быту',u.transfer]
 if(modeFor(g)===2)return ['Малыш задаёт правила',u.hard]
 if(slot%3===1)return ['Теперь по очереди',stories[g.id][6]]
 return ['Начните с показа',u.easy]
}
function dayTask(g){
 if(!assigned||assigned.route!==s.route?.id)return ''
 const [title,tip]=intentFor(g,assigned.slot)
 return '<aside class="dayTask"><b>'+title+'</b><p>'+tip+'</p><small>Ниже — базовый пример по шагам.</small></aside>'
}
