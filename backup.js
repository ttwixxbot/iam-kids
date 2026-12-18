/* Backups are local files only. Accept an explicit schema before replacing either store. */
const journalArchiveKey='iamplay2false';
const libraryTitles=["Гараж для машинки", "Мяч катится", "Книжка: кошка и собака", "Коробка с сюрпризом", "Собираемся гулять", "Мишка в гостях", "Башня упала", "Повторяем любимые игры", "Машина едет и стоит", "Кошка спит и проснулась", "Собака бежит", "Мишка ест", "Кто пьёт воду?", "Моем руки", "Уборка и доставка", "День действий", "Дай машину, дай мяч", "Ещё мяч, ещё книга", "Машина едет, мяч катится", "Кошка спит, собака бежит", "Мама моет, папа читает", "Машина в гараже", "Большой мяч и маленький мяч", "День двух слов", "Помоги открыть", "Выбираю игру", "Где мишка?", "Нет, всё, ещё", "Папа, иди сюда", "Магазин игрушек", "Книжка без экзамена", "День общения", "Гараж и ремонт", "Ферма: кормим животных", "Кухня для мишки", "Доктор для мишки", "Автобус и пассажиры", "Стройка и грузовик", "Мишка собирается гулять", "День сюжетов", "Прогулка: транспорт", "Прогулка: животные", "Семейный альбом", "Помогаю дома", "Магазин по-настоящему", "Книга с действиями", "Ребёнок ведёт игру", "Итог: играем как раньше", "Без игрушек"];
function backupPanel(){
 return `<article id="iam-backup"><h2>Перенос на другое устройство</h2>
 <p>Сохраните файл с профилем, анкетами, планом и обоими дневниками. Откройте его здесь на другом устройстве.</p>
 <small>Файл содержит личные сведения без шифрования. Храните его в безопасном месте. Перед восстановлением скачайте текущие данные.</small>
 ${s.p?'<button type="button" class="cta" data-backup="save">Скачать копию JSON</button>':''}
 <label>Восстановить из копии<input id="iam-import" type="file" accept=".json,application/json" style="font-size:16px;box-sizing:border-box"></label>
 <div role="status" id="iam-backup-status"></div></article>`
}
function requireBackup(ok){
 if(!ok)throw new TypeError('Не удалось проверить структуру файла.')
}
function checkShape(item,required,optional=[]){
 requireBackup(item&&typeof item==='object'&&!Array.isArray(item)&&Object.getPrototypeOf(item)===Object.prototype)
 const allowedKeys=new Set([...required,...optional])
 requireBackup(required.every(k=>Object.hasOwn(item,k))&&Object.keys(item).every(k=>allowedKeys.has(k)))
}
function checkInt(n,max,min=0){requireBackup(Number.isSafeInteger(n)&&n>=min&&n<=max)}
function checkString(value,max){
 requireBackup(typeof value==='string'&&value.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value))
}
function checkArray(a,max,check){
 requireBackup(Array.isArray(a)&&a.length<=max)
 a.forEach(x=>check(x))
}
function checkIndexSet(a,max){
 checkArray(a,max+1,x=>checkInt(x,max))
 requireBackup(new Set(a).size===a.length)
}
function checkDate(t,history=false){
 checkString(t,50)
 if(history&&t==='Исходная анкета')return
 const fmt=history?/^(\d{2})\.(\d{2})\.(\d{4})(?:,?\s+(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?)?$/:/^(\d{2})\.(\d{2})\.(\d{4})$/
 const m=fmt.exec(t);requireBackup(m)
 const day=new Date(+m[3],+m[2]-1,+m[1],12)
 requireBackup(day.getFullYear()===+m[3]&&day.getMonth()+1===+m[2]&&day.getDate()===+m[1])
}
function checkProfile(person){
 checkShape(person,['months','name','speech','hands','body','concern','time','likes','goals','touch'],Object.keys(fields))
 checkInt(person.months,71,18);checkString(person.name,24)
 if(Number.isInteger(person.concern))person.concern=[person.concern]
 for(const k of Object.keys(fields)){
   if(!Object.hasOwn(person,k))continue
   if(freeKeys.includes(k)){checkString(person[k],240);continue}
   const max=fields[k].length-2
   if(multi(k)){checkIndexSet(person[k],max);requireBackup(person[k].length>0)}
   else checkInt(person[k],max)
 }
 requireBackup(!person.concern.includes(0)||person.concern.length===1)
}
function checkLibrary(archive){
 if(archive===null)return null
 checkShape(archive,['i','v','f','logs','level'])
 checkInt(archive.i,libraryTitles.length-1);checkInt(archive.v,7);checkInt(archive.level,2)
 checkIndexSet(archive.f,libraryTitles.length-1)
 checkArray(archive.logs,15000,l=>{
  checkShape(l,['date','i','v','kind','note'])
  checkDate(l.date);checkInt(l.i,libraryTitles.length-1);checkInt(l.v,7)
  checkString(l.kind,300);checkString(l.note,500)
 })
 return archive
}
function getLibraryArchive(){return checkLibrary(JSON.parse(localStorage.getItem(journalArchiveKey)))}
function libraryLine(l){return l.date+' · '+libraryTitles[l.i]+' · вариант '+(l.v+1)+'\n'+l.kind+(l.note?'\n'+l.note:'')}
function libraryText(){
 try{
  const log=getLibraryArchive()?.logs
  return log?.length?'\n\nДополнительная библиотека · '+log.length+'\n\n'+log.map(libraryLine).join('\n\n'):''
 }catch{return '\n\nЗаписи дополнительной библиотеки недоступны и не включены в этот отчёт.'}
}
function checkBackup(payload){
 checkShape(payload,['format','version','main','library'])
 requireBackup(payload.format==='iam-kids'&&payload.version===1)
 const main=payload.main
 checkShape(main,['p','fav','hide','off','logs','history'],['route','checked','showMap'])
 checkProfile(main.p)
 checkIndexSet(main.fav,db.length-1);checkIndexSet(main.hide,db.length-1)
 checkShape(main.off,[],groups.map((_,i)=>String(i)))
 Object.values(main.off).forEach(n=>checkInt(n,Number.MAX_SAFE_INTEGER))
 if('showMap' in main)requireBackup(typeof main.showMap==='boolean')
 if('checked' in main)checkInt(main.checked,500000)
 checkArray(main.history,2000,h=>{
   checkShape(h,['date','data']);checkDate(h.date,true);checkProfile(h.data)
 })
 if(main.route!==undefined){
   const r=main.route
   checkShape(r,['weeks','id','slots']);checkInt(r.id,Number.MAX_SAFE_INTEGER,1)
   requireBackup([0,2,4,12,24].includes(r.weeks))
   checkShape(r.slots,[],Array.from({length:3*(r.weeks||1)},(_,i)=>String(i)))
   Object.values(r.slots).forEach(n=>checkInt(n,db.length-1))
 }
 checkArray(main.logs,15000,l=>{
   checkShape(l,['id','date','note','res'],['mode','route','slot','answer','signal','action','playOnly'])
   checkInt(l.id,db.length-1);checkInt(l.res,result.length-1);checkString(l.note,500);checkDate(l.date)
   if('mode' in l)checkInt(l.mode,Guide.levels.length-1)
   if('answer' in l)checkString(l.answer,350)
   if('signal' in l)checkString(l.signal,60)
   if('action' in l)checkInt(l.action,4)
   if('playOnly' in l)requireBackup(typeof l.playOnly==='boolean'&&(!l.playOnly||l.res===7&&!('action' in l)))
   if('route' in l||'slot' in l){
      checkInt(l.route,Number.MAX_SAFE_INTEGER,1);checkInt(l.slot,71)
      if(l.route===main.route?.id)checkInt(l.slot,3*(main.route.weeks||1)-1)
   }
 })
 checkLibrary(payload.library)
 return payload
}
function replaceBackup(payload){
 const data=checkBackup(payload)
 const before=localStorage.getItem(key)
 localStorage.setItem(key,JSON.stringify(data.main))
 try{
   if(data.library===null)localStorage.removeItem(journalArchiveKey)
   else localStorage.setItem(journalArchiveKey,JSON.stringify(data.library))
 }catch(err){
   if(before===null)localStorage.removeItem(key)
   else localStorage.setItem(key,before)
   throw err
 }
}
const backupLimit=8*1024*1024
document.addEventListener('click',event=>{
 if(!event.target.closest('#iam-backup [data-backup="save"]'))return
 event.stopPropagation()
 const status=document.getElementById('iam-backup-status')
 try{
   const data=checkBackup(JSON.parse(JSON.stringify({format:'iam-kids',version:1,main:s,library:getLibraryArchive()})))
   const file=new Blob([JSON.stringify(data)],{type:'application/json'})
   requireBackup(file.size<=backupLimit)
   const link=document.createElement('a')
   link.href=URL.createObjectURL(file);link.download='IAM-Kids-'+date()+'.json'
   document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
   status.textContent='Копия подготовлена. Проверьте папку загрузок.'
 }catch{status.textContent='Не удалось создать копию. Проверьте доступ к хранилищу браузера. Для чтения можно скачать отчёт в дневнике.'}
},true)
document.addEventListener('change',async event=>{
 const input=event.target
 if(input.id!=='iam-import'||!input.files?.length)return
 const file=input.files[0],status=document.getElementById('iam-backup-status')
 input.value='';input.disabled=true
 let checked=false
 try{
   if(file.size>backupLimit){status.textContent='Слишком большой файл. Выберите копию JSON до 8 МБ.';return}
   const data=checkBackup(JSON.parse(await file.text()))
   if(!status.isConnected)return
   const count=data.library?.logs.length||0
   const msg='Заменить текущий профиль, историю анкет, план и записи обоих дневников?\n\nВ файле анкет — '+data.main.history.length+', основных записей — '+data.main.logs.length+', записей библиотеки — '+count+'.\n\nСуществующие данные будут заменены, даже если в копии дневник пуст. Отменить замену нельзя.'
   if(!confirm(msg)){status.textContent='Восстановление отменено. Данные не изменены.';return}
   checked=true
   replaceBackup(data)
   forgetForm()
   status.textContent='Копия восстановлена. Страница обновится.'
   location.reload()
 }catch{
   status.textContent=checked?'Не удалось сохранить копию. Проверьте доступ к хранилищу и свободное место.':'Копия повреждена или не поддерживается. Выберите файл JSON, созданный в ИАМ Kids. Данные не изменены.'
 }finally{input.disabled=false}
})
