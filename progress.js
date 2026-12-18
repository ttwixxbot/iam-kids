/* Calendar days are counted in local civil time. The diary stores dd.mm.yyyy. */
const journalView = {days:7, group:-1, tab:0, limit:10, expanded:new Set(), baseline:0};
function renderJournal() {
  from='diary';
  const view=journalView;
  if (page==='note' || !s.logs.length&&view.tab!==3) {
    Object.assign(view,{tab:0,group:-1,limit:10,only:null});
    view.expanded.clear();
  }
  const styles=`<style>
  #journal{font-variant-numeric:tabular-nums}
  #journal .seg{background:#e8e9de;display:flex;padding:4px;gap:3px;border-radius:17px;margin-bottom:14px}
  #journal .seg button{border:0;background:transparent;font-size:15px;min-height:44px;margin:0;padding:7px 3px;color:#36594e}
  #journal .seg button[aria-pressed=true]{background:#fff;color:#154635;box-shadow:0 1px 5px #21383014;border-radius:13px}
  #journal .hero{background:#164f42;color:#fffdf3;padding:18px;border-radius:24px;margin:12px 0}
  #journal .hero small{color:#d7efe3}
  #journal .headline{display:flex;align-items:end;justify-content:space-between;gap:12px;margin:4px 0 15px}
  #journal .headline strong{font-size:40px;line-height:1;font-weight:650;letter-spacing:-1px}
  #journal .daygrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;text-align:center}
  #journal .daygrid span{background:#ffffff18;color:#e5f1ed;border-radius:11px;padding:8px 0;font-size:15px}
  #journal .daygrid .played{background:#ffdf9e;color:#523d1b;font-weight:700}
  #journal .daygrid span:last-child{outline:2px solid #fff;outline-offset:1px}
  #journal .key{margin:12px 0 0;display:block;font-size:13px}
  #journal .key:before{content:'';background:#ffdf9e;width:10px;height:10px;display:inline-block;border-radius:3px;margin-right:6px}
  #journal .stat{display:grid;grid-template-columns:1fr 52px 52px;gap:5px;font-size:15px;align-items:center;border-top:1px solid #e8ebe4;padding:9px 0}
  #journal .stat>*:not(:first-child){text-align:center}
  #journal .stat small{font-size:13px}
  #journal .stat b{color:#10644f}
  #journal .next{background:#e1eee1}
  #journal .next h2{margin:5px 0 9px}
  #journal p{font-size:16px}
  #journal .event{border-left:3px solid #c8dcd1;padding-left:13px;margin:12px 0}
  #journal .event b,#journal .event small{display:block}
  #journal .event p{white-space:pre-wrap;margin:6px 0 0}
  #journal h3{margin:0 0 5px;font-size:19px}
  #journal details{margin-bottom:9px}
  #journal details summary{min-height:44px;padding:10px 0}
  #journal .tip{color:#536b60;display:block;margin:10px 0}
  #journal button,#journal select{min-height:44px}
  #journal .actions{display:flex;gap:6px}
  #journal .actions button{font-size:15px;padding:8px}
  #journal .actions .remove{color:#953917;background:transparent;border:0}
  #journal .status{color:#145143;background:#e6f0e5;padding:11px 15px;border-radius:14px;margin:0 0 12px}
  #journal .hide{display:none}
  #journal #journalControls button{font-size:clamp(13px,3.8vw,15px);padding-inline:1px}
  #journal .snapshot{background:#ffefd0}
  #journal .pair{display:block;border-top:1px solid #e8ebe4;margin:10px 0;padding-top:10px}
  #journal .pair small,#journal .pair b{display:block}
  #journal .pair b{margin:4px 0}
  #journal .hero .plan{border-top:1px solid #ffffff3d;margin-top:12px;padding-top:12px;color:#fff}
  #journal .hero .plan small{display:block}
  </style>`;
  const button=(key,value,label,selected=false)=>`<button type="button" data-j="${key}" value="${value}" ${['days','tab'].includes(key)?'aria-pressed="'+selected+'"':''}>${label}</button>`;
  const segments=(key,values,labels)=>'<div class="seg">'+values.map((v,i)=>button(key,v,labels[i],view[key]===v)).join('')+'</div>';
  const todayDate=new Date();
  const day=n=>new Date(todayDate.getFullYear(),todayDate.getMonth(),todayDate.getDate()-n,12);
  const keyOf=n=>day(n).toLocaleDateString('ru-RU');
  const short=n=>day(n).toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
  const dates=n=>Array.from({length:view.days},(_,i)=>keyOf(n+i)).reverse();
  const stats=list=>[new Set(list.map(x=>x.date)).size,list.length,...result.map((_,n)=>list.filter(x=>x.res===n).length)];
  const labels=['Дней с наблюдениями','Наблюдений',...result];
  const sample=(list,range)=>list.filter(x=>range.includes(x.date));
  const span=n=>short(n+view.days-1)+' – '+short(n);
  const relevant=()=>s.logs.map((x,index)=>({...x,index})).filter(x=>db[x.id]&&(view.group<0||db[x.id].k===view.group));
  const blocks=(list,prev,now)=>{
    const observed=list.filter(l=>!l.playOnly),earlier=stats(sample(observed,prev)),recent=stats(sample(observed,now));
    return '<div class="stat"><small>Наблюдения</small><small>Ранее</small><small>Сейчас</small></div>'+labels.map((label,j)=>j>1&&!earlier[j]&&!recent[j]?'':`<div class="stat"><span>${label}</span><span>${earlier[1]?earlier[j]:'—'}</span><b>${recent[1]?recent[j]:'—'}</b></div>`).join('');
  };
  const chooser=()=>`<select aria-label="Направление занятий" id="journalGroup">${['Все направления',...groups].map((t,j)=>'<option value="'+(j-1)+'" '+(view.group===j-1?'selected':'')+'>'+t+'</option>').join('')}</select>`;
  function nextGame(){
    if(level(p)>=3)return safetyBanner()
    const previous=s.logs.find(l=>!l.playOnly&&(view.group<0||db[l.id].k===view.group))
    const idea=previous&&allowed(db[previous.id])&&!s.hide.includes(previous.id)?tipFor(previous):''
    if(idea)return '<article class="next"><small>По последней записи · '+db[previous.id].title+'</small><h2>Что попробовать дальше</h2><p>'+idea+'</p>'+btn('today','К плану','cta')+'</article>'
    const ks=view.group>=0?[view.group]:level(p)>=3?[0]:p.goals;
    const available=ks.flatMap(k=>pool(k));
    // Do not suggest a contact game unless explicitly selected.
    const options=available.filter(g=>!waitOn(s.logs.find(l=>l.id===g.id)));
    const last=s.logs.find(l=>ks.includes(db[l.id]?.k));
    const retry=last&&last.date!==date()&&[1,2].includes(last.res)&&options.find(g=>g.id===last.id&&g.k!==3);
    const g=retry||options.find(g=>!s.logs.some(l=>l.id===g.id))||options.find(g=>g.id!==last?.id)||options[0];
    if(!g)return btn('all','Выбрать другую игру');
    const why=retry?'Можно повторить знакомое действие в упрощённом варианте. '+g.easy:
      g.k===3?'Предлагайте прикосновение только с согласия ребёнка. При сомнении пропустите игру.':
      window.Guide?.items?.[g.id]?.goal||g.tools;
    return `<article class="next"><small>${retry?'Вернуться к игре':'Идея для следующей игры'} · ${groups[g.k]}</small><h2>${g.title}</h2><p>${why}</p>${btn('game:'+g.id,'Открыть игру','cta')}</article>`;
  }
  const observation=l=>`<div class="event"><small>${esc(l.date)}${l.mode==null?'':' · '+Guide.levels[l.mode].title}</small><b>${esc(observationText(l))}</b>${l.answer&&l.res<4?'<small>'+result[l.res]+'</small>':''}${l.signal?'<p>Слова, звуки или жесты · '+esc(l.signal)+'</p>':''}${l.note?'<p>'+esc(l.note)+'</p>':''}</div>`;
  let archiveSnapshot=''
  function archiveRecords(){
    try{
      const data=getLibraryArchive()
      archiveSnapshot=JSON.stringify(data)
      const list=data?.logs||[]
      return '<article><h2>Дополнительная библиотека</h2><p>Записей за всё время · '+list.length+'</p><small>Старые наблюдения хранятся отдельно. Они входят в скачиваемый отчёт и резервную копию. В сравнении периодов участвует только основной дневник.</small></article>'+
        list.slice(0,view.limit).map((l,i)=>'<article><small>'+esc(l.date)+' · вариант '+(l.v+1)+'</small><h3>'+esc(libraryTitles[l.i])+'</h3><div class="event"><b>'+esc(l.kind)+'</b><p>'+esc(l.note)+'</p></div>'+button('delArchive',i,'Удалить запись')+'</article>').join('')+
        (list.length>view.limit?button('more',0,'Показать ещё'):'')
    }catch{return '<article>Не удалось прочитать архив. Проверьте доступ к хранилищу браузера.</article>'}
  }
  function planStats(){
    if(!s.route||view.group>=0)return ''
    const {done,days}=routeInfo()
    return '<div class="plan">Текущий план · '+done.size+' из '+days+' занятий<small>За весь план. Повтор одного занятия засчитывается один раз. Игры вне плана остаются в дневнике.</small></div>'
  }
  function compareGame(before,after){
    const row=(title,l)=>'<div class="pair"><small>'+title+(l?' · '+esc(l.date):'')+'</small>'+(l?'<b>'+esc(observationText(l))+'</b>'+(l.answer&&l.res<4?esc(result[l.res]):'')+(l.signal?'<p>'+esc(l.signal)+'</p>':''):'Нет наблюдений')+'</div>'
    return row('Ранее',before)+row('Сейчас',after)
  }
  function summary(list,now,prev){
    const recent=sample(list,now),observed=recent.filter(l=>!l.playOnly),prior=sample(list,prev).filter(l=>!l.playOnly)
    if(!recent.length)return ''
    const title=view.days===7?'Последние семь дней':'Последние четыре недели'
    let html='<article class="snapshot"><h2>'+title+'</h2><p>Разных игр · '+new Set(recent.map(l=>l.id)).size+'<br>С наблюдением · '+observed.length+'<br>Без наблюдения · '+(recent.length-observed.length)+'</p>'
    if(!observed.length)return html+'<small>В этот период вы отмечали только саму игру. Для сравнения сохраните ответ ребёнка после следующей игры.</small></article>'
    const beforeById=new Map()
    for(const l of prior)if(!beforeById.has(l.id))beforeById.set(l.id,l)
    const last=observed.find(l=>beforeById.has(l.id))
    if(last)return html+'<small>Последний ответ в каждом периоде</small><h3>'+db[last.id].title+'</h3>'+compareGame(beforeById.get(last.id),last)+'</article>'
    const latest=observed[0]
    return html+'<small>Последнее наблюдение</small><h3>'+db[latest.id].title+'</h3>'+observation(latest)+'<small>Для сравнения нужна запись об этой же игре за предыдущий период.</small></article>'
  }
  function overview(){
    const list=relevant(),now=dates(0),prev=dates(view.days),recent=sample(list,now),active=new Set(recent.map(x=>x.date));
    const calendar=now.map((key,j)=>`<span aria-label="${key}, записей ${recent.filter(l=>l.date===key).length}" class="${active.has(key)?'played':''}">${day(view.days-1-j).getDate()}</span>`).join('');
    let output=segments('days',[7,28],['7 дней','28 дней'])+chooser()+`<div class="hero"><small>${span(0)}</small><div class="headline"><div><strong>${active.size}</strong> из ${view.days} дней</div><small>Записей · ${recent.length}</small></div><div class="daygrid">${calendar}</div><small class="key">День с записью · рамка обозначает сегодня</small>${planStats()}</div>${summary(list,now,prev)}`;
    const signals=recent.filter(l=>!l.playOnly&&l.signal)
 if(signals.length)output+='<article><h2>Слова, звуки и жесты</h2><p>'+[...new Set(signals.map(l=>esc(l.signal)))].join(' · ')+'</p><small>Из ваших наблюдений за период</small></article>'
 if(!list.length)return output+'<article><h2>Первое наблюдение</h2><p>После игры отметьте, что получилось. Добавьте конкретную деталь, например «Сам подвинул чашку мишке».</p></article>'+nextGame();
    const seen=new Set([...recent,...sample(list,prev)].filter(l=>!l.playOnly).map(l=>l.id));
    output+=nextGame()+`<article><h2>Два периода</h2><p>Ранее · ${span(view.days)}<br>Сейчас · ${span(0)}</p>${blocks(list,prev,now)}<small class="tip">Прочерк означает, что записей нет. В разные дни игры могут отличаться. Сравнивайте попытки в одной и той же игре.</small></article>`;
    if(seen.size)output+='<h2>По навыкам</h2><p>Откройте игру, чтобы сравнить наблюдения за оба периода.</p>';
    for(const id of seen){
      const g=db[id],log=list.filter(l=>l.id===id&&!l.playOnly),both=log.filter(l=>now.includes(l.date)||prev.includes(l.date));
      output+=`<details data-skill="${id}" ${view.expanded.has(id)?'open':''}><summary>${g.title} · ${both.length}</summary><small>${groups[g.k]}</small><h3>${moments[id].question}</h3><small>Последние ответы за каждый период</small>${compareGame(sample(log,prev)[0],sample(log,now)[0])}${blocks(log,prev,now)}${both.slice(0,3).map(observation).join('')}${both.length>3?button('history',id,'Вся история игры'):''}${allowed(g)?btn('game:'+id,'Повторить игру'):''}</details>`;
    }
    return output;
  }
  function records(){
    const list=relevant().filter(l=>view.only==null||l.id===view.only);
    return chooser()+'<p class="tip">За всё время · '+list.length+'</p>'+(view.only!=null?button('clear',0,'Показать все игры'):'')+list.slice(0,view.limit).map(l=>{
      const g=db[l.id];
      return `<article><small>${groups[g.k]}</small><h3>${g.title}</h3><p>${l.answer?moments[l.id].question:Guide.items[g.id].watch}</p>${observation(l)}<div class="actions">${allowed(g)?btn('game:'+g.id,'Повторить'):''}${button('editnote',l.index,'Изменить')}${btn('delete:'+l.index,'Удалить','remove')}</div></article>`
    }).join('')+(list.length>view.limit?button('more',0,'Показать ещё'):'')+(!list.length?'<article>Пока нет записей по этому выбору.</article>':'');
  }
  const saved=page==='note'&&s.logs.length>0;
  show(styles+`<div id="journal"><h1>Дневник</h1>${saved?'<p role="status" class="status">'+(s.logs[0].playOnly?'Игра отмечена':'Наблюдение добавлено')+' · '+db[s.logs[0].id].title+'</p>':''}${saved&&s.logs[0]?.route&&s.logs[0].route===s.route?.id?btn('today','Вернуться к плану','cta'):''}<div id="journalControls"></div><div id="journalContent"></div><div id="journalFoot">${btn('export','Скачать анкеты и все записи')}<small class="tip">Записи хранятся в этом браузере. В файле могут быть личные сведения. Перед отправкой проверьте его содержимое.</small></div></div>`,'diary');
  const root=$('#journal'),content=$('#journalContent');
  function paint(){
    $('#journalControls').innerHTML=segments('tab',[0,1,2,3],['Обзор','Записи','Анкеты','Архив']);
    content.innerHTML=view.tab===0?overview():view.tab===1?records():view.tab===3?archiveRecords():report();
    if(view.tab===2){
      compare();
      const sel=$('#baseline');
      if(sel){sel.selectedIndex=Math.min(view.baseline,sel.options.length-1);sel.dispatchEvent(new Event('change'));sel.addEventListener('change',()=>view.baseline=sel.selectedIndex)}
    }
    const sel=$('#journalGroup');
    if(sel)sel.onchange=()=>{view.group=+sel.value;view.only=null;view.limit=10;paint();$('#journalGroup').focus({preventScroll:true})};
    content.querySelectorAll('details[data-skill]').forEach(x=>x.ontoggle=()=>{if(x.isConnected)x.open?view.expanded.add(+x.dataset.skill):view.expanded.delete(+x.dataset.skill)});
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button[data-j]');if(!b)return;
    e.stopPropagation();
    const action=b.dataset.j,n=+b.value;
    if(action==='delArchive'){
      if(!confirm('Удалить эту запись из дополнительной библиотеки?'))return
      try{
        const data=getLibraryArchive()
        if(JSON.stringify(data)!==archiveSnapshot){alert('Записи в другой вкладке изменились. Проверьте список ещё раз.');paint();return}
        data.logs.splice(n,1)
        localStorage.setItem(journalArchiveKey,JSON.stringify(data))
        paint()
      }catch{alert('Удалить запись не удалось. Проверьте доступ к хранилищу.')}
      return
    }
    if(action==='editnote'){
      const l=s.logs[n],item=b.closest('article');
      item.innerHTML='<h3>'+db[l.id].title+'</h3>'+editObservation(l.playOnly?{...l,answer:''}:l)+button('keep',n,'Сохранить изменения')+button('cancel',n,'Отмена');
      item.querySelector('.signal').value=l.signal||''
      const area=item.querySelector('textarea');area.value=l.note||'';area.focus();return
    }
    if(action==='keep'){
      const item=b.closest('article');
      const log=s.logs[n],choice=Number(item.querySelector('.choice').value)
      if(choice===moments[log.id].choices.length-1&&!item.querySelector('.signal').value.trim()&&!item.querySelector('textarea').value.trim()){alert('Опишите свой вариант ответа.');return}
      if(log.playOnly&&choice<0){alert('Выберите ответ ребёнка или отмените редактирование.');return}
      Object.assign(log,{signal:item.querySelector('.signal').value.trim(),note:item.querySelector('textarea').value,...changedObservation(log,item)})
      if(choice>=0){log.action=choice;delete log.playOnly}
      clearUpcoming()
      save();
    }
    if(action==='tab'||action==='days'){view[action]=n;if(action==='tab')view.only=null}
    if(action==='more')view.limit+=10;
    if(action==='clear')view.only=null;
    if(action==='history'){view.tab=1;view.only=n;view.limit=10;scrollTo(0,0)}
    paint();
    root.querySelector('button[data-j="'+action+'"][value="'+n+'"]')?.focus({preventScroll:true});
  });
  paint();
}
