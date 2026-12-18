// Only keep an unfinished form within its browser tab.
const draftKey='iam.form16'
const shortPath=[[],['voice','hands','body'],['loss','hearing'],['concern','touch'],['goals','likes','time']]
const shortStages=['Знакомство','Общение и движение','Что изменилось','Самочувствие','План семьи']
let compact=false
const formPath=()=>compact?shortPath:pathSteps
function rememberForm(){
 if(page!=='form')return
 captureText()
 const ageInput=step===0?[$('#years').value,$('#months').value,$('#kid').value]:null
 try{sessionStorage.setItem(draftKey,JSON.stringify({d,step,compact,ageInput,editing:!!p,stamp:s.history.length}))}catch{}
}
function forgetForm(){try{sessionStorage.removeItem(draftKey)}catch{}}
function resumeForm(){
 let v
 try{v=JSON.parse(sessionStorage.getItem(draftKey))}catch{}
 if(!v||v.editing!==!!p||v.stamp!==s.history.length||!Array.isArray(v.d?.concern)||!Number.isInteger(v.step)||v.step<0||v.step>=(v.compact?shortPath:pathSteps).length)return false
 d=v.d;step=v.step;compact=!!v.compact;form()
 if(v.ageInput&&!step){
  $('#years').value=v.ageInput[0];$('#years').onchange()
  $('#months').value=v.ageInput[1];$('#kid').value=v.ageInput[2]
 }
 if(step||v.ageInput?.some((v,i)=>i!==1&&v)){
  M.insertAdjacentHTML('beforeend',btn('discard','Начать анкету заново','link'))
  $('#notice').textContent='Ответы восстановлены в этой вкладке.'
 }
 rememberForm()
 return true
}
function priorityConflict(){
 if(d.priority==null||level(d)>=3)return false
 const k=d.priority===5?1:d.priority===6?2:0
 if(d.goals.includes(k))return false
 const box=$('#error')
 box.innerHTML='<aside>Ваш первый приоритет относится к направлению «'+groups[k]+'». Добавить его в план?'+btn('include:'+k,'Добавить и продолжить','cta')+btn('keepGoals','Оставить только выбранные цели')+'</aside>'
 box.scrollIntoView({block:'center'})
 return true
}
const ageBands=[
 [0,1,2,3,7,8,14,17],[2,4,5,9,10,11,15,16,18],
 [1,4,6,9,12,13,16,17,19],[0,3,5,8,11,14,18,20],[4,5,6,10,12,13,17,19,20]
]
const band=()=>p.months<24?0:p.months<36?1:p.months<48?2:p.months<60?3:4
function actionOf(l){
 if(!l||l.playOnly)return -1
 return Number.isInteger(l.action)?l.action:moments[l.id].choices.indexOf(l.answer)
}
function tipFor(l){
 if(!l||l.playOnly||level(p)>=3)return ''
 if(l.res===3)return 'Сделайте паузу. В другой раз дайте ребёнку выбрать, играть ли снова.'
 return coachTip(l.id,actionOf(l))||([1,2].includes(l.res)?Guide.items[l.id].easy:'')
}
function waitOn(l){
 return !!l&&(l.res===3||[5,6].includes(l.res)||l.id>=21&&l.res!==4||actionOf(l)===3&&[0,2,3,4,5,6,17].includes(l.id))
}
function selectedLevel(g){
 const latest=s.logs.find(l=>l.id===g.id)
 if(!latest||g.k===3||[1,2,3].includes(latest.res)||latest.playOnly)return null
 const a=actionOf(latest)
 if(a===0&&[0,1,7,9,11,13,14].includes(g.id))return 0
 if(a===2&&[0,5,7,8,10,11,12,13,18].includes(g.id)&&p.months>=30&&p.mimic<3)return 2
 return null
}
function preferredGames(n){
 const {r}=routeInfo(),week=Math.floor(n/3),slot=n%3
 const ks=level(p)>=3?[0]:p.goals.slice()
 if(p.touch&&level(p)<2)ks.push(3)
 const first=p.priority===5?1:p.priority===6?2:0
 const preferred=ks[(Math.max(0,ks.indexOf(first))+week+slot)%ks.length]
 const games=ks.flatMap(pool)
 const last=s.logs.find(l=>l.route===r.id&&l.slot===n-1)
 const earlier=Object.entries(r.slots).filter(([j])=>Number(j)<n).map(([,id])=>id)
 const rank=g=>{
  const l=s.logs.find(l=>l.id===g.id),a=actionOf(l)
  const count=earlier.filter(id=>id===g.id).length
  let value=score(g)+(g.k===preferred?42:0)+(ageBands[band()].includes(g.id)?24:0)-count*19
  if(g.id===r.slots[n-1])value-=80
  if(waitOn(l))value-=650
  if(r.weeks===2&&n<3&&count)value-=300
  if(r.weeks===2&&n>=3&&g.id===r.slots[n-3]&&g.k!==3&&!waitOn(l))value+=450
  if(r.weeks!==2&&g.k!==3&&slot===2&&g.id===r.slots[n-2]&&!waitOn(l)){
   // A gesture, an independent turn and a pause lead to different follow-ups.
   value+=a===0||[1,2].includes(l?.res)?145:a===2?18:55
  }
  if(last&&!waitOn(last)&&g.k!==3){
   if(last.id===g.id&&[1,2].includes(last.res))value+=160
   if(last.id!==g.id&&actionOf(last)===2&&g.t===db[last.id].t)value+=36
   if(last.id!==g.id&&actionOf(last)===1&&g.k===db[last.id].k)value+=18
  }
  return value
 }
 return games.sort((a,b)=>rank(b)-rank(a))
}
function clearUpcoming(){
 const {r,done}=routeInfo()
 if(r)for(const n of Object.keys(r.slots))if(!done.has(+n))delete r.slots[n]
}
function safetyBanner(){
 if(level(p)>=3)return '<aside>Только для просмотра взрослым. Можно просто обсудить картинку. Не просите ребёнка повторять движения. Обсудите ограничения с педиатром.</aside>'
 if(level(p)>=2)return '<aside>Выберите удобное положение. Действия с предметами можно показать самому взрослому. Если движение вызывает дискомфорт, остановитесь.</aside>'
 return ''
}
function emptyPlan(last){
 if(last)return '<p>Эта игра осталась в истории. Нынешние настройки исключают её из плана.</p>'
 return '<article><h2>Подберём другую игру?</h2><p>Здесь закончились подходящие игры. Измените интересы или верните скрытые занятия. Ограничения анкеты сохранятся.</p>'+(s.hide.length?btn('unhide','Вернуть скрытые игры','cta'):'')+btn('edit','Изменить анкету')+'</article>'
}
const situationList=[
 ['Все ситуации',null],['На пару минут',[0,1,3,5,7,8,9,10,11,14,15,17,18,20]],
 ['Без игрушек',[3,6,9,10,11,15,16,17,18,20,21,22,23,24]],['За столом',[1,2,5,7,9,10,11,13]],['Тихая игра',[1,8,10,11,13,15,17]],['Подвижная игра',[14,15,16,17,18,19,20]]
]
let situation=0
function quickFilter(){
 return '<select aria-label="Когда играем" id="situation">'+situationList.map(([t],i)=>'<option value="'+i+'" '+(i===situation?'selected':'')+'>'+t+'</option>').join('')+'</select>'
}
function showVariant(id){
 const g=db[id],u=Guide.items[id],card=$('#variant')
 if(!card)return
 const chosen=styleId===0?u.easy:styleId===1?stories[id][6]:u.hard
 card.textContent=chosen
 const demo=$('#demo')
 if(demo?.classList.contains('animated')){
  const how=demo.querySelector('.direction>p')
  const title=demo.querySelector('.direction h2')
  title.setAttribute('aria-live','polite')
  how.textContent=styleId===1?activities[id][1]:chosen
  demo.querySelector('.direction h2').textContent=styleId===1?activities[id][0]:Guide.levels[styleId].title
  demo.querySelector('.baseHow')?.remove()
  if(styleId!==1){
   const base=document.createElement('details')
   base.className='baseHow'
   base.innerHTML='<summary>Как на GIF</summary><p>'+esc(activities[id][1])+'</p>'
   how.after(base)
  }
  const talk=demo.querySelector('.speech')
  if(!talk.dataset.original)talk.dataset.original=talk.innerHTML
  talk.innerHTML=styleId===1?talk.dataset.original:'<span class="brow">Можно сказать</span>«'+(styleId===0?softWords[id]:leadWords[id])+'»'
  card.textContent=styleId===1?chosen:'На GIF и фото показан основной вариант. Инструкция под GIF меняется вместе с уровнем.'
 }

}
function planMatch(id){
 if(!s.route)return null
 const {r,done,active,next,days}=routeInfo()
 const slot=[active,next].find(n=>n<days&&!done.has(n)&&r.slots[n]===id)
 return slot==null?null:{route:r.id,slot}
}
function observationControls(i){
 const g=current,other=i===moments[g.id].choices.length-1
 const hint=level(p)>=3?'':coachTip(g.id,i)
 const link=!assigned&&planMatch(g.id)
 return (hint?'<aside class="stepIdea"><b>В следующий раз</b><p>'+hint+'</p></aside>':'')+
 (link?'<label class="countDay"><input type="checkbox" checked id="creditDay"> Зачесть в план · день '+(link.slot+1)+'</label>':'')+
 '<p class="fine">'+(other?'Запишите, что произошло, или отметьте только факт игры.':'Можно сохранить сразу или добавить детали.')+'</p>'+
 noteFields(g.id)+supportField(g.id,supportDraft)+'<p id="noteWarning" role="alert"></p>'+btn('save','Сохранить в дневник','cta')+
 (other?btn('justPlayed','Поиграли без заметки','link'):'')
}
function commitNote(only){
 const value=$('#signal').value.trim(),note=$('textarea').value.trim()
 if(only&&(value||note)&&!confirm('Сохранить только факт игры? Введённые слова и заметка не сохранятся.'))return
 if(!only&&outcome===moments[current.id].choices.length-1&&!value&&!note){
  $('#noteWarning').textContent='Добавьте слово, жест или заметку. Можно также нажать «Поиграли без заметки».'
  $('#signal').focus();return
 }
 const link=assigned||($('#creditDay')?.checked?planMatch(current.id):null)
 const detail=only?{playOnly:true,answer:'Поиграли без заметки',res:7}:{action:outcome,answer:moments[current.id].choices[outcome],res:outcomeFor(current.id,outcome,M)}
 s.logs.unshift({...link,signal:only?'':value,id:current.id,mode:styleId,date:date(),note:only?'':note,...detail})
 s.showMap=false;routeDay=null;s.off={}
 clearUpcoming()
 save();diary()
}
const softWords=['Би-би, домой!','Мяу! Вот кот.','Мишка пьёт.','Тук!','Зайка едет.','Ав-ав!','Алло!','Кубик в домик.','Лапки под одеялом.','Достали!','Пальчики проснулись.','Письмо ушло.','Ровная дорога.','Листай!','Мяч тут.','У-у, сова!','Вот посылка.','Я тоже!','Машинка, стоп!','Тише, кот спит.','Ля-ля… Тихо.','Я рядом.','Улитка на моём рукаве.','Покажу на себе.','Бабочка на столе.']
const leadWords=['Куда нам ехать?','Дай мне подсказку.','Кто придёт в гости?','Я повторю твой ритм.','Где следующая остановка?','Каким голосом мне ответить?','Кому теперь позвоним?','Куда везём груз?','Кого ещё укроем?','Что спрячем первым?','Покажешь свой танец?','Кому передадим письмо?','Где будет поворот?','Что случится дальше?','Куда покатится мяч?','Куда полетит сова?','Кому едет посылка?','Я за тобой.','Дай мне сигнал.','Где котёнок спит?','Теперь ты выбираешь музыку.','Как поздороваемся?','Куда поползёт улитка?','Где остановка?','Куда полетим?']

