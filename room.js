/* Short optional activities for an adult and a child together. No scoring or logging. */
const playRoom = (() => {
  const games = [
    {art:'car', title:'Найди машинку', ask:'Где машинка?', hint:'Можно просто посмотреть на неё или коснуться картинки.', items:['car','garage'], goal:'car', answer:'Вот машинка! Би-би!', home:'Поставьте машинку рядом с коробкой. Назовите её и подождите. Если малыш посмотрит на машинку, прокатите её к нему.', link:0},
    {art:'garage', title:'В гараж', ask:'Куда поедет машинка?', hint:'Потяните машинку к гаражу или нажмите сначала на неё, потом на гараж.', items:['garage','car'],goal:'garage', answer:'Приехали! Машинка дома.',home:'Сделайте гараж из открытой коробки. Остановите машинку у входа и спросите «Ещё или домой?». Дождитесь взгляда или жеста.',link:0},
    {art:'cube',title:'Найди пару',ask:'Где такой же кубик?',hint:'Покажите кубик наверху. Предложите выбрать похожую картинку внизу.',items:['ball','cube'],goal:'cube',answer:'Два кубика рядом!',home:'Возьмите два больших кубика. Поставьте их рядом и скажите «Ещё один!». Подождите, захочет ли малыш переставить кубик.',link:7}
  ];
  const labels={garage:'Гараж',car:'Машинка',cube:'Кубик',ball:'Мяч'};
  const art=k=>'<img draggable="false" alt="" src="room/'+k+'.webp">';
  function open(){
    const d=document.createElement('dialog');
    d.className='app-dialog playroom';
    d.setAttribute('aria-labelledby','roomHeading');
    document.body.append(d);
    let game,round,selected,done,voice;
    const find=q=>d.querySelector(q);
    const stop=()=>{if(voice)window.speechSynthesis?.cancel();voice=null};
    d.onclose=()=>{stop();d.remove()};
    const head=t=>`<div class="room-top"><span class="brow">${t}</span><button aria-label="Закрыть" data-room="exit">×</button></div>`;
    function menu(){
      stop();game=null;
      d.innerHTML=head('Играем вместе · от 2 лет')+`<h2 id="roomHeading">Выберите игру</h2>
      <p>Один короткий раунд вместе со взрослым. Можно показать пальцем, ответить взглядом или просто посмотреть.</p>
      ${games.map((g,i)=>`<button class="room-tile" data-room="${i}">${art(g.art)}<span>${g.title}<small>${['Выбор из двух картинок','Движение к цели','Сравнение предметов'][i]}</small></span>›</button>`).join('')}
      <small>Без оценок и обязательных ответов. Если малыш устал, можно закончить в любой момент.</small>`;
      find('.room-tile').focus()
    }
    function play(){
      stop();done=selected=false;
      const items=round?[...game.items].reverse():game.items;
      d.innerHTML=head(game.title+' · '+(round+1)+' из 2')+`<h2 id="roomHeading" tabindex="-1">${game.ask}</h2>
      ${game.art==='cube'?'<div class="room-example" aria-label="Образец кубика">'+art('cube')+'</div>':''}
      <div class="room-board">${items.map(k=>`<button type="button" aria-label="${labels[k]}" data-piece="${k}">${art(k)}</button>`).join('')}</div>
      <div class="room-help" role="status">${game.hint}</div>
      <div class="room-actions"><button data-room="show" class="btn-soft">Показать</button>
      ${window.speechSynthesis&&window.SpeechSynthesisUtterance?'<button data-room="speak" class="btn-soft">Озвучить</button>':''}</div>
      <button data-room="menu" class="btn-ghost">Все три игры</button>`;
      find('h2').focus();
      if(game.art!=='garage')return;
      const car=find('[data-piece=car]'), garage=find('[data-piece=garage]'),img=car.querySelector('img');
      car.style.touchAction='none';
      let start;
      car.onpointerdown=e=>{
        if(e.button!==0||done||!e.isPrimary)return;
        start=e.clientX;car.setPointerCapture(e.pointerId)
      };
      car.onpointermove=e=>{
        if(start==null||done)return;
        const end=garage.offsetLeft-car.offsetLeft;
        const x=Math.sign(end)*Math.min(Math.abs(end),Math.max(0,Math.sign(end)*(e.clientX-start)));
        img.style.transform='translateX('+x+'px)'
      };
      car.onpointercancel=()=>{start=null;img.style.transform=''};
      car.onpointerup=e=>{
        if(start==null||done)return;
        const dx=(e.clientX-start)/(garage.offsetLeft-car.offsetLeft);
        start=null;
        if(dx>.52)finish();else img.style.transform=''
      }
    }
    function finish(){
      if(done)return;done=true;stop();
      const goal=find('[data-piece='+game.goal+']');
      goal.classList.add('found');
      if(game.art==='garage'){
        const car=find('[data-piece=car]'),img=car.querySelector('img');
        img.style.transition='transform .75s ease-in-out';
        img.style.transform='translateX('+((goal.offsetLeft-car.offsetLeft)*.92)+'px) translateY(18%) scale(.56)';
        img.ontransitionend=()=>{if(!img.isConnected)return;goal.append(img);img.style.cssText='';img.className='parked'};
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)img.ontransitionend();
      }
      find('.room-help').innerHTML='<b>'+game.answer+'</b><p>'+game.home+'</p>';
      find('.room-actions').innerHTML=`<button class="btn-primary" data-room="again">${round?'Ещё раз':'Второй раунд'}</button><button class="btn-soft" data-room="home" data-open-game="${game.link}">Игра дома →</button>`;
      find('[data-room=again]').focus({preventScroll:true})
    }
    d.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const {room:a,piece:k}=b.dataset;
      if(a==='exit')return d.close();
      if(a==='menu')return menu();
      if(a==='show')return finish();
      if(a==='again'){round=1-round;return play()}
      if(a==='home'){d.close();return}
      if(a==='speak'){
        stop();
        const fallback=()=>{if(!done&&find('.room-help'))find('.room-help').textContent='Прочитайте вслух «'+game.ask+'»'};
        try{voice=new SpeechSynthesisUtterance(game.ask);voice.lang='ru-RU';voice.rate=.85;voice.onerror=ev=>{if(voice===ev.target)fallback()};speechSynthesis.speak(voice)}catch{fallback()}return
      }
      if(a!=null){game=games[Number(a)];round=0;return play()}
      if(!k||done)return;
      const help=find('.room-help');
      if(game.art==='garage'){
        if(k==='car'){selected=true;b.classList.add('found');help.textContent='Би-би! Теперь коснитесь гаража.';return}
        if(!selected){help.textContent='Вот гараж. Сначала выберите машинку.';return}
      }
      if(k===game.goal)finish();
      else help.textContent=k==='ball'?'Это мяч. А где кубик?':'Это гараж. Где же машинка?'
    };
    menu();d.showModal()
  }
  return open
})();
