const Demo=(()=>{
const captions=`Поставьте машинку перед двумя гаражами.|Подкатите её ближе и остановитесь. Какой гараж выберет малыш?|Поставьте машинку в выбранный гараж. Здесь она свернула вправо.
Прикройте кошку на странице ладонью.|Медленно откройте одно ушко.|Уберите ладонь. Вот кто мяукал!
Поставьте перед мишкой чашку и ложку.|Малыш выбрал чашку? Поднимите её.|Поднесите пустую чашку к мордочке мишки.
Поднимите ладони над коленями.|Дважды легко хлопните по своим коленям.|Раскройте ладони и послушайте ответ.
Посадите зайца на ладонь, как в автобус.|Перевезите его вдоль дивана.|Высадите зайца на другой стороне.
Покажите щенка и кошку.|Пусть щенок вдруг скажет «мяу».|Дайте кошке ответить «гав» или придумайте свой звук.
Покажите один тапок.|Поднесите ладонь к уху, будто звоните.|Загляните за подушку. Вот и пара!
Покажите кубик рядом с корзиной.|Поднимите его над краем корзины.|Разожмите пальцы, чтобы кубик упал внутрь.
Устройте зайца поудобнее.|Потяните полотенце за уголок к лапам.|Накройте лапы, оставив мордочку открытой.
Поставьте маленькую чашку рядом с большой.|Выровняйте чашки одну над другой.|Вложите одну в другую. Оставьте край снаружи.
Положите ладони на стол.|Приподнимите пальцы одной руки.|Опустите их и поднимите пальцы другой.
Раскройте большой конверт.|Опустите край открытки в конверт.|Задвиньте открытку, оставив уголок для захвата.
Расстелите полотенце перед машинкой.|Загните длинные края внутрь.|Прокатите машинку между складками.
Откройте книжку на картинке с котом.|Приподнимите правую страницу за край.|Перелистните её налево. Кто появился?
Покажите мяч и раскройте ладони.|Медленно покатите мяч к ребёнку.|Остановите мяч рядом с его руками.
Прижмите локти к бокам.|Плавно раскройте крылышки.|Сложите их и дайте рукам отдохнуть.
Положите подушку между вами.|Подвиньте её по поверхности к ребёнку.|Предложите передать подушку обратно.
Покажите открытые ладони.|Одна ладонь наклоняется в сторону.|Другая повторяет движение зеркально.
На зелёный пройдите два шага.|Поднимите ладонь, как красный свет.|Остановитесь вместе и замрите.
Начните обычным шагом.|Замедлите шаги рядом с котёнком.|Тихонько остановитесь рядом.
Шагайте на месте под музыку.|Музыка стихла — остановитесь.|Снова запойте и продолжите шаги.
Предложите открытую ладонь.|Дождитесь, пока малыш сам положит руку.|Уберите ладонь, не сжимая пальцев.
Покажите движение на себе и спросите разрешения.|С согласия малыша легко очертите круг на рукаве.|Поднимите палец и сделайте паузу.
Спросите, можно ли коснуться рукава.|С согласия малыша легко проведите по ткани к кисти.|Отведите руку. Одного раза достаточно.
Предложите посадить бабочку на руку.|Только с согласия малыша едва коснитесь кисти.|Бабочка сразу улетает.
Предложите выбрать мяч или машинку.|Дождитесь взгляда или жеста в сторону игрушки.|Сразу передайте выбранную игрушку.
Выложите две игрушки на прилавок.|Пусть покупатель укажет на одну.|Передайте покупку. Теперь поменяйтесь ролями.`.split('\n').map(s=>s.split('|'))
const ink='#293e41',red='#ed734b',gold='#ffc857',teal='#358878',cream='#fff9e8',blue='#5383be',tan='#ce8752',pink='#f4b790'
const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,R=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,P=(d,f,s='none',w=3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,G=(x,y,obj,z=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${z})">${obj}</g>`
const wheel=C(0,0,13,ink)+C(0,0,6,cream)+C(2,0,2,tan)
const car=P('M-42 2Q-42 -8 -29 -9L-17 -27Q-13 -32 10 -30Q19 -30 29 -10Q43 -9 44 2V12H-42Z',red,'#b44b30',2)+P('M-21 -10L-12 -24H-3V-10M3 -24H10L21 -10H3',cream)+R(32,-4,10,7,3,gold)+G(-25,11,wheel)+G(26,11,wheel)
const face=(kind='bear',f=tan)=> (kind==='cat'?P('M-30 -6L-29 -35L-5 -19H5L29 -35L30 -6Z',f):[-1,1].map(n=>kind==='rabbit'?R(n*15-8,-51,16,40,9,f)+R(n*15-4,-46,8,31,5,pink):C(n*23,-19,13,kind==='dog'?ink:f)+C(n*23,-19,7,pink)).join(''))+R(-31,-24,62,54,24,f)+C(-13,-1,3.8,ink)+C(13,-1,3.8,ink)+C(0,11,12,cream)+C(0,7,4,ink)+P('M-6 13q6 8 12 0','none',ink,2)+C(-20,9,4,pink)+C(20,9,4,pink)
const ball=C(0,0,28,red)+P('M-26 -10Q-3 5 5 -27A28 28 0 0 0 -26 -10',gold)+P('M-27 7Q5 26 20 -19Q9 30 -21 18',cream)
const cup=f=>P('M-29 -22H29L23 17Q21 23 14 23H-14Q-21 23 -23 17Z',f)+R(-30,-25,60,8,4,cream)+C(0,0,6,cream)
const hand=(f=pink)=>R(-19,-8,38,41,15,f)+[-15,-5,5,15].map((x,i)=>R(x-5,[-30,-39,-36,-26][i],10,40,5,f)).join('')+G(-21,9,R(-5,-16,11,33,6,f),1,-30)+R(-14,25,28,19,6,f)+R(-18,34,36,14,5,teal)
const book=R(-117,-55,234,116,8,teal)+R(-111,-60,110,113,6,cream)+R(1,-60,110,113,6,cream)
const pillow=R(-47,-31,94,62,15,blue)+R(-39,-24,78,48,10,'#89b6d7')+C(0,0,6,cream)
const shoe=R(-23,-12,28,23,10,red)+R(-23,-3,49,18,8,red)+R(-25,11,52,6,3,cream)
const garage=f=>R(-55,-27,110,75,5,f)+P('M-62 -26L0 -61L62 -26Z',ink)+R(-44,-16,88,64,5,'#33534e')+C(0,-38,7,cream)
const label=t=>R(-35,-16,70,32,14,cream)+'<text text-anchor="middle" y="6" fill="'+ink+'" font-size="17" font-weight="700">'+t+'</text>'
const smooth=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)}
const wood='#965439',mint='#abdac3',white='#fffcf2'
const stitch=(x,y,n)=>Array.from({length:n},(_,i)=>R(x+8*i,y,4,1.6,1,white)).join('')
const stars=(x,y,z)=>G(x,y,P('M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9',gold)+C(12,-10,2,white),z)
const shadow=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="5" fill="#66452b" opacity=".14"/>`
const tree=(x,y,z)=>G(x,y,R(-3,-48,6,49,3,wood)+R(-19,-76,38,56,19,'#66ab8c')+P('M0 -16V-59M0 -32L12 -46M0 -42L-10 -52','none',teal,2),z)
const cloud=R(-29,0,58,8,4,white)+C(-10,0,11,white)+C(5,-4,14,white)+C(18,1,7,white)
function setting(i,t){
 const garden=[0,12,14,15,18,19,20,25].includes(i)
 if(garden)return R(0,0,360,200,0,'#cbe8ec')+C(298,35,22,'#ffde87')+G(49+t*5,34,cloud,.88)+G(229-t*4,24,cloud,.58)+P('M0 80Q60 30 180 81T360 65V200H0Z','#acd6b7')+P('M0 92Q92 123 210 86T360 103V200H0Z','#7abd94')+tree(21,111,.72)+tree(344,108,.8)+tree(328,110,.48)+P('M0 134Q175 97 360 133V200H0Z','#f3d9ad')+Array.from({length:10},(_,k)=>G(5+k*39,122+Math.cos(k*.68)*7,C(0,0,3,white)+C(0,0,1.4,gold),.8)).join('')
 return R(0,0,360,200,1,['#fae3cf','#d5eae2','#f8eaca','#ede1f0'][i%4])+R(21,15,74,81,12,white)+R(27,21,62,69,8,'#addce5')+C(72,39,11,gold)+G(50,57,cloud,.58)+P('M27 81Q49 60 89 78V90H27Z','#95c7a6')+R(55,20,5,72,1,white)+R(24,62,67,5,1,white)+R(261,62,86,6,3,tan)+R(277,42,21,20,4,red)+G(287,42,P('M0 0Q-26 -21 -7 -19Q0 -17 0 0Q4 -29 17 -24Q24 -7 0 0',teal))+R(311,31,9,31,2,blue)+R(321,36,9,26,2,gold)+R(0,110,360,90,0,'#efcd9d')+R(0,110,360,5,0,'#e1b688')+R(13,127,334,62,31,'#fff2d6')+stitch(56,180,32)
}
function auto(x,y,spin,z=1){
 const rim=C(0,0,12,ink)+C(0,0,7,'#ffdfaa')+P('M0 -6V6M-6 0H6','none',white,2)+C(0,0,3,teal)
 return shadow(x,y+21*z,48*z)+G(x,y,P('M-42 9V-3Q-42 -9 -28 -10L-17 -27Q-14 -31 -7 -31H9Q16 -31 26 -10Q43 -9 43 2V10Q41 15 34 15H-36Q-42 15 -42 9',red,'#943c2c',1.8)+P('M-22 -10L-12 -26H-4V-10M1 -26H10L20 -10H1','#d4edf1')+P('M-14 -17L-8 -23M6 -15L11 -20M-35 -5H-21','none',white,2)+R(-44,7,88,6,3,'#b84932')+R(-44,9,12,5,2,cream)+R(34,8,13,6,3,cream)+C(37,0,4,gold)+R(-5,-6,9,3,2,'#9b4533')+G(-25,11,rim,1,spin)+G(25,11,rim,1,spin),z)
}
const depot=f=>R(-51,-24,102,71,4,'#fff3d4')+R(-44,-16,88,63,5,wood)+R(-40,-12,80,59,3,'#394e4b')+P('M-58 -23L0 -56L58 -23Z',f)+P('M-58 -23L0 -56L58 -23','none','#674938',4)+C(0,-35,8,cream)+C(0,-35,4,f)+R(-46,-17,92,6,2,f)
const paw=R(-12,-19,24,32,12,pink)+R(-9,-7,4,16,2,'#e79b75')+R(0,-7,4,16,2,'#e79b75')
const cuff=R(-16,-123,32,108,14,teal)+R(-18,-31,36,17,5,'#92cbb4')+stitch(-12,-22,4)
function grip(x,y,w){return G(x,y,cuff+R(-26,-20,52,22,10,pink)+G(-w,1,paw,.75,12)+G(w,0,paw,.84,-8))}
function draw(i,t,small=false){
 const v=(a,b,c)=>t<1?a+(b-a)*t:b+(c-b)*(t-1),pulse=Math.sin(t*Math.PI*2),wave=Math.sin(t*Math.PI),cat=face('cat',gold),bun=face('rabbit',cream)
 let out='',add=(...args)=>out+=G(...args)
 const a=Math.min(t,1),b=Math.max(0,t-1),lift=Math.sin(Math.PI*a),glow=Math.sin(Math.PI*b)
 switch(i){
 case 0:{
 out+=P('M-40 174H145Q190 174 253 110M145 174Q96 156 87 108','none','#b9ac98',46)+P('M-40 174H145Q190 174 253 110M145 174Q96 156 87 108','none','#fff7dc',3).replace('<path','<path stroke-dasharray="10 10"')
 add(85,77,depot('#d8754e'));add(268,77,depot(teal))
 const x=v(45,151,268),y=169-62*smooth(b),z=.93-.18*b
 out+=auto(x,y,x*5,z)
 if(t>.01&&t<1.6)out+=grip(x-4,y-34*z-116*(1-smooth(a*5))-110*smooth((t-1.22)*3),10)
  out+=stars(321,65,b)+stars(214,49,b*.74);break}
 case 1:case 13:{
 add(180,102,book);add(126,103,bun,.82);add(233,104,face('dog'),.84)
 let r=i===1?1:Math.cos(t*Math.PI/2)
 add(180,102,`<g transform="scale(${r} 1)">${R(0,-60,110,113,6,cream)+stitch(10,40,12)+(r>0?G(55,0,cat):G(55,0,ball,.7))}</g>`)
 if(i===1)add(v(234,244,319),v(105,126,161),hand(),1.42,12)
 else out+=grip(180+102*r,58-29*wave,8)
 break}
 case 2:case 5:{
 const x=i===2?180:106
 add(x,123,R(-44,-38,88,76,31,tan)+C(0,4,26,'#ffe0af'));add(x,79,face(i===2?'bear':'dog'),1.23,9*wave)
 if(i===2){add(85,148,R(-4,-14,8,48,4,tan)+C(0,-16,13,tan),1,36);let u=v(270,238,188),y=v(152,126,102);add(u,y,cup(teal),.78,-26*b);add(u+23,y+8,hand(),.6,-40)}
 else{add(251,132,R(-40,-35,80,63,25,gold));add(251,102,cat,1.18,-10*b);if(t>.28)add(t<1.55?105:248,28,label(t<1.55?'Мяу!':'Гав!'))}
 break}
 case 7:case 11:{
 const box=i===7,x=box?v(62,250,250):180,y=box?v(144,54,54+87*b*b):v(51,80,114)
 if(box)add(250,137,R(-64,-30,128,60,8,wood));else add(180,127,R(-87,-50,174,100,6,tan))
 add(x,y,box?R(-26,-26,52,52,8,red)+R(-20,-20,40,40,6,gold)+C(0,0,11,red):R(-71,-39,142,78,7,white)+C(0,0,23,red)+C(13,-6,9,gold))
 out+=grip(x,box?Math.max(31,y-25)-110*b:y-33,box?20+b*20:19)
 if(box)add(250,149,R(-64,-13,128,32,7,tan)+R(-68,-18,136,9,4,gold)+stitch(-54,5,14));else add(180,127,P('M-87 -49L0 -4L87 -49V49H-87Z',gold)+P('M-87 47L-24 -15M87 47L24 -15','none',tan,2))
 break}
 case 8:add(180,122,R(-46,-40,92,82,30,tan));add(180,88,bun,1.1);add(180,161,R(-70,-12-29*t,140,26+29*t,9,blue)+stitch(-59,-6-29*t,15)+C(0,5-16*t,8,cream));add(265,170-29*t,hand(),.7,-40);break
 case 9:add(231,126,cup(ink),1.7);add(v(81,231,231),v(143,43,98),cup(red));out+=grip(v(81,231,231),v(113,15,68),20);add(231,134,cup(teal),1.55);break
 case 12:add(180,112,R(-157,-64,314,128,13,'#96c9b3'));for(let j of [-1,1])add(180,112+j*(60-19*a),R(-155,-7,310,14,7,teal)+stitch(-140,-1,35));out+=auto(81+189*b,111,b*825);break
 case 14:add(39,112,hand(),1,60);add(320,112,hand(),1,-60);out+=shadow(94+87*t,161,29);add(94+87*t,132,ball,1,t*177);break
 case 18:case 19:case 20:{
 let run=i===18?a:i===19?a*.74+b*.26:t
 if(i===18)add(287,67,R(-22,-45,44,90,16,ink)+C(0,-20,14,t>.91?red:'#626461')+C(0,20,14,t<=.91?'#52d29f':'#626461'))
 if(i===19)add(296,120,cat)
 if(i===20&&Math.abs(t-1)>.08)add(282,48,label('♫'))
 let x=i===20?180:72+134*run,phase=Math.sin(run*2*Math.PI)
 for(let j of [-1,1]){let up=Math.max(0,j*phase);add(x+j*24,130-up*19,R(-13,-49,26,53,12,blue)+G(0,2,shoe,.75),1,-7*j*phase)}
 add(x,81,R(-35,-26,70,53,19,teal)+G(0,-37,face(),.97)+G(-31,5,paw,.77,phase*25)+G(31,5,paw,.77,-phase*25),1,phase*4);break}
 case 22:case 23:{
 add(269,130,hand(),1,90);add(136,130,R(-127,-27,254,54,20,blue)+stitch(-111,-20,27))
 const q=smooth((t-.35)/1.3),angle=q*Math.PI*2,x=i===22?158+14*Math.cos(angle):75+153*q,y=49+77*(smooth(t/.35)-smooth((t-1.65)/.35))+(i===22?14*Math.sin(angle):0)
 if(i===22)out+=`<circle cx="158" cy="126" r="14" stroke="#fff" stroke-dasharray="${q*88} 90" fill="none" stroke-width="2"/>`
 add(x,y-38,hand(),1,180);break}

 case 3:case 10:case 17:case 21:case 24:{
 if(i===3)add(180,172,C(-54,0,55,blue)+C(54,0,55,blue))
 if(i>=21){add(180,117,hand(),1.36,-73);let h=i===21?82:59;add(v(72,180,287),v(16,h,15),hand('#de9768'),.86,145)}
 else for(let j of [-1,1]){
 let dy=i===3?Math.abs(Math.sin(a*Math.PI*2))*44:i===10?-22*Math.max(0,-j*wave):0
 add(180+j*57,86+dy,hand(j<0?pink:'#dc9364'),1.23,i===17?j*v(0,j<0?35:0,35):i===3?165*j:j*10)
 if(i===3&&dy>30)out+=stars(180+j*91,151,(dy-30)/14)}
 break}
 case 4:add(180,139,R(-140,-28,280,69,20,'#76a99b')+stitch(-120,19,30));add(v(76,180,285),94,bun,1.15);add(v(76,180,205),v(139,139,155),hand(),1.1,90);break
 case 6:add(80,144,shoe);add(262,141,shoe);add(264,v(136,136,68),pillow);add(153,v(136,72,95),hand(),1,v(0,35,0));break
 case 15:add(180,123,R(-49,-54,98,107,48,tan));for(let j of [-1,1])add(180+j*37,107,R(-17,-8,34,81,17,'#91512e'),1,-j*v(12,101,12));add(180,79,face(),1.45);break
 case 16:add(v(115,265,115),114,pillow,1.2);add(v(51,201,51),132,hand(),.9,75);break
 default:if(i===26)add(180,150,R(-139,-9,278,33,9,tan)+stitch(-128,10,32));add(96,112,ball);out+=auto(v(243,243,302),v(113,113,77),30*t);add(v(174,240,300),v(45,34,26),hand(),.7,175)
 }
 return `<svg class="scene" viewBox="0 0 360 200" aria-hidden="true">${setting(i,t)+out}</svg>`
}

const style=document.createElement('style');style.textContent=`
.scene{float:none;display:block;width:100%;margin:0;position:static}.mini{float:right;display:block;width:30%;margin:0 0 4px 8px;border-radius:13px;overflow:hidden}.film{background:white;border-radius:20px;overflow:hidden;margin:12px 0 16px}.film .scene{max-height:300px}.film .caption{padding:10px 15px 0;font-weight:600;min-height:74px}.film .controls{display:flex;gap:6px;padding:8px 12px 12px}.film button{margin:0;font-size:15px;min-width:44px;width:auto;padding:10px 12px;min-height:44px}.film .play{flex:1;background:#17634f;color:white}.film button[aria-current=true]{background:#ffe5a0;border-color:#edb33b}.film .track{height:4px;background:#ffeac3}.film .track div{height:100%;background:#df754a}.film button:disabled{opacity:.55}.film .caption small{display:block}.film .scene{border-radius:0}.film button:focus-visible{outline:2px solid #073}
`;document.head.append(style)
function mount(root,i,short=false,story=null,speech=1,initial=0){
 if(!root)return
 let idx=initial,frame=0,playing=false,t=idx,start=0,last=0,all=false,elapsed=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 root.className='film'
 root.innerHTML='<div class="view"></div><div class="controls"><button type="button" class="play"></button>'+[1,2,3].map(n=>'<button type="button" aria-label="Шаг '+n+'">'+n+'</button>').join('')+'</div><div class="caption" aria-live="polite"></div><div class="pager"><button class="prev">Ранее</button><button class="advance">Дальше</button></div>'
 const [play,...keys]=root.querySelectorAll('.controls button'),view=root.querySelector('.view'),next=root.querySelector('.advance'),prev=root.querySelector('.prev')
 function update(){
 root.dataset.step=idx
 view.innerHTML=draw(i,t)
 const copy=root.querySelector('.caption')
 copy.innerHTML='<small>'+(short?'Полный вариант · ':'')+'Шаг '+(idx+1)+' из 3'+(story?' · Для взрослого':'')+'</small><p>'+(story?story[idx]:captions[i][idx])+'</p>'+(story?'<div class="talk"><small>Скажите ребёнку</small>«'+story[idx+3].split('/')[speech]+'»</div>':'')
 keys.forEach((b,j)=>b.setAttribute('aria-current',j===idx))
 prev.disabled=idx===0;next.textContent=idx===2?'Сначала':'Дальше'
 play.textContent=playing?'Ⅱ Пауза':elapsed?'Продолжить':'▶ Смотреть всё'
 play.hidden=reduced
 }
 function pause(){playing=false;cancelAnimationFrame(frame)}
 function seek(n){pause();elapsed=0;idx=n;t=n;update()}
 function run(auto){
 pause();all=auto;playing=true;last=0;update();frame=requestAnimationFrame(tick)
 }
 function tick(now){
 if(!playing||!root.isConnected)return
 if(now-last<32){frame=requestAnimationFrame(tick);return}
 elapsed+=Math.min(70,now-(last||now));last=now
 let span=all?5100:1900,hold=all?2800:0
 if(elapsed>=span){elapsed=0;idx++;t=idx
 if(!all||idx===2)playing=false
 update()
 }else{
 let phase=Math.max(0,(elapsed-hold)/(span-hold))
 t=idx+smooth(phase)
 if(phase>0)view.innerHTML=draw(i,t)
 }
 if(playing)frame=requestAnimationFrame(tick)
 }
 keys.forEach((b,j)=>b.onclick=()=>seek(j))
 root.onclick=e=>e.stopPropagation()
 prev.onclick=()=>seek(Math.max(0,idx-1))
 next.onclick=()=>{if(idx===2)return seek(0);if(reduced||playing||elapsed)return seek(idx+1);elapsed=0;run(false)}
 play.onclick=()=>{if(playing){pause();play.textContent='Продолжить';return}if(!elapsed)seek(0);run(elapsed?all:true)}
 update()
}
return {mount,thumb:i=>'<span class="mini">'+draw(i,0)+'</span>'}
})()