// Descriptive captions for the adult preview. Keep the same media controls.
const previewCaptions={
 0:['Машинка стоит перед двумя гаражами.','У развилки машинка останавливается.','Машинка заезжает в один из гаражей.'],
 1:['За ладонью видно кошачье ушко.','Ладонь сдвигается. Кто же там мяукает?','Вот и вся мордочка кота.'],
 2:['Рядом с мишкой стоят чашка и ложка.','Для мишки выбрали чашку.','Мишка делает глоток.'],
 5:['Знакомьтесь, щенок и кот.','Щенок вдруг говорит «мяу» вместо «гав».','А кот отвечает «гав». Звери поменялись голосами.'],
 6:['Один тапочек на виду, другой спрятан.','Взрослый изображает телефонный звонок.','Второй тапочек нашёлся за подушкой.']
}
Object.assign(previewCaptions,{
 3:['Руки над коленями.','Два тихих удара ладонями.','Руки снова подняты. Пауза.'],
 4:['Заяц ждёт на остановке.','Ладонь везёт зайца по дивану.','Заяц приехал к подушке.'],
 7:['Кубик рядом с корзиной.','Рука переносит кубик над краем.','Кубик остаётся в корзине.'],
 8:['Заяц сидит на виду.','Край полотенца накрывает лапки.','Из-под одеяла выглядывает мордочка.'],
 9:['Две чашки стоят рядом.','Меньшая чашка оказывается над большой.','Сверху виден только ободок.'],
 10:['Обе руки лежат на столе.','Пальцы поднимаются и опускаются.','Теперь танцует другая рука.'],
 11:['На открытке знакомая картинка.','Открытка наполовину в конверте.','Виден только край письма.'],
 12:['Полотенце лежит на полу.','Края превращаются в бортики.','Машинка едет по дорожке.'],
 13:['Книга открыта.','Одна рука держит книгу, другая поднимает уголок.','На новой странице появляется зверёк.'],
 14:['Мяч между ладонями.','Мяч катится по полу.','Мяч останавливается у ребёнка.'],
 15:['Локти рядом с туловищем.','Крылья совы раскрываются.','Сова складывает крылья.'],
 16:['Подушка между участниками игры.','Подушка переходит из рук в руки.','Посылка у получателя.'],
 17:['Взрослый и ребёнок напротив друг друга.','Один начинает движение.','Другой повторяет его, как отражение.'],
 18:['Путь свободен.','Два шага вперёд.','Открытая ладонь означает остановку.'],
 19:['Кот отправляется в путь.','Обычные шаги сменяются тихими.','Кот останавливается и прислушивается.'],
 20:['Танец начинается под песню.','Песня смолкает, танцоры замирают.','Музыка и движение возвращаются.'],
 21:['Взрослый показывает открытую ладонь.','Ребёнок сам выбирает контакт.','Руки расходятся.'],
 22:['Взрослый показывает движение на своём рукаве.','Палец описывает маленький круг по ткани.','Улитка исчезает.'],
 23:['Дорожка начинается на рукаве.','Рука легко скользит по ткани.','Движение заканчивается перед кистью.'],
 24:['Ладонь лежит на столе.','Бабочка ненадолго садится на руку.','Бабочка взлетает.']
})
