/* One matching animation per topic. Other scenarios keep their own text. */
const conversationDemo = (() => {
  const alt = [
    'Машинка едет к гаражу и останавливается у входа.',
    'Мяч медленно катится от взрослого к ребёнку.',
    'На развороте книги с кошкой и собакой ребёнок указывает на животное.',
    'Под крышкой коробки появляется игрушка.',
    'Два ботинка рядом. Рука по очереди касается каждого.',
    'Мишку сажают рядом и приветствуют.',
    'Кубики один за другим встают в башню.',
    'Из двух знакомых игрушек малыш выбирает одну.',
    'Одна машинка движется, другая остаётся на месте.',
    'Кошка устраивается спать на салфетке.',
    'Игрушечная собака сначала движется быстро, затем медленно.',
    'Пустая ложка приближается ко рту мишки.',
    'Мишку понарошку поят из пустой чашки.',
    'Лапы мишки трутся друг о друга, как при мытье рук.',
    'Крупный кубик помещают в кузов игрушечного грузовика.',
    'Ребёнок выбирает игрушку и начинает игру.',
    'Взрослый показывает два предмета и передаёт выбранный.',
    'Мяч прокатывается один раз, затем следует пауза.',
    'Машинка едет вперёд.',
    'Кошка лежит, а собака движется рядом.',
    'Папа открывает книгу и читает.',
    'Машинка оказывается внутри гаража.',
    'Большой и маленький мячи оказываются рядом.',
    'Взрослый ждёт инициативы малыша и передаёт машинку.',
    'Взрослый показывает, как открывается коробка.',
    'Машинка и книга лежат рядом. У ребёнка есть время выбрать.',
    'Край салфетки приподнимается, и появляется мишка.',
    'После короткой игры взрослый останавливается и ждёт ответа.',
    'Папу зовут присоединиться к игре.',
    'У игрушечного прилавка ребёнок выбирает покупку.',
    'Ребёнок открывает книгу и выбирает страницу.',
    'Малыш выбирает мяч из предложенных игрушек.',
    'Игрушечная машинка останавливается, будто сломалась.',
    'Игрушечных животных ставят возле пустой тарелки.',
    'Ложка движется по кругу в пустой кастрюле.',
    'Взрослый показывает лапу игрушечного медведя.',
    'Мишка садится в игрушечный автобус.',
    'Кубик опускается в кузов грузовика.',
    'Шарф оказывается на игрушечном медведе.',
    'Взрослый предлагает выбрать игрушку для новой истории.',
    'За окном проезжает машина.',
    'Вдали идёт собака.',
    'В семейном альбоме указывают на знакомое лицо.',
    'Полотенце переносят на новое место.',
    'В игре в магазин берут чашку и мяч.',
    'Книга открывается на странице с сидящей кошкой.',
    'Из знакомых игрушек малыш выбирает машинку и начинает игру.',
    'Машинка снова движется к знакомому гаражу.',
    'Ладони закрывают лицо взрослого, затем лицо снова появляется.'
  ];

  function mount(host, id, variant, src, poster, back) {
    if (!host) return;
    if (variant !== 0) {
      host.innerHTML = '<button type="button" class="btn-soft" data-demo-return>← К GIF первого варианта</button>';
      host.querySelector('button').onclick = back;
      return;
    }
    host.innerHTML = `<figure class="demo23">
      <div class="demo23-stage"><img alt="" width="520" height="340"></div>
      <figcaption><span role="status">Загружаем GIF…</span>
      <button type="button" class="btn-soft" data-demo-control disabled>Остановить</button></figcaption>
    </figure>`;
    const img = host.querySelector('img');
    const control = host.querySelector('[data-demo-control]');
    const status = host.querySelector('[role=status]');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = false, failed = false;

    function display(animate) {
      failed = false;
      playing = animate;
      img.alt = alt[id];
      img.hidden = false;
      control.disabled = true;
      status.textContent = animate ? 'Загружаем GIF…' : 'Первый вариант';
      control.textContent = animate ? 'Остановить' : 'Смотреть GIF';
      img.onload = () => {
        status.textContent = animate ? 'GIF · Вариант 1' : 'Первый вариант';
        control.disabled = false;
      };
      img.onerror = () => {
        if (!img.isConnected) return;
        failed = true;
        status.textContent = 'Не удалось загрузить показ';
        control.disabled = false;
        control.textContent = 'Повторить';
        img.onerror = () => { img.hidden = true; status.textContent = alt[id]; };
        img.onload = null;
        if (animate) img.src = poster; else img.onerror();
      };
      img.src = animate ? src : poster;
    }
    control.onclick = () => display(failed || !playing);
    display(!motion.matches);
  }
  return mount;
})();
