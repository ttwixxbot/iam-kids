/* ИАМ Kids — Unified App Logic (v20)
   Simple, warm, offline-ready play assistant for mothers with kids 1.5–5 years old.
   100% backward-compatible with iamPlan3 localStorage & v1 JSON backups. */

(() => {
  'use strict';

  const LEGACY_KEY = 'iamPlan3';
  const ARCHIVE_KEY = 'iamplay2false';
  const MULTI_KEY = 'iamKidsStore_v2';

  const GROUPS = ['Речь и общение', 'Мелкая моторика', 'Крупная моторика', 'Мягкие прикосновения'];
  const GROUP_SHORT = ['💬 Речь', '✋ Ручки', '🏃 Движение', '🤍 Касания'];
  const INTERESTS = ['Транспорт', 'Животные', 'Бытовые дела', 'Звуки и ритм'];
  const MONTHS_RU = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const WEEKDAYS_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  const AGE_PRESETS = [
    { label: '1,5–2 года', sub: 'Первые слова и выбор', months: 21 },
    { label: '2–3 года', sub: 'Два слова, сюжеты, мяч', months: 30 },
    { label: '3–4 года', sub: 'Фразы, роли и правила', months: 42 },
    { label: '4–5 лет', sub: 'Истории и воображение', months: 54 }
  ];

  const SITUATIONS = [
    { id: 'all', label: 'Любая ситуация', ids: null, libFilter: null },
    { id: 'quick', label: '⚡ На 2 мин', ids: [0, 1, 3, 5, 7, 8, 9, 10, 11, 14, 15, 17, 18, 20], libFilter: i => i === 48 || i < 16 },
    { id: 'notoys', label: '🤲 Без игрушек', ids: [3, 6, 9, 10, 11, 15, 16, 17, 18, 20, 21, 22, 23, 24], libFilter: i => i === 48 || [13, 20, 28, 40, 41, 43].includes(i) },
    { id: 'quiet', label: '🌙 Тихая игра', ids: [1, 8, 10, 11, 13, 15, 17, 21, 22, 23, 24], libFilter: i => [2, 9, 25, 30, 42, 45, 48].includes(i) },
    { id: 'active', label: '🏃 Подвижная', ids: [14, 15, 16, 17, 18, 19, 20], libFilter: i => [1, 6, 10, 18, 22, 28, 40].includes(i) },
    { id: 'table', label: '🪑 За столом', ids: [1, 2, 5, 7, 9, 10, 11, 13], libFilter: i => [2, 5, 11, 12, 30, 34, 42].includes(i) }
  ];

  const FIELDS = {
    ...extraFields,
    speech: ['Как ребёнок обычно общается?', 'Взглядом, жестами или звуками', 'Отдельными словами', 'Соединяет слова в фразы'],
    understand: ['Как понимает простую просьбу?', 'Легче, когда я показываю', 'Обычно понимает на слух', 'Пока непонятно'],
    hands: ['Что получается с предметами?', 'Сложно взять или удержать', 'Берёт и отпускает', 'Действует двумя руками'],
    body: ['Как удобнее двигаться?', 'Сидя с привычной опорой', 'Ходит, но нужна поддержка', 'Уверенно ходит самостоятельно'],
    concern: ['Есть ли особые ограничения или тревоги?', 'Нет особых опасений', 'Развитие речи или слух', 'Движения или работа рук', 'Раньше умел, теперь перестал', 'Есть боль или ограничения врача'],
    time: ['Сколько времени обычно есть на игру?', 'Пара минут', 'Около пяти минут'],
    goals: ['Чему уделить внимание?', ...GROUPS.slice(0, 3)],
    likes: ['Что увлекает ребёнка?', ...INTERESTS],
    touch: ['Добавить игры с нежными прикосновениями?', 'Нет или пока не уверены', 'Да, ребёнку приятны касания']
  };

  const SURVEY_STEPS = [
    { title: 'Речь и понимание', keys: ['voice','understand','example'] },
    { title: 'Как малыш общается', keys: ['request','mimic','growth'] },
    { title: 'Движения и руки', keys: ['hands','body','touch'] },
    { title: 'Интересы и ритм дня', keys: ['likes', 'goals','priority','time','context'] },
    { title: 'Бережность и здоровье', keys: ['loss', 'hearing', 'concern', 'situation'] }
  ];

  const RESULT_LABELS = ['Самостоятельно', 'С помощью', 'Пока нет', 'Не захотелось играть', 'Выбрал контакт', 'Выбрал дистанцию', 'Сигнал пока неясен', 'Без уточнения'];

  const SOFT_WORDS = ['Би-би, домой!','Мяу! Вот кот.','Мишка пьёт.','Тук!','Зайка едет.','Ав-ав!','Алло!','Кубик в домик.','Лапки под одеялом.','Достали!','Пальчики проснулись.','Письмо ушло.','Ровная дорога.','Листай!','Мяч тут.','У-у, сова!','Вот посылка.','Я тоже!','Машинка, стоп!','Тише, кот спит.','Ля-ля… Тихо.','Я рядом.','Улитка на моём рукаве.','Покажу на себе.','Бабочка на столе.'];
  const LEAD_WORDS = ['Куда нам ехать?','Дай мне подсказку.','Кто придёт в гости?','Я повторю твой ритм.','Где следующая остановка?','Каким голосом мне ответить?','Кому теперь позвоним?','Куда везём груз?','Кого ещё укроем?','Что спрячем первым?','Покажешь свой танец?','Кому передадим письмо?','Где будет поворот?','Что случится дальше?','Куда покатится мяч?','Куда полетит сова?','Кому едет посылка?','Я за тобой.','Дай мне сигнал.','Где котёнок спит?','Теперь ты выбираешь музыку.','Как поздороваемся?','Куда поползёт улитка?','Где остановка?','Куда полетим?'];

  const DB = raw.split('\n').map((r, id) => {
    const [k, min, t, title, tools, start, a, b, c, end, easy, mark] = r.split('|');
    return {
      id, k: +k, min: +min, t: +t, title, tools, start,
      lines: [a, b, c], end, easy, mark,
      walk: [18, 19, 20].includes(id)
    };
  });

  // Expose globals needed by journey.js / coach.js / backup.js helpers if referenced
  window.db = DB;
  window.groups = GROUPS;
  window.fields = FIELDS;
  window.result = RESULT_LABELS;

  const $ = q => document.querySelector(q);
  const esc = x => String(x ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const todayStr = () => {
    const d = new Date();
    return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
  };
  const calDay = () => {
    const n = new Date();
    return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000;
  };
  const photoUrl = (id, k = 0) => `photos/${id}-${k}.webp${id === 11 ? '?v=20' : ''}`;
  const demoUrl = id => `demos/${id}.gif`;
  const demoPoster = id => `demos/${id}.webp`;
  const gifUrl = id => id === 11 ? 'post.gif?v=20' : `loops/${id}.gif?v=16`;

  const multiKey = k => ['concern', 'goals', 'likes'].includes(k);

  function computeMonths(profile) {
    if (!profile) return 30;
    if (Number.isInteger(profile.birthYear) && Number.isInteger(profile.birthMonth)) {
      const now = new Date();
      const diff = (now.getFullYear() - profile.birthYear) * 12 + (now.getMonth() - profile.birthMonth);
      return Math.max(12, Math.min(83, diff));
    }
    return profile.months || 30;
  }

  function formatAge(months) {
    const y = Math.floor(months / 12);
    const m = months % 12;
    const yWord = y === 1 ? 'год' : (y >= 2 && y <= 4 ? 'года' : 'лет');
    return m ? `${y} ${yWord} ${m} мес.` : `${y} ${yWord}`;
  }

  // Fixed safety level: "Пока не уверены" (loss === 2) does NOT lock out games!
  // Only actual pain/doctor restriction (concern 4) or confirmed skill loss (loss 1 / concern 3) activates gentle mode.
  function safetyLevel(profile) {
    if (!profile) return 0;
    const c = Array.isArray(profile.concern) ? profile.concern : [profile.concern || 0];
    if (c.includes(4) || profile.loss === 1 || c.includes(3)) return 3; // doctor restrictions / pain -> calm games only, no strenuous walking/touch
    if (c.includes(2)) return 2; // motor difficulties -> calm / seated alternatives

    return Math.max(0, ...c.filter(v => v <= 1));
  }

  function needsPediatricianNotice(profile) {
    if (!profile) return [];
    const notes = [];
    const c = Array.isArray(profile.concern) ? profile.concern : [];
    if (profile.loss === 1 || c.includes(3)) {
      notes.push('Если малыш перестал пользоваться знакомым словом или навыком, лучше обсудить это с педиатром в ближайшее время — не откладывая.');
    } else if (profile.loss === 2) {
      notes.push('Если позже заметите, что знакомые слова или умения пропадают, обязательно расскажите об этом педиатру.');
    }
    if (profile.hearing === 1 || c.includes(1)) {
      notes.push('При вопросах о речи или слухе полезно проконсультироваться с педиатром или сурдологом.');
    }
    if (c.includes(2)) {
      notes.push('В плане оставлены спокойные игры без сложной опоры. При трудностях с движениями уточните допустимую нагрузку у врача.');
    }
    if (c.includes(4)) {
      notes.push('При боли или ограничениях врача не делайте активные и контактные упражнения — выбирайте только спокойные игры на общение.');
    }
    return notes;
  }

  // --- Multi-Child & Legacy Storage ---
  function emptyChild(id = 'kid_' + Date.now()) {
    return {
      id,
      p: null,
      logs: [],
      fav: [],
      libFav: [],
      hide: [],
      history: [],
      route: null,
      checked: calDay()
    };
  }

  function readLegacyArchive() {
    try {
      const rawArch = localStorage.getItem(ARCHIVE_KEY);
      if (!rawArch) return null;
      const parsed = JSON.parse(rawArch);
      if (parsed && Array.isArray(parsed.logs)) return parsed;
    } catch {}
    return null;
  }

  function mergeArchive(kid, archive) {
    if (!archive || kid.archiveMerged) return;
    if (!Array.isArray(archive.logs)) throw Error('Архив');
    const migrated = archive.logs.map(l => ({
      date: l.date, libId: l.i, libVariant: l.v, answer: l.kind, note: l.note || '', signal: '', res: 7
    }));
    const dateKey = l => String(l.date).split('.').reverse().join('');
    kid.logs = [...kid.logs, ...migrated].sort((a,b) => dateKey(b).localeCompare(dateKey(a)));
    kid.libFav = [...new Set([...(kid.libFav || []), ...(archive.f || [])])];
    kid.archiveMerged = true;
  }

  function loadStore() {
    let store = null;
    try {
      store = JSON.parse(localStorage.getItem(MULTI_KEY));
    } catch {}

    if (!store || !Array.isArray(store.kids) || !store.kids.length) {
      // Migrate from legacy iamPlan3 if present
      let legacy = null;
      try {
        legacy = JSON.parse(localStorage.getItem(LEGACY_KEY));
      } catch {}
      const kid = emptyChild('kid_1');
      if (legacy && typeof legacy === 'object') {
        kid.p = legacy.p || null;
        if (kid.p && !Array.isArray(kid.p.concern)) kid.p.concern = [kid.p.concern || 0];
        kid.logs = Array.isArray(legacy.logs) ? legacy.logs : [];
        kid.fav = Array.isArray(legacy.fav) ? legacy.fav : [];
        kid.hide = Array.isArray(legacy.hide) ? legacy.hide : [];
        kid.history = Array.isArray(legacy.history) ? legacy.history : [];
        kid.route = legacy.route || null;
        kid.checked = legacy.checked ?? calDay();
        if (kid.p && !kid.history.length) {
          kid.history.push({ date: 'Исходная анкета', data: JSON.parse(JSON.stringify(kid.p)) });
        }
      }
      // Also merge legacy library favorites if present
      const arch = readLegacyArchive();
      if (arch && Array.isArray(arch.f)) {
        kid.libFav = [...new Set(arch.f.filter(n => Number.isInteger(n) && n >= 0 && n < LIBRARY_GAMES.length))];
      }
      store = { activeId: kid.id, kids: [kid] };
    }

    // Ensure every child has valid fields
    store.kids.forEach(k => {
      k.logs ??= [];
      k.fav ??= [];
      k.libFav ??= [];
      k.hide ??= [];
      k.history ??= [];
      if (k.p && !Array.isArray(k.p.concern)) k.p.concern = [k.p.concern || 0];
    });
    if (!store.kids.some(k => k.id === store.activeId)) {
      store.activeId = store.kids[0].id;
    }
    mergeArchive(store.kids[0], readLegacyArchive());
    return store;
  }

  let store = loadStore();

  function activeKid() {
    return store.kids.find(k => k.id === store.activeId) || store.kids[0];
  }

  function saveStore() {
    try {
      localStorage.setItem(MULTI_KEY, JSON.stringify(store));
      // Keep original single-profile data intact as a rollback point.
    } catch {
      showToast('Браузер ограничивает сохранение. Данные работают до закрытия вкладки.');
    }
  }

  // --- Game Recommendation & Plan Logic ---
  function isAllowed(g, profile) {
    if (!profile) return true;
    const months = computeMonths(profile);
    const lvl = safetyLevel(profile);
    const c = Array.isArray(profile.concern) ? profile.concern : [];
    if (g.min > months) return false;
    if (lvl >= 3 && ![0,1,2,5,6].includes(g.id)) return false;
    if (lvl >= 2 && [3, 10, 15, 16].includes(g.id)) return false;
    if (g.walk && (profile.body !== 2 || lvl >= 2)) return false;
    if (g.k === 3 && (!profile.touch || lvl >= 2 || c.includes(4))) return false;
    if (c.includes(4) && g.k === 2) return false; // doctor restriction: skip gross motor
    return true;
  }

  const agePicks = [
    [0,1,2,3,7,8,14,17], [2,4,5,9,10,11,15,16,18], [1,4,6,9,12,13,16,17,19],
    [0,3,5,8,11,14,18,20], [4,5,6,10,12,13,17,19,20]
  ];
  function reactionOf(log) {
    if (!log || log.playOnly) return -1;
    return log.action ?? moments[log.id]?.choices.indexOf(log.answer) ?? -1;
  }
  function scoreGame(g, kid) {
    const p = kid.p;
    const lastIdx = kid.logs.findIndex(l => l.libId == null && l.id === g.id);
    let sc = lastIdx < 0 ? 100 : (kid.logs[lastIdx].res === 3 ? -300 : Math.min(50, lastIdx * 8));
    if (!p) return sc;
    const months = computeMonths(p);
    if (p.likes?.includes(g.t)) sc += 12;
    if (p.goals?.includes(g.k)) sc += 18;
    if (g.k === 0 && p.speech === 0 && g.min === 18) sc += 6;
    if (g.k === 0 && p.speech === 2 && g.min >= 30) sc += 6;
    const ageBand = months < 24 ? 0 : months < 36 ? 1 : months < 48 ? 2 : months < 60 ? 3 : 4;
    if (agePicks[ageBand].includes(g.id)) sc += 24;
    if (p.time === 0 && [0, 1, 3, 7, 10, 14, 17].includes(g.id)) sc += 6;
    return sc;
  }

  function getRouteInfo(kid) {
    if (!kid.route) {
      kid.route = { id: Date.now(), weeks: 0, slots: {} };
    }
    const r = kid.route;
    if (![0,2,4,12,24].includes(r.weeks)) r.weeks = 0;
    r.slots ||= {};
    const days = r.weeks ? r.weeks * 3 : 3;
    const done = new Set(
      kid.logs
        .filter(l => l.libId == null && l.route === r.id && Number.isInteger(l.slot) && l.slot >= 0 && l.slot < days)
        .map(l => l.slot)
    );
    let next = 0;
    while (done.has(next) && next < days) next++;
    const active = Math.max(0, Math.min(ui.routeDay ?? next, days - 1));
    return { r, days, done, next, active, week: Math.floor(active / 3) };
  }

  function routePool(kid, slotIndex) {
    const p = kid.p;
    const list = DB.filter(g => isAllowed(g, p) && !kid.hide.includes(g.id));
    const r = kid.route;
    const earlier = Object.entries(r.slots).filter(([j]) => Number(j) < slotIndex).map(([,id]) => id);
    const goals = p?.goals?.length ? p.goals.slice() : [0,1,2];
    if (p?.touch && safetyLevel(p) < 2 && !goals.includes(3)) goals.push(3);
    const day = slotIndex % 3;
    const first = p?.priority === 5 ? 1 : p?.priority === 6 ? 2 : 0;
    const preferred = goals[(Math.max(0,goals.indexOf(first)) + Math.floor(slotIndex / 3) + day) % goals.length];
    const previous = kid.logs.find(l => l.libId == null && l.route === r.id && l.slot === slotIndex - 1);
    const scored = list.map(g => {
      const latest = kid.logs.find(l => l.libId == null && l.id === g.id);
      const used = earlier.filter(id => id === g.id).length;
      let v = scoreGame(g, kid) - used * 19;
      if (g.k === preferred) v += 42;
      if (r.slots[slotIndex - 1] === g.id) v -= 80;
      if (latest?.res === 3 || reactionOf(latest) === 3 || (g.k === 3 && latest && latest.res !== 4)) {
        return { g, v: v - 700 };
      }
      if (r.weeks === 2) {
        if (slotIndex < 3 && used) v -= 300;
        if (slotIndex >= 3 && r.slots[slotIndex - 3] === g.id && g.k !== 3) v += 450;
      } else if (day === 2 && g.k !== 3 && r.slots[slotIndex - 2] === g.id) {
        v += reactionOf(latest) === 0 || [1,2].includes(latest?.res) ? 145 : 40;
      }
      if (previous && previous.id !== g.id && previous.res !== 3) {
        if (reactionOf(previous) === 2 && DB[previous.id]?.t === g.t) v += 36;
        if (reactionOf(previous) === 1 && DB[previous.id]?.k === g.k) v += 18;
      }
      return {g, v};
    });
    return scored.sort((a,b) => b.v - a.v).map(row => row.g);
  }

  function refreshUpcoming(kid, after = -1) {
    if (!kid.route) return;
    const { r, done } = getRouteInfo(kid);
    for (const n of Object.keys(r.slots)) {
      if (+n > after && !done.has(+n)) delete r.slots[n];
    }
  }

  function getSlotGame(kid, slotIndex) {
    const r = kid.route;
    const recorded = kid.logs.find(l => l.libId == null && l.route === r.id && l.slot === slotIndex);
    if (recorded && DB[recorded.id]) {
      r.slots[slotIndex] = recorded.id;
      return isAllowed(DB[recorded.id], kid.p) && !kid.hide.includes(recorded.id) ? DB[recorded.id] : null;
    }
    const pool = routePool(kid, slotIndex);
    const g = pool.find(x => x.id === r.slots[slotIndex]) || pool[0];
    if (g) r.slots[slotIndex] = g.id;
    return g;
  }

  function defaultDifficulty(g, kid) {
    const p = kid.p;
    if (g.k === 3 || !p) return 1;
    const prev = kid.logs.filter(l => l.libId == null && l.id === g.id);
    const latest = prev[0];
    if ((g.k === 1 && p.hands === 0) || (g.k === 2 && p.body !== 2)) return 0;
    if ([1,2,3].includes(latest?.res) || (!prev.length && (computeMonths(p) < 24 || p.mimic >= 3))) return 0;
    if (reactionOf(latest) === 0 && [0,1,7,9,11,13,14].includes(g.id)) return 0;
    if (safetyLevel(p) < 2 && computeMonths(p) >= 30 && !(p.mimic >= 3)) {
      if (reactionOf(latest) === 2 && [0,5,7,8,10,11,12,13,18].includes(g.id)) return 2;
      if (prev.length >= 2 && prev.slice(0,2).every(l => l.res === 0)) return 2;
    }
    return 1;
  }

  // --- UI State & Navigation (with History API!) ---
  const ui = {
    page: 'today',
    tab: 'today',
    routeDay: null,
    // Catalog filters
    catScope: 'all', // 'all' | 'photo' | 'text' | 'fav'
    catSit: 'all',
    catGroup: -1, // -1 or 0..3
    search: '',
    // Active game state
    gameId: 0,
    step: 0,
    showGif: true,
    diff: 1,
    savedTodayLogIdx: null,
    selectedReaction: null,
    assignedSlot: null,
    // Active library game state
    libId: 0,
    libVariant: 0,
    libSavedIdx: null,
    // Diary state
    diaryTab: 'moments', // 'moments' | 'growth' | 'doctor'
    diaryDays: 7,
    diaryLimit: 15,
    editingLogIdx: null,
    // Onboarding / Survey draft
    obStep: 0,
    obExactAge: false,
    obDraft: null,
    surveyStep: 0,
    surveyDraft: null,
    // Scroll memory
    scrollMap: {}
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // Accessible custom modal confirm (replaces ugly native alert/confirm!)
  function openConfirm({ title, text, okLabel = 'Да', cancelLabel = 'Отмена', danger = false }) {
    return new Promise(resolve => {
      const dlg = document.createElement('dialog');
      dlg.className = 'app-dialog';
      dlg.innerHTML = `
        <h2>${esc(title)}</h2>
        <p style="color:var(--muted);margin-bottom:18px">${esc(text)}</p>
        <div class="row">
          <button type="button" class="btn-soft" data-res="0">${esc(cancelLabel)}</button>
          <button type="button" class="${danger ? 'btn-danger' : 'btn-primary'}" data-res="1">${esc(okLabel)}</button>
        </div>
      `;
      dlg.addEventListener('click', e => {
        const b = e.target.closest('button[data-res]');
        if (b) {
          dlg.close(b.dataset.res);
        } else if (e.target === dlg) {
          dlg.close('0');
        }
      });
      dlg.addEventListener('close', () => {
        const ok = dlg.returnValue === '1';
        dlg.remove();
        resolve(ok);
      });
      document.body.append(dlg);
      dlg.showModal();
    });
  }

  // --- SVG Icons ---
  const ICONS = {
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    diary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H5V4z"/><path d="M9 4v17M3 9h3M3 15h3M12 9h5M12 13h4"/></svg>',
    profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.5-9.2-8.7C1.2 9.1 3 5.5 6.5 5.5c2 0 3.5 1.1 5.5 3.1 2-2 3.5-3.1 5.5-3.1 3.5 0 5.3 3.6 3.7 6.8C19 16.5 12 21 12 21z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7-4.5-9.2-8.7C1.2 9.1 3 5.5 6.5 5.5c2 0 3.5 1.1 5.5 3.1 2-2 3.5-3.1 5.5-3.1 3.5 0 5.3 3.6 3.7 6.8C19 16.5 12 21 12 21z"/></svg>'
  };

  const BRAND_HTML = `<a href="#today" class="brand" data-nav="today"><img src="icon.svg" alt="" class="brand-logo">ИАМ <span>Kids</span></a>`;

  // --- Router & History Management ---
  function routeHash() {
    if (ui.page === 'onboarding') return '#start';
    if (ui.page === 'survey') return '#survey';
    if (ui.page === 'game') return '#game/' + ui.gameId;
    if (ui.page === 'libgame') return '#idea/' + ui.libId;
    if (ui.page === 'all') return '#games';
    if (ui.page === 'diary') return '#diary';
    if (ui.page === 'profile') return '#profile';
    return '#today';
  }

  function navigate(nextPage, opts = {}, push = true) {
    $('#toast')?.classList.remove('show');
    ui.scrollMap[ui.page] = window.scrollY;
    ui.page = nextPage;
    if (['today', 'all', 'diary', 'profile'].includes(nextPage)) {
      ui.tab = nextPage;
    }
    Object.assign(ui, opts);
    if (push) {
      const hash = routeHash();
      if (location.hash !== hash) {
        history.pushState({ page: ui.page, gameId: ui.gameId, libId: ui.libId, tab: ui.tab }, '', hash);
      }
    }
    render();
    if (opts.restoreScroll) {
      window.scrollTo(0, ui.scrollMap[nextPage] || 0);
    } else {
      window.scrollTo(0, 0);
    }
  }

  function goBack() {
    if (ui.page === 'onboarding' && ui.obStep > 0) {
      ui.obStep--;
      window.scrollTo(0,0);
      render();
      return;
    }
    if (ui.page === 'survey' && ui.surveyStep > 0) {
      captureSurveyText();
      ui.surveyStep--;
      render();
      return;
    }
    if (ui.page === 'game' || ui.page === 'libgame') {
      if(ui.fromIntro){ui.fromIntro=false;return navigate('onboarding', {restoreScroll:true})}
      navigate(ui.tab || 'today', { restoreScroll: true }, true);
      return;
    }
    if (ui.page === 'survey') {
      captureSurveyText();rememberSurvey();
      navigate('profile', {}, true);
      return;
    }
    navigate('today', {}, true);
  }

  window.addEventListener('popstate', () => {
    parseHashAndRender();
  });

  function parseHashAndRender() {
    const h = location.hash || '';
    const kid = activeKid();
    ui.fromIntro=false;
    if (h.startsWith('#game/')) {
      const id = Math.max(0, Math.min(DB.length - 1, parseInt(h.slice(6), 10) || 0));
      ui.page = 'game';
      ui.gameId = id;
      ui.step = 0;
      ui.showGif = true;
      ui.diff = defaultDifficulty(DB[id], kid);
      ui.savedTodayLogIdx = null;
      ui.selectedReaction = null;
      render();
      return;
    }
    if (h.startsWith('#idea/')) {
      const id = Math.max(0, Math.min(LIBRARY_GAMES.length - 1, parseInt(h.slice(6), 10) || 0));
      ui.page = 'libgame';
      ui.libId = id;
      ui.libVariant = 0;
      ui.libSavedIdx = null;
      render();
      return;
    }
    if (h === '#games') { ui.page = ui.tab = 'all'; render(); return; }
    if (h === '#diary') { ui.page = ui.tab = 'diary'; render(); return; }
    if (h === '#profile') { ui.page = ui.tab = 'profile'; render(); return; }
    if (h === '#survey' && kid.p) return openSurvey();
    if (!kid.p && h !== '#today') {
      startOnboarding(false);
      return;
    }
    ui.page = ui.tab = kid.p ? 'today' : 'onboarding';
    if (ui.page === 'onboarding' && !ui.obDraft) initOnboardingDraft();
    render();
  }

  // --- Onboarding Flow (2 super-simple steps!) ---
  function initOnboardingDraft(forNewKid = false) {
    ui.obStep = 0;
    ui.obExactAge = false;
    ui.obForNewKid = forNewKid;
    ui.ageChosen = false;
    ui.obDraft = {
      name: '',
      months: 30,
      birthYear: null,
      birthMonth: null,
      speech: 1,
      voice: 2,
      understand: 0,
      hands: 2,
      body: 2,
      concern: [0],
      time: 0,
      goals: [0, 1, 2],
      likes: [0, 1],
      touch: 0,
      loss: 0,
      hearing: 0
    };
  }

  function startOnboarding(forNewKid = false) {
    initOnboardingDraft(forNewKid);
    navigate('onboarding', {}, true);
  }

  function validAge(d){
    if(computeMonths(d)>=18&&computeMonths(d)<=71)return true;
    showToast('Проверьте дату рождения. Игры рассчитаны на возраст от 1 года 6 месяцев до 5 лет включительно.');
    ($('#obBirthMonth')||$('#srvBirthMonth'))?.focus();return false
  }
  function finishOnboarding() {
    const draft = ui.obDraft;
    if (ui.obExactAge && $('#obBirthYear')) {
      const y = Number($('#obBirthYear')?.value);
      const m = Number($('#obBirthMonth')?.value);
      if (y) {
        draft.birthYear = y;
        draft.birthMonth = m;
        draft.months = Math.max(18, Math.min(71, computeMonths(draft)));
      }
    }
    if (!draft.goals.length) draft.goals = [0, 1, 2];
    draft.voice = draft.speech === 0 ? 0 : draft.speech === 1 ? 3 : 5;

    let kid;
    if (ui.obForNewKid) {
      kid = emptyChild('kid_' + Date.now());
      store.kids.push(kid);
      store.activeId = kid.id;
    } else {
      kid = activeKid();
    }
    kid.p = JSON.parse(JSON.stringify(draft));
    kid.checked = calDay();
    if(!draft.quickStart) kid.history.push({ date: new Date().toLocaleString('ru-RU'), data: JSON.parse(JSON.stringify(kid.p)) });
    kid.route = { id: Date.now(), weeks: 0, slots: {} };
    ui.routeDay = null;
    saveStore();

    navigate('today', {}, true);
  }

  // --- Header & Nav Rendering ---
  function renderChrome() {
    const header = $('#appHeader');
    const nav = $('#appNav');
    const kid = activeKid();
    document.body.dataset.page = ui.page;

    const showNav = ['today', 'all', 'diary', 'profile'].includes(ui.page);
    nav.hidden = !showNav;

    if (showNav) {
      nav.innerHTML = `<div class="nav-inner">${[
        ['today', 'Сегодня'],
        ['all', 'Игры'],
        ['diary', 'Дневник'],

      ].map(([id, label]) => `
        <button type="button" data-nav="${id}" ${ui.tab === id ? 'aria-current="page"' : ''}>
          ${ICONS[id]}<span>${label}</span>
        </button>
      `).join('')}</div>`;
    }

    if (ui.page === 'onboarding') {
      header.innerHTML = `<div class="header-inner">
        ${ui.obStep > 0 || ui.obForNewKid
          ? `<button type="button" class="icon-btn" data-act="back">${ICONS.back}Назад</button>`
          : BRAND_HTML}
        ${!ui.obForNewKid && ui.obStep === 0
          ? `<button type="button" class="btn-ghost btn-sm" data-nav="all">Все 74 игры →</button>`
          : (ui.obStep > 0 ? `<small>Шаг 2 из 2</small>` : '')}
      </div>`;
      return;
    }

    if (ui.page === 'survey') {
      header.innerHTML = `<div class="header-inner">
        <button type="button" class="icon-btn" data-act="back">${ICONS.back}Назад</button>
        <small>Шаг ${ui.surveyStep + 1} из ${SURVEY_STEPS.length}</small>
      </div>`;
      return;
    }

    if (ui.page === 'game' || ui.page === 'libgame') {
      const previewMode = safetyLevel(kid.p)>=3 || (ui.page==='game' && !isAllowed(DB[ui.gameId],kid.p));
      const saved=(ui.page==='game'?ui.savedTodayLogIdx:ui.libSavedIdx)!=null;
      const isFav = ui.page === 'game' ? kid.fav.includes(ui.gameId) : kid.libFav.includes(ui.libId);
      header.innerHTML = `<div class="header-inner">
        <button type="button" class="icon-btn" data-act="back">${ICONS.back}Назад</button>
        <div class="header-actions">
          <button ${previewMode ? 'hidden style="display:none"' : ''} type="button" class="icon-btn" data-act="shareGame" aria-label="Поделиться игрой с близкими">${ICONS.share}<span>Поделиться</span></button>
          <button type="button" class="icon-btn ${isFav ? 'fav-on' : ''}" data-act="toggleFav" aria-label="${isFav ? 'Убрать из избранного' : 'В избранное'}" aria-pressed="${isFav}">${isFav ? ICONS.heartFill : ICONS.heart}</button>
          ${previewMode?'':`<button class="btn-primary btn-sm" data-act="toResult">${saved?'Записано ✓':'К итогу ↓'}</button>`}
        </div>
      </div>`;
      return;
    }

    // Top-level tabs: clean Brand + Child Switcher (NO redundant Back button!)
    const pillText = kid.p
      ? `${kid.p.name || 'Малыш'} · ${formatAge(computeMonths(kid.p))}`
      : 'Профиль';
    header.innerHTML = `<div class="header-inner">
      ${BRAND_HTML}
      <button type="button" class="kid-pill" data-nav="profile" aria-label="Профиль семьи">
        <span>${esc(pillText)}</span>
      </button>
    </div>`;
  }

  // --- Screen 1: Onboarding ---
  function renderOnboarding() {
    const d = ui.obDraft;
    if (ui.obStep === 0) {
      const curYear = new Date().getFullYear();
      const years = Array.from({ length: 6 }, (_, i) => curYear - 1 - i);
      const selYear = d.birthYear || (curYear - 2);
      const selMonth = d.birthMonth ?? new Date().getMonth();

      return `
        ${!ui.obForNewKid ? `
          <section class="welcome-hero">
            <img src="photos/home.webp" alt="Мама и малыш играют с машинкой" fetchpriority="high">
            <div class="hero-body">
              <span class="brow">От 1,5 до 5 лет · 2–5 минут в день</span>
              <h1>Поиграем вместе?</h1>

            </div>
          </section>
        ` : `<h1>Добавить ребёнка</h1><p class="muted">У каждого малыша будет свой план игр и отдельный дневник.</p>`}

        <div class="card-box">
          <h2>Сколько малышу сейчас?</h2>
          <div class="age-grid">
            ${AGE_PRESETS.map(a => `
              <button type="button" class="age-card" data-ob-age="${a.months}" aria-pressed="${ui.ageChosen && !ui.obExactAge && d.months === a.months}">
                <b>${a.label}</b>
                <small>${a.sub}</small>
              </button>
            `).join('')}
          </div>

          <button type="button" class="btn-ghost btn-sm" style="padding-left:0;margin-bottom:6px" data-act="toggleExactAge">
            ${ui.obExactAge ? '↑ Выбрать примерно' : 'Указать месяц и год рождения'}
          </button>

          ${ui.obExactAge ? `
            <div class="row" style="margin-bottom:10px">
              <label style="margin-top:0">Месяц
                <select id="obBirthMonth">${MONTHS_RU.map((m, i) => `<option value="${i}" ${selMonth === i ? 'selected' : ''}>${m}</option>`).join('')}</select>
              </label>
              <label style="margin-top:0">Год
                <select id="obBirthYear">${years.map(y => `<option value="${y}" ${selYear === y ? 'selected' : ''}>${y}</option>`).join('')}</select>
              </label>
            </div>
          ` : ''}

          <button type="button" class="btn-primary" data-act="startSimple" ${ui.ageChosen?'':'disabled'}>Подобрать игру →</button>
          <button type="button" class="btn-soft" style="margin-top:10px" data-act="obNext">Уточнить речь и ограничения</button>
          <p class="muted" style="font-size:14px;margin:10px 0">Если у ребёнка есть ограничения, укажите их до подбора игры.</p>
          <details id="optionalName"><summary>Добавить имя</summary>
          <label>Имя ребёнка <small>(необязательно)</small>
            <input id="obName" maxlength="24" autocomplete="off" placeholder="Например, Саша" value="${esc(d.name)}">
          </label>

          </details>
          <p class="muted" style="font-size:13px;margin-top:10px">Всё хранится только на вашем устройстве. Игры носят развивающий характер и не заменяют врача.</p>
        </div>

        ${!ui.obForNewKid ? `
          <details>
            <summary>У меня уже есть резервная копия (JSON)</summary>
            ${renderBackupControls(false)}
          </details>
        ` : ''}
      `;
    }

    // Step 2: Quick gentle tuning
    return `
      <span class="brow">Шаг 2 из 2 · Почти готово</span>
      <h1>Что сейчас интересно?</h1>
      <div class="card-box">
        <fieldset>
          <legend>Как малыш сейчас чаще общается?</legend>
          <div class="stack option-list">
            ${[
              [0, 'Взглядом, жестами или звуками'],
              [1, 'Отдельными словами'],
              [2, 'Короткими фразами']
            ].map(([val, label]) => `
              <button type="button" class="option-btn" data-ob-speech="${val}" aria-pressed="${d.speech === val}">${label}</button>
            `).join('')}
          </div>
        </fieldset>

        <fieldset>
          <legend>Во что хочется поиграть?</legend>
          <small style="display:block;margin-bottom:8px">Можно выбрать несколько вариантов</small>
          <div class="stack option-list multi">
            ${GROUPS.slice(0, 3).map((label, i) => `
              <button type="button" class="option-btn" data-ob-goal="${i}" aria-pressed="${d.goals.includes(i)}">${label}</button>
            `).join('')}
            <button type="button" class="option-btn" data-ob-touch="1" aria-pressed="${d.touch === 1}">Мягкие прикосновения (только по согласию малыша)</button>
          </div>
        </fieldset>

        <fieldset><legend>Есть ли особые опасения?</legend>
          <small>Можно отметить несколько пунктов</small>
          <div class="stack option-list multi">${FIELDS.concern.slice(1).map((text,i)=>`<button class="option-btn" type="button" data-ob-care="${i}" aria-pressed="${d.concern.includes(i)}">${esc(text)}</button>`).join('')}</div>
          ${safetyLevel(d)>=3?'<p class="catalog-note">Включим просмотр для взрослого. Обсудите ограничения с педиатром.</p>':''}
        </fieldset>
        <div class="stack" style="margin-top:14px">
          <button type="button" class="btn-primary" data-act="obFinish">Открыть мой план →</button>
          <button type="button" class="btn-ghost" data-act="detailedStart">Уточнить подбор · 5 шагов</button>
        </div>
      </div>
    `;
  }

  // --- Screen 2: Today («Сегодня») ---
  function renderToday() {
    const kid = activeKid();
    if (!kid.p) {
      return `
        <div class="card-box soft">
          <h2>Во что поиграем?</h2>
          <p>Укажите возраст малыша, и мы подберём игры на каждый день.</p>
          <button type="button" class="btn-primary" data-act="startOnboarding">Выбрать возраст</button>
        </div>
        ${renderQuickSituations()}
        ${renderQuickIdeaCard(kid)}
      `;
    }

    const { r, days, done, next, active, week } = getRouteInfo(kid);
    for (let j = 0; j < active; j++) {
      if (r.slots[j] == null) getSlotGame(kid, j);
    }
    const g = getSlotGame(kid, active);
    saveStore();

    const isDone = done.has(active);
    const themes = r.weeks === 2 ? pilotThemes : weekThemes;
    const weekTheme = themes[week] || themes[0];
    const alertsList = needsPediatricianNotice(kid.p);
    const needCheck = calDay() - (kid.checked ?? calDay()) >= 14;

    return `
      ${alertsList.length ? `
        <div class="card-box warn">
          <b>Важно помнить</b>
          ${alertsList.map(n => `<p style="margin-top:6px;font-size:14px">${esc(n)}</p>`).join('')}
        </div>
      ` : ''}

      ${needCheck ? `
        <div class="card-box warm">
          <b>Прошло 2 недели — как успехи?</b>
          <p style="font-size:14px;margin:4px 0 10px">Можно быстро обновить ответы, чтобы игры росли вместе с малышом.</p>
          <button type="button" class="btn-primary btn-sm" data-act="openSurvey">Обновить анкету</button>
        </div>
      ` : ''}

      <h1>${isDone?'Уже поиграли':'Игра на сегодня'}</h1>
      ${g ? `<article class="plan-card">
        <div class="plan-card-img">
          <img src="${photoUrl(g.id, g.id === 1 ? 2 : 0)}" alt="${esc(g.title)}" fetchpriority="high">
          ${isDone ? '<span class="done-badge">✓ Поиграли</span>' : ''}
        </div>
        <div class="plan-card-body">
          <span class="tag cat-${g.k}">${GROUPS[g.k]} · ${g.k === 3 ? 'до 1 мин' : (kid.p.time ? '5 мин' : '2 мин')}</span>
          <h2>${esc(g.title)}</h2>
          <p>${esc(purposes[g.id][1])}</p>
          <small style="display:block;margin-bottom:14px">Что взять: <b>${esc(g.tools)}</b></small>
          <div class="plan-card-actions">
            <button type="button" class="btn-primary" data-open-game="${g.id}" data-from-slot="${active}">
              ${safetyLevel(kid.p) >= 3 ? 'Посмотреть пример' : isDone ? 'Повторить игру' : 'Играть →'}
            </button>
            ${!isDone && routePool(kid, active).length > 1 ? `<button type="button" class="btn-soft" style="width:auto;padding-inline:14px" data-act="swapGame" title="Подобрать другую игру">↻ Другая</button>` : ''}
          </div>
        </div>
      </article>` : `<div class="card-box soft">
        <p>${isDone ? 'Игра за этот день осталась в дневнике. Сейчас она вне вашего подбора.' : 'Все подходящие игры скрыты. Можно вернуть их в план с учётом анкеты.'}</p>
        ${kid.hide.length ? '<button class="btn-soft" data-act="unhideAll">Вернуть скрытые игры</button>' : ''}
        <button class="btn-ghost" data-nav="diary">Открыть дневник</button>
      </div>`}

      ${isDone && next<days?`<button class="btn-soft" data-slot="${next}">Следующая игра →</button>`:''}
      ${next===days?'<button class="btn-primary" data-act="newSelection">Подобрать ещё три игры</button>':''}
      <details id="morePlan"><summary>Мой план · ${done.size} из ${days}</summary>
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:8px">
        <h3 style="margin:0">${r.weeks ? `Неделя ${week + 1} из ${r.weeks}` : 'План на 3 дня'}</h3>
        <small>${done.size} из ${days} дн.</small>
      </div>

      ${r.weeks ? `
        <select id="selectWeek" aria-label="Выбрать неделю" style="margin-bottom:8px">
          ${Array.from({ length: r.weeks }, (_, j) => `<option value="${j}" ${week === j ? 'selected' : ''}>Неделя ${j + 1} · ${themes[j][0]}</option>`).join('')}
        </select>
        <p class="muted" style="font-size:14px;margin-bottom:10px">${esc(weekTheme[1])}</p>
      ` : ''}

      <progress max="${days}" value="${done.size}" aria-label="Прогресс плана" style="margin-bottom:12px"></progress>

      <div class="seg">
        ${[0, 1, 2].map(j => {
          const slotIdx = week * 3 + j;
          return `<button type="button" data-slot="${slotIdx}" aria-pressed="${active === slotIdx}">${done.has(slotIdx) ? '✓ ' : ''}День ${j + 1}</button>`;
        }).join('')}
      </div>

      ${g&&safetyLevel(kid.p)<3?'<button class="btn-ghost" data-act="printWeek">Печать плана или сохранение в PDF</button>':''}
      ${!r.weeks ? '<button type="button" class="btn-soft" data-course="2">План на 2 недели · 6 занятий</button>' : ''}
      <details ${next === days ? 'open' : ''}>
        <summary>${r.weeks ? 'Изменить длительность плана' : 'Планы на 1, 3 или 6 месяцев'}</summary>
        <p class="muted" style="font-size:14px;margin-bottom:10px">Три коротких занятия в неделю в вашем ритме. Все планы бесплатны, записи дневника сохранятся.</p>
        <div class="stack">
          ${[
            [2, '2 недели · 6 занятий'],
            [4, '1 месяц · 4 недели'],
            [12, '3 месяца · 12 недель'],
            [24, '6 месяцев · 24 недели']
          ].filter(([w]) => r.weeks || w !== 2).map(([w, label]) => `<button type="button" class="${r.weeks === w ? 'btn-primary' : 'btn-soft'}" data-course="${w}">${label}</button>`).join('')}
        </div>
      </details>
      </details>
    `;
  }

  function renderQuickSituations() {
    return `
      <div class="chip-row" aria-label="Быстрый подбор под ситуацию">
        ${SITUATIONS.slice(1).map(sit => `
          <button type="button" class="chip" data-quick-sit="${sit.id}">${sit.label}</button>
        `).join('')}
      </div>
    `;
  }

  function renderQuickIdeaCard(kid, idx = 48) {
    const [title, stuff, arr] = LIBRARY_GAMES[idx];
    const [move, line] = arr[0];
    const kidName = kid.p?.name || 'Малыш';
    return `
      <div class="card-box">
        <span class="brow">Идея на 1 минуту · без подготовки</span>
        <h3>${esc(title)}</h3>
        <p style="font-size:15px;margin-bottom:8px">${esc(formatKidName(move, kidName))}.</p>
        <div class="speech-box" style="padding:10px 14px;margin-bottom:12px">
          <div class="speech-quote" style="font-size:17px">«${esc(formatKidName(line, kidName))}»</div>
        </div>
        <button type="button" class="btn-soft btn-sm" data-open-lib="${idx}">Ещё 7 вариантов этой игры →</button>
      </div>
    `;
  }

  // --- Screen 3: Unified 74-Game Catalog («Игры») ---
  function roomCard(kid){
    if(kid.p&&(computeMonths(kid.p)<24||safetyLevel(kid.p)>=2))return '';
    return `<button class="try-room" data-act="playRoom"><img src="room/car.webp" alt=""><span>Игровая комната<small>3 игры на экране · от 2 лет</small></span><b aria-hidden="true">›</b></button>`
  }

  function weekSheet(kid,week){
    const sample={...kid,route:{...kid.route,slots:{...kid.route.slots}}};
    const cards=[];
    for(let i=0;i<week*3+3;i++){
      const g=getSlotGame(sample,i);
      if(i<week*3||!g)continue;
      const script=stories[g.id],speech=Math.min(2,Math.max(0,kid.p.speech??1));
      cards.push(`<article><h2>День ${i%3+1} · ${esc(g.title)}</h2>
      <p><b>${esc(purposes[g.id][0])}</b> · ${esc(g.tools)}</p>
      <p>${esc(script.slice(0,3).join(' '))}</p>
      <p><b>Можно сказать</b> «${esc(script[4].split('/')[speech])}»</p>
      <p>${esc(purposes[g.id][2])}</p><div class="write"></div></article>`)
    }
    return `<section class="week-paper"><h1>ИАМ Kids · ${kid.route.weeks?'Неделя '+(week+1):'Первые три игры'}</h1>
      <p>План на момент печати. Можно поменять дни местами. Остановитесь при дискомфорте. Прикосновения только с согласия ребёнка.</p>${cards.join('')}</section>`
  }
  function renderCatalog() {
    const kid = activeKid();
    const norm=t=>String(t).toLowerCase().replaceAll('ё','е').trim();
    const q=norm(ui.search);
    const suggested=DB.filter(g=>isAllowed(g,kid.p)&&!kid.hide.includes(g.id));
    if((!kid.p||!suggested.length)&&ui.catScope==='personal')ui.catScope='all';
    const pool=ui.catScope==='personal'?suggested:ui.catScope==='text'?[]:ui.catScope==='fav'?DB.filter(g=>kid.fav.includes(g.id)):DB;
    const texts=['personal','photo'].includes(ui.catScope)?[]:LIBRARY_GAMES.map((item,i)=>({item,i})).filter(({i})=>ui.catScope!=='fav'||kid.libFav.includes(i));
    const groups=GROUP_SHORT.map((label,i)=>({label,i})).filter(({i})=>pool.some(g=>g.k===i));
    if(!groups.some(({i})=>i===ui.catGroup))ui.catGroup=-1;
    const section=pool.filter(g=>ui.catGroup<0||ui.catGroup===g.k);
    const available=SITUATIONS.filter(s=>!s.ids||section.some(g=>s.ids.includes(g.id))||(ui.catGroup<0&&texts.some(({i})=>s.libFilter(i))));
    const sit=available.find(s=>s.id===ui.catSit)||available[0];
    ui.catSit=sit.id;
    const photoMatches=section.filter(g=>(!sit.ids||sit.ids.includes(g.id))&&norm([g.title,g.tools,...purposes[g.id],Guide.items[g.id].goal,GROUPS[g.k],...SITUATIONS.filter(t=>t.ids?.includes(g.id)).map(t=>t.label)].join(' ')).includes(q));
    const textMatches=ui.catGroup<0?texts.filter(({item,i})=>(!sit.libFilter||sit.libFilter(i))&&norm([item[0],item[1],LIBRARY_TOPICS[libraryTopicIndex(i)],...item[2].flat(),...SITUATIONS.filter(t=>t.libFilter?.(i)).map(t=>t.label)].join(' ')).includes(q)):[];
    const totalFav = kid.fav.length + kid.libFav.length;
    const totalShown = photoMatches.length + textMatches.length;

    return `
      <div class="catalog-title"><h1>Игры</h1>${kid.p&&suggested.length?`<button class="btn-soft btn-sm" data-cat-scope="${ui.catScope==='personal'?'all':'personal'}" aria-pressed="${ui.catScope==='personal'}">${ui.catScope==='personal'?'Все игры':(kid.p.quickStart?'По возрасту · ':'По анкете · ')+suggested.length}</button>`:''}</div>

      ${!ui.search && ui.catScope==='all' && ui.catSit==='all' && ui.catGroup===-1?roomCard(kid):''}
      <input id="catSearch"  type="search" aria-label="Поиск игр" placeholder="Поиск: мяч, книжка, без игрушек…" value="${esc(ui.search)}" style="margin-bottom:10px">

      <div class="chip-row" aria-label="Раздел игр">
        ${[
          ['all', `Все с GIF · ${DB.length + LIBRARY_GAMES.length}`],
          ['photo', `С фото · ${DB.length}`],
          ['text', `Разговоры · ${LIBRARY_GAMES.length}`],
          ['fav', `♥ Избранное${totalFav ? ' · ' + totalFav : ''}`]
        ].map(([id, label]) => `
          <button type="button" class="chip" data-cat-scope="${id}" aria-pressed="${ui.catScope === id}">${label}</button>
        `).join('')}
      </div>

      <details id="filters" ${ui.catGroup!==-1||ui.catSit!=='all'?'open':''}><summary>Направление и ситуация</summary>
      <div class="catalog-selects">
        ${groups.length?`<select aria-label="Направление" id="catalogDirection"><option value="-1">Все направления</option>${groups.map(({i,label})=>`<option value="${i}" ${ui.catGroup===i?'selected':''}>${GROUPS[i]}</option>`).join('')}</select>`:''}
        <select aria-label="Ситуация" id="catalogSituation">${available.map(t=>`<option value="${t.id}" ${ui.catSit===t.id?'selected':''}>${t.label}</option>`).join('')}</select>
      </div>
      </details>
      ${ui.catScope==='personal'&&!kid.p?.quickStart?'<p class="catalog-note">По анкете · Подборка с учётом возраста и ограничений.</p>':''}
      ${safetyLevel(kid.p)>=3?'<p class="catalog-note">Режим просмотра для взрослых. Игры можно изучить без повторения движений.</p>':''}
      <div style="display:flex;align-items:center;justify-content:space-between;margin:4px 0 12px">
        <small>Найдено: ${totalShown}</small>
        ${(ui.catScope !== 'all' || ui.catSit !== 'all' || ui.catGroup !== -1 || ui.search)
          ? `<button type="button" class="btn-ghost btn-sm" style="padding:4px 8px;min-height:34px" data-act="clearCatalog">Сбросить</button>` : ''}
      </div>

      ${totalShown === 0 ? `
        <div class="card-box">
          <h3>Ничего не нашлось</h3>
          <p class="muted">${ui.catScope === 'fav' ? 'Добавляйте любимые игры сердечком ♡, чтобы быстро открывать их снова.' : 'Попробуйте убрать фильтр или изменить слово поиска.'}</p>
          <button type="button" class="btn-soft btn-sm" data-act="clearCatalog">Показать все игры</button>
        </div>
      ` : `
        <div class="game-grid">
          ${photoMatches.map(g => `
            <button type="button" class="game-tile" data-open-game="${g.id}">
              <img class="game-tile-thumb" loading="lazy" src="${photoUrl(g.id, g.id === 1 ? 2 : 0)}" alt="">
              <div class="game-tile-info">
                <span class="tag cat-${g.k}">${kid.fav.includes(g.id) ? '♥ ' : ''}${GROUPS[g.k]}</span>
                <b>${esc(g.title)}</b>
                <small>${!isAllowed(g,kid.p)||safetyLevel(kid.p)>=3?'Только просмотр':esc(g.tools)} · от ${g.min} мес.</small>
              </div>
            </button>
          `).join('')}
          ${textMatches.map(({ item, i }) => {
            const topic = LIBRARY_TOPICS[libraryTopicIndex(i)];
            const played = kid.logs.some(l => l.libId === i);
            return `
              <button type="button" class="game-tile" data-open-lib="${i}">
                <img class="game-tile-thumb demo-thumb" loading="lazy" decoding="async" alt="" src="${demoPoster(i)}">
                <div class="game-tile-info">
                  <span class="tag cat-4">${kid.libFav.includes(i) ? '♥ ' : ''}${esc(topic)}${played ? ' · ✓' : ''}</span>
                  <b>${esc(item[0])}</b>
                  <small>${esc(item[1])}</small>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  // --- Screen 4: Photo Game Detail (Scannable in 5 sec + 1-tap Done!) ---
  function previewGame(g) {
    const profile = activeKid().p;
    return safetyLevel(profile) >= 3 || !isAllowed(g, profile);
  }

  const homeIdeas = [
    'Нет коробок? Два края диванной подушки могут стать воротами. Вместо машинки по дорожке может ехать ваша ладонь.',
    'Можно взять фотографию знакомого животного. Прикройте его ладонью и оставьте на виду одно ухо.',
    'Пусть вместо мишки завтракает любимая кукла. Если посуды нет, изобразите чашку ладонью.',
    'Вместо хлопков по коленям можно негромко постучать пальцами по столу. После двух звуков оставьте паузу.',
    'Провезите воображаемого пассажира на ладони. Остановками могут быть два края стола.',
    'Найдите в книжке двух знакомых животных. Перепутайте их голоса, а потом верните привычные звуки.',
    'Вместо тапочка можно искать второй носок. Для звонка поднесите ладонь к уху.',
    'Подойдёт пустая коробка и пара свёрнутых носков. Опускайте их внутрь по одному.',
    'Вместо одеяла возьмите чистую салфетку из ткани. Укройте только лапки игрушки.',
    'Замените чашки двумя лёгкими мисками разного размера. Край меньшей миски должен оставаться доступным.',
    'Не нужен стол. Пусть пальцы по очереди поднимаются на ваших коленях.',
    'Вместо конверта подойдёт открытая коробка. Выберите любую знакомую картинку и назовите её коротко — «мяч», «кот», «дом».',
    'Сложите дорожку из чистой наволочки. Вместо машины по ней могут пройти два ваших пальца.',
    'Можно взять семейный альбом с плотными страницами. Остановитесь на знакомом лице.',
    'Вместо мяча можно медленно перекатывать по столу плотный рулон из полотенца.',
    'Можно показать только одно крыло. Малышу достаточно посмотреть, как сова складывает крылья.',
    'Пусть посылкой станет сложенное полотенце. Оставьте его на сиденье между вами.',
    'Если малыш не хочет двигаться, попробуйте повторить его улыбку или удивлённое выражение лица.',
    'Вместо ходьбы пальцы взрослого могут шагать по столу и замирать по сигналу.',
    'Пусть котёнком будет ваша рука. Пройдите пальцами до края стола и остановитесь.',
    'Можно танцевать сидя. Покачайте кистями в ритме и замрите в тишине.',
    'Без касаний помашите друг другу открытой ладонью.',
    'Покажите улитку только на своём рукаве. Можно нарисовать круг в воздухе.',
    'Проведите дорожку на своём рукаве или на полотенце.',
    'Пусть бабочка приземлится на стол рядом с рукой, а затем улетит.'
  ];
  let spoken=null;
  function stopReading(){
    if(!spoken)return;
    const last=spoken;spoken=null;
    last.button.textContent='Озвучить фразу';
    window.speechSynthesis?.cancel();
  }
  function readExample(button){
    if(spoken){stopReading();return}
    const line=button.closest('.speech-box').querySelector('.speech-quote').textContent;
    const fallback=()=>showToast('Озвучка недоступна. Прочитайте фразу в карточке.');
    try{
      const api=window.speechSynthesis;
      const voices=api.getVoices();
      const ru=voices.find(v=>v.lang.toLowerCase().startsWith('ru')&&v.localService);
      if(voices.length&&!ru)return fallback();
      const msg=new SpeechSynthesisUtterance(line);
      if(ru)msg.voice=ru;
      msg.lang='ru-RU';msg.rate=.86;
      spoken={msg,button};button.textContent='Остановить';
      msg.onend=()=>{if(spoken?.msg===msg){spoken=null;button.textContent='Озвучить фразу'}};
      msg.onerror=()=>{if(spoken?.msg===msg){msg.onend();fallback()}};
      api.speak(msg);
      setTimeout(()=>{if(spoken?.msg===msg&&!api.speaking){stopReading();fallback()}},3500)
    }catch{stopReading();fallback()}
  }
  window.addEventListener('pagehide',stopReading);
  function renderGame() {
    const kid = activeKid();
    const g = DB[ui.gameId];
    const u = Guide.items[g.id];
    const src = Guide.sources[u.source];
    const preview = previewGame(g);
    const story = preview ? previewCaptions[g.id] : stories[g.id];
    const m = moments[g.id];
    const speechIdx = Math.min(2, Math.max(0, kid.p?.speech ?? 1));
    const step = ui.step;
    const stepTitles = g.id === 11
      ? ['Подготовьте письмо', 'Вложите открытку', 'Отправьте письмо']
      : ['С чего начать', 'Ваш ход', 'Что дальше'];
    const stepQuote = preview ? '' : story[step + 3].split('/')[speechIdx];
    const diffText = ui.diff === 0 ? u.easy : ui.diff === 1 ? story[6] : u.hard;
    const diffQuote = ui.diff === 0 ? SOFT_WORDS[g.id] : ui.diff === 2 ? LEAD_WORDS[g.id] : null;
    const gifSummary = story.slice(0, 3).join(' ');
    const ageIdea = kid.p ? ageTip(g.id, computeMonths(kid.p)) : '';
    const toolsList = [g.tools];
    const savedLog = ui.savedTodayLogIdx != null ? kid.logs[ui.savedTodayLogIdx] : null;

    return `
      <span class="tag cat-${g.k}">${GROUPS[g.k]} · ${g.k === 3 ? 'до 1 мин' : (kid.p?.time ? 'до 5 мин' : '1–2 мин')}</span>
      <h1 style="margin:8px 0 6px">${esc(g.title)}</h1>
      <p class="muted" style="margin-bottom:10px">${esc(purposes[g.id][1])}</p>

      ${preview ? '<div class="card-box warn"><b>Просмотр для взрослого</b><br>Эта демонстрация для ознакомления. Не просите ребёнка повторять движения.</div>' : `
      <div class="tools-bar" aria-label="Что понадобится">
        ${toolsList.map(t => `<span class="tool-pill">${esc(t)}</span>`).join('')}
      </div>

      <details class="home-tip"><summary>${g.k===3?'Вариант без прикосновений':g.k===2||[3,10].includes(g.id)?'Как упростить движение':'Чем заменить предметы'}</summary><p>${homeIdeas[g.id]}</p></details>
      ${g.k === 3 ? `
        <div class="card-box warn" style="font-size:14px">
          <b>Только по желанию малыша.</b> Сначала покажите на себе и спросите разрешения. Если ребёнок отворачивается или напрягается — сразу остановитесь.
        </div>
      ` : ''}

      `}

      <div class="player-card has-media">
        <div class="step-tabs" role="group" aria-label="Демонстрация игры">
          <button type="button" data-act="toggleGif" aria-pressed="${ui.showGif}">${ui.showGif ? 'GIF' : '← GIF'}</button>
          ${[0, 1, 2].map(j => `
            <button type="button" data-step="${j}" aria-pressed="${!ui.showGif && step === j}">Шаг ${j + 1}</button>
          `).join('')}
        </div>
        <div class="media-stage ${ui.showGif ? 'gif-mode' : ''}" id="mediaStage">
          <img
            src="${ui.showGif ? gifUrl(g.id) : photoUrl(g.id, step)}"
            alt="${esc(ui.showGif ? gifSummary : story[step])}"
            fetchpriority="high"
          >
          <div class="media-overlay-bar">
            ${ui.showGif ? `
              <button type="button" class="media-pill" disabled data-playback>Загрузка…</button>
              <button type="button" class="media-pill" data-step="${step}">Фото по шагам</button>
            ` : `
              <button type="button" class="media-pill" data-act="toggleGif">← К GIF</button>
              <button type="button" class="media-pill" data-act="zoomPhoto">⤢ На весь экран</button>
            `}
          </div>
        </div>

        <div class="step-body" aria-live="polite">
          <div>
            <span class="brow">${preview ? 'Что происходит' : ui.showGif ? 'Коротко вся игра' : `${stepTitles[step]} · ${step + 1} из 3`}</span>
            <p>${esc(ui.showGif ? gifSummary : story[step])}</p>

            ${preview ? '' : `<div class="speech-box">
              <span class="brow">Можно сказать</span>
              <div class="speech-quote">«${esc(ui.showGif ? story.slice(3, 6).map(r => r.split('/')[speechIdx]).join(' ') : stepQuote)}»</div>
              ${window.speechSynthesis&&window.SpeechSynthesisUtterance?'<button class="read-line" data-act="readExample">Озвучить фразу</button>':''}
            </div>`}
          </div>

          ${!ui.showGif ? `
            <div class="step-nav">
              <button type="button" class="btn-soft" data-step="${step - 1}" ${step === 0 ? 'disabled' : ''}>← Назад</button>
              <button type="button" class="btn-primary" data-step="${step < 2 ? step + 1 : 0}">
                ${step < 2 ? 'Дальше →' : '↻ Сначала'}
              </button>
            </div>
          ` : ''}
        </div>
      </div>

      ${preview ? '' : `
      <div class="card-box warm"><span class="brow">Что заметить</span>${esc(purposes[g.id][2])}</div>
      ${g.k !== 3 ? `
        <div class="card-box">
          <div class="seg" style="margin-bottom:10px">
            ${[
              [0, 'Попроще'],
              [1, 'Как в игре'],
              [2, 'Сложнее']
            ].map(([lvl, label]) => `
              <button type="button" data-diff="${lvl}" aria-pressed="${ui.diff === lvl}">${label}</button>
            `).join('')}
          </div>
          <p style="font-size:15px;margin-bottom:${diffQuote ? '8px' : '0'}">${esc(diffText)}</p>
          ${diffQuote ? `<small>Можно сказать: <b>«${esc(diffQuote)}»</b></small>` : ''}
        </div>
      ` : ''}

      <div class="complete-card" id="completeBox">
        <span class="brow">После игры</span>
        ${savedLog ? `
          <h2>✓ Записано в дневник!</h2>
          <p style="font-size:15px;margin-bottom:10px">${esc(savedLog.answer || 'Поиграли сегодня')}${savedLog.signal ? ` · «${esc(savedLog.signal)}»` : ''}</p>
          ${ui.selectedReaction != null && coachTip(g.id, ui.selectedReaction) ? `
            <div class="card-box warm" style="margin-bottom:12px;padding:12px 14px;font-size:14px">
              <b>Идея на следующий раз:</b> ${esc(coachTip(g.id, ui.selectedReaction))}
            </div>
          ` : ''}
          <details>
            <summary>Уточнить реакцию или добавить слово малыша</summary>
            ${renderReactionEditor(g, m, savedLog)}
          </details>
          <div class="row" style="margin-top:8px">
            <button type="button" class="btn-primary" data-nav="today">К игре дня</button>
            <button type="button" class="btn-soft" data-nav="diary">В дневник</button>
          </div>
        ` : `
          <h2>Поиграли?</h2>
          <p style="font-size:15px;margin-bottom:12px">Нажмите одну кнопку, чтобы отметить день, или сразу выберите, как ответил малыш.</p>
          <button type="button" class="btn-primary" data-act="quickDone" style="margin-bottom:12px">✓ Поиграли!</button>
          <details>
            <summary>Отметить реакцию и новое слово</summary>
            ${renderReactionEditor(g, m, null)}
          </details>
        `}
      </div>

      <details>
        <summary>Идеи в быту и продолжение</summary>
        <p><b>В обычной жизни:</b> ${esc(u.transfer)}</p>
        ${ageIdea ? `<p><b>Если хочется продолжить:</b> ${esc(ageIdea)}</p>` : ''}
        <p style="font-size:14px"><a href="${src.url}" target="_blank" rel="noopener noreferrer">${esc(src.title)}</a></p>
      </details>

      <div style="text-align:center;margin-top:8px">
        <button type="button" class="btn-ghost btn-sm" data-act="hideGame">Скрыть эту игру из плана</button>
      </div>
      `}
    `;
  }

  function renderReactionEditor(g, m, existingLog) {
    const choices = m.choices;
    return `
      <p style="font-size:14px;font-weight:750;margin:4px 0 8px">${esc(m.question)}</p>
      <div class="quick-reactions">
        ${choices.map((ch, idx) => `
          <button type="button" class="reaction-chip" data-react="${idx}" aria-pressed="${ui.selectedReaction === idx}">${esc(ch)}</button>
        `).join('')}
      </div>
      ${g.k === 3 ? '' : `<label>Как получилось? <small>(по желанию)</small><select id="noteSupport">
        ${[7,0,1,2].map(n=>`<option value="${n}" ${existingLog?.res === n ? 'selected' : ''}>${esc(RESULT_LABELS[n])}</option>`).join('')}
      </select></label>`}
      <label style="margin-top:8px">Слово, звук или жест малыша <small>(по желанию)</small>
        <input id="noteSignal" maxlength="60" placeholder="${esc(m.signal)}" value="${esc(existingLog?.signal || '')}">
      </label>
      <label>Короткая заметка <small>(по желанию)</small>
        <textarea id="noteText" rows="2" maxlength="500" placeholder="${esc(m.note)}">${esc(existingLog?.note || '')}</textarea>
      </label>
      <button type="button" class="btn-primary" style="margin-top:10px" data-act="saveReaction">
        ${existingLog ? 'Обновить запись' : 'Сохранить в дневник'}
      </button>
    `;
  }

  // --- Screen 5: 49 Conversation Game Detail (Integrated!) ---
  function renderLibGame() {
    const kid = activeKid();
    const kidName = kid.p?.name || 'Малыш';
    const [title, stuff, arr] = LIBRARY_GAMES[ui.libId];
    const [move, line] = arr[ui.libVariant];
    const topic = LIBRARY_TOPICS[libraryTopicIndex(ui.libId)];
    const [sigAction, sigHint] = LIBRARY_SIGNALS[ui.libId];
    if(safetyLevel(kid.p)>=3)return `<span class="tag cat-4">${esc(topic)}</span><h1>${esc(title)}</h1><p class="catalog-note">Для ознакомления взрослым. Не просите ребёнка повторять действия.</p><div data-demo-host></div><div class="card-box"><small>Вариант ${ui.libVariant+1} из ${arr.length}</small><h2>Пример фразы</h2><p>${esc(line)}</p><button class="btn-soft" data-act="nextLibVariant">Другой вариант</button></div>`;
    const speechTips = [
      'Попроще: покажите одно движение и назовите его одним словом. Можно просто поиграть молча.',
      'Слово + слово: добавьте к слову малыша одно своё (на «мяч» ответьте «мяч катится»).',
      'Сюжет: предложите малышу придумать продолжение и подхватите его идею.'
    ];
    const tip = speechTips[Math.min(2, Math.max(0, kid.p?.speech ?? 1))];
    const savedLog = ui.libSavedIdx != null ? kid.logs[ui.libSavedIdx] : null;

    return `
      <span class="tag cat-4">${esc(topic)} · 2–5 мин</span>
      <h1 style="margin:8px 0 6px">${esc(title)}</h1>
      <div class="tools-bar">
        <span class="tool-pill">🧺 ${esc(stuff)}</span>
      </div>
      <div data-demo-host></div>

      <div class="card-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px">
          <small>Вариант ${ui.libVariant + 1} из ${arr.length}</small>
          <button type="button" class="btn-soft btn-sm" data-act="nextLibVariant">↻ Другой вариант</button>
        </div>

        <span class="brow">Что сделать</span>
        <p style="font-size:17px">${esc(formatKidName(move, kidName).replace(/\.$/, ''))}.</p>

        <div class="speech-box">
          <span class="brow">Скажите малышу</span>
          <div class="speech-quote">«${esc(formatKidName(line, kidName))}»</div>
        </div>

        <span class="brow">Как поддержать ответ</span>
        <p style="font-size:15px">${esc(LIBRARY_RESPONSES[ui.libId])}</p>
        <p class="muted" style="font-size:14px;margin-top:8px">${esc(tip)}</p>
      </div>

      <div class="complete-card">
        <span class="brow">После игры</span>
        ${savedLog ? `
          <h2>✓ Записано в дневник!</h2>
          <p style="font-size:15px;margin-bottom:10px">${esc(savedLog.answer || 'Поиграли')}${savedLog.signal ? ` · «${esc(savedLog.signal)}»` : ''}</p>
          <div class="row">
            <button type="button" class="btn-primary" data-nav="all">К другим играм</button>
            <button type="button" class="btn-soft" data-nav="diary">В дневник</button>
          </div>
        ` : `
          <h2>Поиграли?</h2>
          <button type="button" class="btn-primary" data-act="libQuickDone" style="margin-bottom:10px">✓ Поиграли!</button>
          <details>
            <summary>Добавить слово или заметку</summary>
            <label>Что заметили?
              <select id="libKind">
                <option>${esc(sigAction)}</option>
                <option>Ответил взглядом или жестом</option>
                <option>Ответил звуком</option>
                <option>Сказал слово</option>
                <option>Ответил фразой</option>
                <option>Поиграли спокойно</option>
              </select>
            </label>
            <label>Новое слово, звук или заметка
              <input id="libSignal" maxlength="60" placeholder="${esc(sigHint)}">
            </label>
            <button type="button" class="btn-primary" style="margin-top:10px" data-act="libSaveDetail">Сохранить в дневник</button>
          </details>
        `}
      </div>
    `;
  }

  // --- Screen 6: Warm Diary («Дневник») ---
  function renderDiary() {
    const kid = activeKid();
    return `
      <h1>Дневник${kid.p?.name ? ' · ' + esc(kid.p.name) : ''}</h1>
      <div class="seg no-print">
        ${[
          ['moments', 'Моменты'],
          ['growth', 'Динамика'],
          ['doctor', 'Для врача']
        ].map(([id, label]) => `
          <button type="button" data-diary-tab="${id}" aria-pressed="${ui.diaryTab === id}">${label}</button>
        `).join('')}
      </div>
      ${ui.diaryTab === 'moments' ? renderDiaryMoments(kid) : ui.diaryTab === 'growth' ? renderDiaryGrowth(kid) : renderDiaryDoctor(kid)}
    `;
  }

  function buildCalendar(kid, numDays) {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    const fmt = d => String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();

    const dateSet = new Set();
    const daysList = [];
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(todayMidnight.getTime() - i * 86400000);
      const key = fmt(d);
      dateSet.add(key);
      daysList.push({ date: d, key, isToday: i === 0 });
    }

    const recentLogs = kid.logs.filter(l => dateSet.has(l.date));
    const activeDates = new Set(recentLogs.map(l => l.date));

    // Align first day to Monday (Mon=0..Sun=6)
    const firstDow = (daysList[0].date.getDay() + 6) % 7;
    const cells = [
      ...Array.from({ length: firstDow }, () => '<span class="cal-cell empty"></span>'),
      ...daysList.map(d => {
        const cls = ['cal-cell', activeDates.has(d.key) ? 'played' : '', d.isToday ? 'today' : ''].filter(Boolean).join(' ');
        return `<span class="${cls}" title="${d.key}">${d.date.getDate()}</span>`;
      })
    ].join('');

    return { cells, activeCount: activeDates.size, recentLogs };
  }

  function renderDiaryMoments(kid) {
    const { cells, activeCount, recentLogs } = buildCalendar(kid, ui.diaryDays);
    const allWords = [...new Set(kid.logs.map(l => (l.signal || '').trim()).filter(Boolean))];
    const recentSignals = new Set(recentLogs.map(l => l.signal?.trim()).filter(Boolean));
    const detailsCount = recentLogs.filter(l => !l.playOnly).length;

    return `
      <div class="seg">
        <button type="button" data-diary-days="7" aria-pressed="${ui.diaryDays === 7}">7 дней</button>
        <button type="button" data-diary-days="28" aria-pressed="${ui.diaryDays === 28}">28 дней</button>
      </div>

      <div class="card-box hero-dark">
        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:14px">
          <div>
            <small>За последние ${ui.diaryDays} дней</small>
            <div style="font-size:28px;font-weight:900;line-height:1.1;margin-top:2px">${activeCount} ${({one:'день',few:'дня'})[new Intl.PluralRules('ru').select(activeCount)] || 'дней'} вместе</div>
          </div>
          <small>Записей · ${recentLogs.length}</small>
        </div>
        <small>Наблюдений · ${detailsCount}　Разных слов и жестов · ${recentSignals.size}</small>
        <div class="cal-head">${WEEKDAYS_RU.map(w => `<span>${w}</span>`).join('')}</div>
        <div class="cal-grid">${cells}</div>
        <small style="display:block;margin-top:12px">Жёлтые кружки — дни с играми · белая рамка — сегодня</small>
      </div>

      ${allWords.length ? `
        <div class="card-box">
          <span class="brow">Словарь и сигналы малыша</span>
          <p class="muted" style="font-size:14px;margin-bottom:4px">То, что вы записали во время игр:</p>
          <div class="words-cloud">
            ${allWords.slice(0, 30).map(w => `<span class="word-pill">«${esc(w)}»</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <h2 style="margin:18px 0 10px">Лента моментов (${kid.logs.length})</h2>

      ${kid.logs.length === 0 ? `
        <div class="card-box soft">
          <h3>Здесь появятся ваши тёплые моменты</h3>
          <p>Откройте любую игру и нажмите «Поиграли ✓» — запись сохранится сразу.</p>
          <button type="button" class="btn-primary btn-sm" data-nav="today">Открыть игру</button>
        </div>
      ` : kid.logs.slice(0, ui.diaryLimit).map((l, idx) => renderLogCard(l, idx)).join('')}

      ${kid.logs.length > ui.diaryLimit ? `
        <button type="button" class="btn-soft" data-act="moreDiary">Показать ещё</button>
      ` : ''}

    `;
  }

  function renderLogCard(l, idx) {
    const isLib = l.libId != null;
    const title = isLib ? (LIBRARY_GAMES[l.libId]?.[0] || 'Разговорная игра') : (DB[l.id]?.title || 'Игра');
    const tagText = isLib ? 'Разговорная игра' : GROUPS[DB[l.id]?.k ?? 0];
    const tagCls = isLib ? 'cat-4' : 'cat-' + (DB[l.id]?.k ?? 0);

    const action = isLib ? -1 : moments[l.id].choices.indexOf(l.answer);
    const tip = !l.playOnly && activeKid().p && safetyLevel(activeKid().p) < 2
      ? (isLib ? LIBRARY_RESPONSES[l.libId] : isAllowed(DB[l.id], activeKid().p) && action >= 0 ? coachTip(l.id, action) : '') : '';
    if (ui.editingLogIdx === idx) {
      return `
        <div class="card-box">
          <h3>${esc(title)}</h3>
          ${isLib ? '' : `<label>Ответ ребёнка<select id="editAnswer"><option value="-1">Оставить как есть</option>${moments[l.id].choices.map((choice,i)=>`<option value="${i}">${esc(choice)}</option>`).join('')}</select></label>`}
          <label>Слово, звук или жест
            <input id="editSig" maxlength="60" value="${esc(l.signal || '')}">
          </label>
          <label>Заметка
            <textarea id="editNote" rows="2" maxlength="500">${esc(l.note || '')}</textarea>
          </label>
          <div class="row" style="margin-top:10px">
            <button type="button" class="btn-soft" data-act="cancelEditLog">Отмена</button>
            <button type="button" class="btn-primary" data-save-log="${idx}">Сохранить</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="card-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">
          <span class="tag ${tagCls}">${esc(tagText)}</span>
          <small>${esc(l.date)}</small>
        </div>
        <h3>${esc(title)}</h3>
        <div class="moment-item">
          <b>${esc(l.answer || (l.playOnly ? 'Поиграли вместе' : RESULT_LABELS[l.res] || 'Поиграли'))}</b>
          ${l.signal ? `<p style="font-size:15px;margin:4px 0">Слова или жест: <b>«${esc(l.signal)}»</b></p>` : ''}
          ${l.note ? `<p style="font-size:14px;color:var(--muted);margin:4px 0 0">${esc(l.note)}</p>` : ''}
        </div>
        ${tip ? `<details><summary>Что попробовать в следующий раз</summary><p>${esc(tip)}</p></details>` : ''}
        <div class="row no-print" style="margin-top:10px">
          <button type="button" class="btn-soft btn-sm" style="flex:1" ${isLib ? `data-open-lib="${l.libId}" data-lib-variant="${l.libVariant ?? 0}"` : `data-open-game="${l.id}"`}>Повторить</button>
          <button type="button" class="btn-ghost btn-sm" data-edit-log="${idx}">Изменить</button>
          <button type="button" class="btn-ghost btn-sm" style="color:var(--danger)" data-del-log="${idx}">Удалить</button>
        </div>
      </div>
    `;
  }

  function describeField(profile, k) {
    if (!profile) return '';
    if (k === 'months') return formatAge(computeMonths(profile));
    if (freeKeys.includes(k)) return profile[k] || '';
    if (profile[k] == null) return '';
    return [profile[k]].flat().sort().map(i => FIELDS[k]?.[i + 1] || '').filter(Boolean).join(', ');
  }

  function renderDiaryGrowth(kid) {
    const h = kid.history || [];
    if (!kid.p) {
      return `<div class="card-box"><p>Сначала заполните профиль малыша, чтобы видеть динамику.</p><button type="button" class="btn-primary btn-sm" data-act="startOnboarding">Заполнить</button></div>`;
    }
    if(!h.length)return '<div class="card-box"><h2>Что меняется со временем</h2><p>Заполните первую анкету, чтобы позже сравнить ответы. Игры уже сохраняются в дневнике.</p><button class="btn-primary" data-act="openSurvey">Заполнить анкету</button></div>';
    const compareKeys = ['months', 'voice', 'understand', 'hands', 'body', 'goals', 'likes', 'touch', 'concern'];
    let diffHtml = '';
    if (h.length > 1) {
      const first = h[0].data;
      const changes = compareKeys.filter(k => {
        const a = describeField(first, k);
        const b = describeField(kid.p, k);
        return a && b && a !== b;
      });
      diffHtml = changes.length
        ? changes.map(k => `
            <div class="moment-item">
              <small>${esc(k === 'months' ? 'Возраст' : FIELDS[k][0])}</small>
              <p style="font-size:14px;color:var(--muted);margin:2px 0">Было: ${esc(describeField(first, k))}</p>
              <b>Стало: ${esc(describeField(kid.p, k))}</b>
            </div>
          `).join('')
        : '<p class="muted">Ответы в последней и первой анкете пока совпадают.</p>';
    }

    return `
      <div class="card-box">
        <h2>Как растёт ${esc(kid.p.name || 'малыш')}</h2>
        ${h.length > 1
          ? `<small style="display:block;margin-bottom:10px">Сравнение с анкетой от ${esc(h[0].date)}</small>${diffHtml}`
          : '<p class="muted">Первая анкета сохранена. Обновите её через пару недель, и здесь появятся все перемены.</p>'}
        <button type="button" class="btn-primary" style="margin-top:12px" data-act="openSurvey">Обновить анкету</button>
      </div>
    `;
  }

  function renderDiaryDoctor(kid) {
    const words = [...new Set(kid.logs.map(l => (l.signal || '').trim()).filter(Boolean))];
    const p = kid.p;
    return `
      <div class="card-box no-print">
        <h2>Сводка для педиатра или логопеда</h2>
        <p class="muted">Чистый лист с возрастом, словами и наблюдениями из игр — удобно распечатать или сохранить в PDF.</p>
        <div class="row" style="margin-top:12px">
          <button type="button" class="btn-primary" data-act="printSummary">🖨️ Печать / PDF</button>
          <button type="button" class="btn-soft" data-act="exportTxt">Скачать .txt</button>
        </div>
      </div>

      <div class="card-box" id="doctorSheet">
        <span class="brow">Сводка наблюдений семьи · ${todayStr()}</span>
        <h2>${esc(p?.name || 'Ребёнок')}${p ? ' · ' + formatAge(computeMonths(p)) : ''}</h2>
        ${p && !p.quickStart ? `
          <p style="font-size:15px"><b>Общение:</b> ${esc(describeField(p, p.voice != null ? 'voice' : 'speech') || 'не указано')}</p>
          ${p.example ? `<p style="font-size:15px"><b>Пример дома:</b> «${esc(p.example)}»</p>` : ''}
          ${p.situation ? `<p style="font-size:15px"><b>Заметка семьи:</b> ${esc(p.situation)}</p>` : ''}
        ` : ''}
        ${words.length ? `<p style="font-size:15px"><b>Замеченные слова, звуки и жесты:</b> ${words.map(w => '«' + esc(w) + '»').join(', ')}</p>` : ''}
        <h3 style="margin-top:14px">Последние игры (${Math.min(15, kid.logs.length)} из ${kid.logs.length})</h3>
        ${kid.logs.length ? kid.logs.slice(0, 15).map(l => {
          const title = l.libId != null ? LIBRARY_GAMES[l.libId]?.[0] : DB[l.id]?.title;
          return `<div class="moment-item"><small>${esc(l.date)} · ${esc(title || '')}</small><b>${esc(l.answer || 'Поиграли')}</b>${l.signal ? `<div>«${esc(l.signal)}»</div>` : ''}${l.note ? `<small>${esc(l.note)}</small>` : ''}</div>`;
        }).join('') : '<p class="muted">Записей пока нет.</p>'}
      </div>
    `;
  }

  // --- Screen 7: Profile («Профиль») ---
  function renderProfile() {
    const kid = activeKid();
    return `
      <h1>Профиль семьи</h1>
      ${kid.p?.quickStart?'<p class="muted">Игры подобраны по возрасту. В анкете можно уточнить интересы и ограничения.</p>':''}
      ${!kid.p?'<button class="btn-primary" data-act="startOnboarding">Выбрать возраст</button>':''}

      <div class="card-box">
        <span class="brow">Дети</span>
        <div class="stack" style="margin-bottom:12px">
          ${store.kids.map(k => {
            const isActive = k.id === store.activeId;
            const label = k.p ? `${k.p.name || 'Малыш'} · ${formatAge(computeMonths(k.p))}` : 'Новый профиль (не настроен)';
            return `
              <button type="button" class="option-btn" data-switch-kid="${esc(k.id)}" aria-pressed="${isActive}">
                <span><b>${esc(label)}</b><br><small>Игр в дневнике: ${k.logs.length}</small></span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="row">
          <button type="button" class="btn-soft" data-act="addKid">+ Добавить ребёнка</button>
          ${kid.p ? `<button type="button" class="btn-primary" data-act="openSurvey">Настроить анкету</button>` : ''}
        </div>
      </div>

      ${kid.hide.length ? `
        <div class="card-box">
          <p>Скрыто игр из плана: <b>${kid.hide.length}</b></p>
          <button type="button" class="btn-soft btn-sm" data-act="unhideAll">Вернуть все игры</button>
        </div>
      ` : ''}

      <div class="card-box warm">
        <span class="brow">Без экрана · Для дороги и печати</span>
        <h3>Семейный комплект (PDF и ролики)</h3>
        <p style="font-size:14px;margin-bottom:12px">31 страница карточек для печати и 25 коротких роликов, чтобы оставить бабушке или взять в поездку.</p>
        <a href="family.html" class="btn-primary btn-sm" style="display:inline-flex;align-items:center;text-decoration:none;color:#191919">Открыть комплект →</a>
      </div>

      <details>
        <summary>Резервная копия и перенос на другой телефон</summary>
        ${renderBackupControls(true)}
      </details>

      <details>
        <summary>Как установить как приложение (без интернета)</summary>
        <p style="font-size:14px"><b>На iPhone (Safari):</b> нажмите кнопку «Поделиться» внизу экрана → «На экран „Домой“».</p>
        <p style="font-size:14px"><b>На Android (Chrome):</b> нажмите меню «⋮» → «Добавить на главный экран».</p>
        <p class="muted" style="font-size:13px">После открытия основные экраны и фото игр работают даже без сети.</p>
      </details>

      <details>
        <summary>Безопасность и на чём основаны игры</summary>
        <p style="font-size:14px">Играйте под присмотром взрослого с целыми предметами без мелких деталей. Не заставляйте повторять — при усталости или дискомфорте остановитесь. Материалы не заменяют консультацию педиатра.</p>
        <div class="stack" style="gap:6px;margin-top:8px">
          ${Guide.sources.map(s => `<a href="${s.url}" target="_blank" rel="noopener noreferrer" style="font-size:14px">${esc(s.title)}</a>`).join('')}
        </div>
      </details>

      <div style="margin-top:16px">
        <button type="button" class="btn-danger" data-act="resetAll">Удалить все данные на этом устройстве</button>
      </div>
    `;
  }

  function renderBackupControls(canExport) {
    return `
      <p class="muted" style="font-size:14px">Сохраните файл JSON, чтобы не потерять дневник или перенести его на другой телефон.</p>
      ${canExport ? `<button type="button" class="btn-primary" style="margin:8px 0" data-act="exportJson">Скачать резервную копию (JSON)</button>` : ''}
      <label>Восстановить из файла JSON
        <input id="importJsonFile" type="file" accept=".json,application/json">
      </label>
      <div id="backupMsg" role="status" class="muted" style="margin-top:6px"></div>
    `;
  }

  // --- Screen 8: Optional Detailed Survey ---
  const draftKey=()=> 'iam-survey-21-'+activeKid().id;
  function rememberSurvey(){
    if(ui.page!=='survey'||!ui.surveyDraft)return;
    try{sessionStorage.setItem(draftKey(),JSON.stringify({stamp:activeKid().history.length,step:ui.surveyStep,d:ui.surveyDraft}))}catch{}
  }
  function forgetSurvey(){try{sessionStorage.removeItem(draftKey())}catch{}}
  function openSurvey() {
    const kid = activeKid();
    ui.surveyStep = 0;
    ui.surveyDraft = JSON.parse(JSON.stringify(kid.p || {
      name: '', months: 30, speech: 1, voice: 2, understand: 0, hands: 2, body: 2,
      concern: [0], time: 0, goals: [0, 1, 2], likes: [0, 1], touch: 0, loss: 0, hearing: 0
    }));
    if (!Array.isArray(ui.surveyDraft.concern)) ui.surveyDraft.concern = [ui.surveyDraft.concern || 0];
    try{
      const cached=JSON.parse(sessionStorage.getItem(draftKey()));
      if(cached?.stamp===kid.history.length&&cached.d&&SURVEY_STEPS[cached.step]&&Array.isArray(cached.d.concern)){
        ui.surveyDraft=cached.d;ui.surveyStep=cached.step;
      }
    }catch{}
    navigate('survey', {}, true);
  }

  function captureSurveyText() {
    if (!ui.surveyDraft) return;
    const nameEl = $('#srvName');
    if (nameEl) ui.surveyDraft.name = nameEl.value.trim();
    const by = $('#srvBirthYear'), bm = $('#srvBirthMonth');
    if(by&&!by.value){ui.surveyDraft.birthYear=null;ui.surveyDraft.birthMonth=null}
    if (by && bm && by.value) {
      ui.surveyDraft.birthYear = Number(by.value);
      ui.surveyDraft.birthMonth = Number(bm.value);
      ui.surveyDraft.months = Math.max(18, Math.min(71, computeMonths(ui.surveyDraft)));
    }
    document.querySelectorAll('[data-srv-text]').forEach(el => {
      ui.surveyDraft[el.dataset.srvText] = el.value.trim();
    });
  }

  function renderSurvey() {
    const d = ui.surveyDraft;
    rememberSurvey();
    const st = SURVEY_STEPS[ui.surveyStep];
    const curYear = new Date().getFullYear();
    const years = Array.from({ length: 6 }, (_, i) => curYear - 1 - i);

    return `
        <button type="button" class="btn-ghost btn-sm" data-act="forgetSurvey">Вернуть сохранённые ответы</button>
      <progress max="${SURVEY_STEPS.length}" value="${ui.surveyStep + 1}" style="margin-bottom:14px"></progress>
      <h1>${esc(st.title)}</h1>

      <div class="card-box">
        ${ui.surveyStep === 0 ? `
          <label style="margin-top:0">Имя ребёнка
            <input id="srvName" maxlength="24" value="${esc(d.name || '')}" placeholder="Например, Саша">
          </label>
          <div class="row" style="margin-bottom:14px">
            <label>Месяц рождения
              <select id="srvBirthMonth">
                ${MONTHS_RU.map((m, i) => `<option value="${i}" ${(d.birthMonth ?? 0) === i ? 'selected' : ''}>${m}</option>`).join('')}
              </select>
            </label>
            <label>Год рождения
              <select id="srvBirthYear">
                <option value="">Без даты (${formatAge(computeMonths(d))})</option>
                ${years.map(y => `<option value="${y}" ${d.birthYear === y ? 'selected' : ''}>${y}</option>`).join('')}
              </select>
            </label>
          </div>
        ` : ''}

        ${st.keys.map(k => {
          if (freeKeys.includes(k)) {
            return `
              <label>${esc(FIELDS[k][0])} <small>(необязательно)</small>
                <textarea rows="2" maxlength="240" data-srv-text="${k}" placeholder="${k === 'example' ? 'Например, «би-би» — машинка' : 'Что важно знать о ритме семьи'}">${esc(d[k] || '')}</textarea>
              </label>
            `;
          }
          const [q, ...opts] = FIELDS[k];
          const isM = multiKey(k);
          return `
            <fieldset>
              <legend>${esc(q)}</legend>
              ${isM ? '<small style="display:block;margin-bottom:6px">Можно выбрать несколько</small>' : ''}
              <div class="stack option-list ${isM ? 'multi' : ''}">
                ${opts.map((text, idx) => {
                  const on = isM ? (d[k] || []).includes(idx) : d[k] === idx;
                  return `<button type="button" class="option-btn" data-srv-pick="${k}:${idx}" aria-pressed="${on}">${esc(text)}</button>`;
                }).join('')}
              </div>
            </fieldset>
          `;
        }).join('')}

        <button type="button" class="btn-primary" style="margin-top:12px" data-act="surveyNext">
          ${ui.surveyStep < SURVEY_STEPS.length - 1 ? 'Дальше →' : 'Сохранить настройки'}
        </button>
      </div>
    `;
  }

  // --- Child Switcher Modal ---
  function openKidsModal() {
    const dlg = document.createElement('dialog');
    dlg.className = 'app-dialog';
    dlg.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
        <h2 style="margin:0">Выберите профиль</h2>
        <button type="button" class="btn-ghost btn-sm" data-close>✕</button>
      </div>
      <div class="stack" style="margin-bottom:14px">
        ${store.kids.map(k => {
          const isAct = k.id === store.activeId;
          const lbl = k.p ? `${k.p.name || 'Малыш'} · ${formatAge(computeMonths(k.p))}` : 'Новый профиль';
          return `<button type="button" class="option-btn" data-pick-kid="${esc(k.id)}" aria-pressed="${isAct}">${esc(lbl)}</button>`;
        }).join('')}
      </div>
      <button type="button" class="btn-soft" data-add-kid>+ Добавить ещё ребёнка</button>
    `;
    dlg.addEventListener('click', e => {
      if (e.target === dlg || e.target.closest('[data-close]')) return dlg.close();
      const pick = e.target.closest('[data-pick-kid]');
      if (pick) {
        store.activeId = pick.dataset.pickKid;
        ui.routeDay = null;
        saveStore();
        dlg.close();
        render();
        showToast('Профиль переключён');
        return;
      }
      if (e.target.closest('[data-add-kid]')) {
        dlg.close();
        startOnboarding(true);
      }
    });
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
  }

  // --- Fullscreen Photo Zoom Modal ---
  function openZoomModal() {
    const g = DB[ui.gameId];
    const preview = previewGame(g);
    const story = preview ? previewCaptions[g.id] : stories[g.id];
    const speechIdx = Math.min(2, Math.max(0, activeKid().p?.speech ?? 1));
    let n = ui.step;

    const dlg = document.createElement('dialog');
    dlg.className = 'app-dialog zoom-dialog';
    dlg.setAttribute('aria-label', g.title);
    bindSwipe(dlg, delta => {
      n = ui.step = Math.max(0, Math.min(2, n + delta));
      paintZoom();
    });
    const paintZoom = () => {
      dlg.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between">
          <button type="button" class="btn-soft btn-sm" data-to-gif>← GIF</button>
          <small>Шаг ${n + 1} из 3</small>
          <button type="button" class="btn-soft btn-sm" data-close>Закрыть</button>
        </div>
        <img src="${photoUrl(g.id, n)}" alt="${esc(story[n])}">
        <p style="font-size:16px;margin-bottom:8px">${esc(story[n])}</p>
        ${preview ? '' : `<div class="speech-box" style="padding:10px 14px;margin-bottom:14px">
          <div class="speech-quote" style="font-size:19px">«${esc(story[n + 3].split('/')[speechIdx])}»</div>
        </div>`}
        <div class="row">
          <button type="button" class="btn-soft" data-z="-1" ${n === 0 ? 'disabled' : ''}>← Назад</button>
          <button type="button" class="btn-primary" data-z="1">${n === 2 ? 'Готово' : 'Дальше →'}</button>
        </div>
      `;
      if (dlg.open) dlg.querySelector('[data-z="1"]').focus({preventScroll:true});
    };
    dlg.addEventListener('click', e => {
      if (e.target === dlg || e.target.closest('[data-close]')) return dlg.close();
      if (e.target.closest('[data-to-gif]')) {
        ui.showGif = true;
        return dlg.close();
      }
      const zb = e.target.closest('[data-z]');
      if (zb) {
        const delta = Number(zb.dataset.z);
        if (delta > 0 && n === 2) return dlg.close();
        n = Math.max(0, Math.min(2, n + delta));
        ui.step = n;
        paintZoom();
      }
    });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' && n < 2) { n++; ui.step = n; paintZoom(); }
      if (e.key === 'ArrowLeft' && n > 0) { n--; ui.step = n; paintZoom(); }
    });
    dlg.addEventListener('close', () => {
      dlg.remove();
      if (ui.page === 'game' && ui.gameId === g.id) updateMedia();
    });
    document.body.append(dlg);
    paintZoom();
    dlg.showModal();
  }

  // --- Share Game with Dad / Grandma ---
  async function shareCurrentGame() {
    const kid = activeKid();
    const kidName = kid.p?.name || 'малыш';
    let title, text;
    if (ui.page === 'game') {
      const g = DB[ui.gameId];
      const story = stories[g.id];
      const sp = Math.min(2, Math.max(0, kid.p?.speech ?? 1));
      title = `Игра «${g.title}» — ИАМ Kids`;
      text = `Игра «${g.title}» (2–5 мин)\nЧто взять: ${g.tools}\n\n1. ${story[0]}\n2. ${story[1]}\n3. ${story[2]}\n\nМожно сказать: «${story[3].split('/')[sp]}» — «${story[4].split('/')[sp]}»`;
    } else {
      const [t, stuff, arr] = LIBRARY_GAMES[ui.libId];
      const [move, line] = arr[ui.libVariant];
      title = `Игра «${t}» — ИАМ Kids`;
      text = `Игра «${t}»\nЧто взять: ${stuff}\n\nЧто сделать: ${formatKidName(move, kidName)}.\nСкажите: «${formatKidName(line, kidName)}»`;
    }

    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Карточка игры скопирована — можно отправить в мессенджер!');
    } catch {
      showToast('Не удалось скопировать автоматически');
    }
  }

  // --- Logging Helpers (1-Tap & Detailed) ---
  function logMainGame(quickOnly) {
    const kid = activeKid();
    const g = DB[ui.gameId];
    const m = moments[g.id];
    const reactIdx = ui.selectedReaction;
    const signal = $('#noteSignal')?.value.trim() || '';
    const note = $('#noteText')?.value.trim() || '';
    const support = Number($('#noteSupport')?.value ?? 7);
    if (reactIdx === m.choices.length - 1 && !signal && !note) {
      showToast('Опишите другой ответ словом или заметкой');
      $('#noteSignal')?.focus();
      return;
    }
    const playOnly = reactIdx == null && !signal && !note && support === 7;
    if (playOnly && !quickOnly) return showToast('Выберите ответ или добавьте заметку');
    const answer = reactIdx != null ? m.choices[reactIdx] : (playOnly ? 'Поиграли вместе' : support !== 7 ? RESULT_LABELS[support] : 'Поиграли с заметкой');
    const res = g.k === 3 ? ([4, 5, 6][reactIdx] ?? 7) : (reactIdx === 3 ? 3 : support);

    // Link to active route slot if matching
    let link = ui.assignedSlot;
    if (link && (kid.route?.id !== link.route || kid.route?.slots?.[link.slot] !== g.id)) link = null;
    if (!link && kid.route) {
      const { r, done, active, next, days } = getRouteInfo(kid);
      const slot = [active, next].find(s => s < days && !done.has(s) && r.slots[s] === g.id);
      if (slot != null) link = { route: r.id, slot };
    }

    if (ui.savedTodayLogIdx != null && kid.logs[ui.savedTodayLogIdx]) {
      Object.assign(kid.logs[ui.savedTodayLogIdx], {
        answer, signal, note, res,
        action: reactIdx ?? undefined,
        playOnly
      });
      showToast('Запись обновлена ✓');
    } else {
      kid.logs.unshift({
        ...(link || {}),
        id: g.id,
        date: todayStr(),
        mode: ui.diff,
        answer,
        signal,
        note,
        res,
        ...(reactIdx != null ? { action: reactIdx } : {}),
        playOnly
      });
      ui.savedTodayLogIdx = 0;
      ui.routeDay = null;
      showToast('✓ Поиграли! Записано в дневник');
    }
    refreshUpcoming(kid, link?.slot ?? -1);
    saveStore();
    render();
  }

  function logLibGame(quickOnly) {
    const kid = activeKid();
    if ($('#libSignal')?.value.trim() || $('#libKind')?.selectedIndex > 0) quickOnly = false;
    const kind = quickOnly ? 'Поиграли вместе' : ($('#libKind')?.value || 'Поиграли вместе');
    const signal = quickOnly ? '' : ($('#libSignal')?.value.trim() || '');
    kid.logs.unshift({
      libId: ui.libId,
      libVariant: ui.libVariant,
      date: todayStr(),
      answer: kind,
      signal,
      note: '',
      res: 7,
      playOnly: quickOnly
    });
    ui.libSavedIdx = 0;
    saveStore();
    showToast('✓ Записано в дневник');
    render();
  }

  // --- Backup Export & Import (Supports v1 & v2!) ---
  function exportBackupJson() {
    const payload = {
      format: 'iam-kids',
      version: 2,
      exportedAt: new Date().toISOString(),
      store,
      library: null
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `IAM-Kids-${todayStr()}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
    showToast('Резервная копия скачана');
  }

  function validateRestore(data) {
    const requireValid = value => { if (!value) throw Error('Некорректная копия'); };
    const number = (v, max) => Number.isSafeInteger(v) && v >= 0 && v <= max;
    const ids = (v, max) => Array.isArray(v) && v.every(i => number(i,max));
    const text = (v, max) => typeof v === 'string' && v.length <= max;
    function profile(p) {
      requireValid(p && number(p.months,71) && p.months>=18 && text(p.name,100));
      if (Number.isInteger(p.concern)) p.concern = [p.concern];
      requireValid(ids(p.concern,4) && p.concern.length && ids(p.goals,2) && p.goals.length && ids(p.likes,3));
      for (const k of ['body','speech','hands','loss','hearing','touch']) {
        if (p[k] != null) requireValid(number(p[k],2));
      }
      for (const [k,v] of Object.entries(p)) {
        if (!['concern','likes','goals'].includes(k)) requireValid(v == null || number(v,9999) || text(v,500));
      }
    }
    let incoming;
    if (data.version === 1 && data.main?.p) {
      const k = {...emptyChild('kid_1'), ...data.main};
      incoming = {activeId:k.id,kids:[k]};
    } else if (data.version === 2) incoming = data.store;
    requireValid(Array.isArray(incoming?.kids) && incoming.kids.length && incoming.kids.some(k=>k.id===incoming.activeId));
    requireValid(new Set(incoming.kids.map(k=>k.id)).size === incoming.kids.length);
    mergeArchive(incoming.kids[0],data.library);
    incoming.kids[0].archiveMerged = true;
    for (const k of incoming.kids) {
      requireValid(text(k.id,100) && k.id && ids(k.fav,24) && ids(k.libFav,48) && ids(k.hide,24));
      if (k.p !== null) profile(k.p);
      requireValid(Array.isArray(k.history) && Array.isArray(k.logs));
      k.history.forEach(h=>{requireValid(text(h.date,80));profile(h.data)});
      if (k.route) {
        const {id,weeks,slots} = k.route;
        requireValid(number(id,Number.MAX_SAFE_INTEGER) && [0,2,4,12,24].includes(weeks));
        requireValid(slots && typeof slots==='object' && !Array.isArray(slots));
        for (const [slot,g] of Object.entries(slots)) requireValid(number(+slot,(weeks||1)*3-1) && number(g,24));
      }
      for (const l of k.logs) {
        requireValid(l.libId != null ? number(l.libId,48) && l.id == null && number(l.libVariant,7) : number(l.id,24));
        requireValid(text(l.date,10) && /^\d{2}\.\d{2}\.\d{4}$/.test(l.date) && number(l.res,7));
        for(const v of [l.answer,l.signal,l.note]) if(v!=null) requireValid(text(v,1000));
        if (l.slot != null) requireValid(number(l.slot,71) && number(l.route,Number.MAX_SAFE_INTEGER));
      }
    }
    return incoming;
  }

  async function importBackupFile(file) {
    const status = $('#backupMsg');
    if (file.size > 8 * 1024 * 1024) {
      if (status) status.textContent = 'Файл слишком большой (максимум 8 МБ).';
      return;
    }
    try {
      const data = JSON.parse(await file.text());
      if (data?.format !== 'iam-kids') throw new Error('Неверный формат');

      const incoming = validateRestore(data);
      const ok = await openConfirm({
        title: 'Восстановить из копии?',
        text: `Профилей в копии — ${incoming.kids.length}. Записей — ${incoming.kids.reduce((sum,k)=>sum+k.logs.length,0)}. Текущие профили и дневники будут заменены. Сначала сохраните их копию, если они вам нужны.`,
        okLabel: 'Восстановить',
        danger: true
      });
      if (!ok) return;
      localStorage.setItem(MULTI_KEY, JSON.stringify(incoming));
      store = incoming;
      ui.editingLogIdx = ui.savedTodayLogIdx = ui.libSavedIdx = ui.routeDay = ui.assignedSlot = null;
      showToast('Копия восстановлена!');
      navigate(activeKid().p ? 'today' : 'all', {}, true);
    } catch {
      if (status) status.textContent = 'Не удалось прочитать файл. Выберите файл JSON, созданный в ИАМ Kids.';
    }
  }

  function exportTextSummary() {
    const kid = activeKid();
    const p = kid.p;
    const lines = [
      `ИАМ Kids · Дневник наблюдений (${todayStr()})`,
      p ? `${p.name || 'Ребёнок'} · ${formatAge(computeMonths(p))}` : 'Профиль не заполнен',
      ''
    ];
    const words = [...new Set(kid.logs.map(l => (l.signal || '').trim()).filter(Boolean))];
    if (words.length) {
      lines.push('Замеченные слова, звуки и жесты: ' + words.join(', '), '');
    }
    lines.push(`Записи (${kid.logs.length}):`);
    kid.logs.forEach(l => {
      const t = l.libId != null ? LIBRARY_GAMES[l.libId]?.[0] : DB[l.id]?.title;
      lines.push(`\n${l.date} · ${t || 'Игра'}`);
      if (l.answer) lines.push(`Ответ: ${l.answer}`);
      if (l.signal) lines.push(`Слова/жест: ${l.signal}`);
      if (l.note) lines.push(`Заметка: ${l.note}`);
    });
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `IAM-Kids-Дневник-${todayStr()}.txt`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
    showToast('Текстовый дневник скачан');
  }

  // --- Master Render ---
  function render() {
    stopReading();
    renderChrome();
    const main = $('#appMain');
    let html = '';
    if (ui.page === 'onboarding') html = renderOnboarding();
    else if (ui.page === 'survey') html = renderSurvey();
    else if (ui.page === 'today') html = renderToday();
    else if (ui.page === 'all') html = renderCatalog();
    else if (ui.page === 'game') html = renderGame();
    else if (ui.page === 'libgame') html = renderLibGame();
    else if (ui.page === 'diary') html = renderDiary();
    else if (ui.page === 'profile') html = renderProfile();
    const opened = Array.from(main.querySelectorAll('details[open][id]'),el=>el.id);
    main.innerHTML = html;
    for(const id of ['optionalName','morePlan','filters']){
      const el=document.getElementById(id);
      if(el && opened.includes(id))el.open=true;
    }

    if (ui.page === 'libgame') {
      conversationDemo(main.querySelector('[data-demo-host]'), ui.libId, ui.libVariant,
        demoUrl(ui.libId), demoPoster(ui.libId), () => setConversationVariant(0));
    }
    bindMedia();
  }

  function setConversationVariant(index) {
    // Switching the example should not erase a partially typed journal entry.
    const signal = $('#libSignal')?.value;
    const kind = $('#libKind')?.selectedIndex;
    const expanded = $('#libSignal')?.closest('details')?.open;
    ui.libVariant = index;
    ui.libSavedIdx = null;
    render();
    if ($('#libSignal') && signal != null) {
      $('#libSignal').value = signal;
      $('#libKind').selectedIndex = kind;
      if (expanded) $('#libSignal').closest('details').open = true;
    }
    const host = $('[data-demo-host]');
    const focus = host.querySelector('[data-demo-return]') || $('[data-act="nextLibVariant"]');
    focus?.focus({preventScroll:true});
    host.scrollIntoView({block:'start'});
  }

  // Refresh only the demonstration, preserving notes, details and the current scroll.
  function updateMedia() {
    const old = $('.player-card');
    if (!old) return;
    const temp = document.createElement('template');
    temp.innerHTML = renderGame();
    const card = temp.content.querySelector('.player-card');
    old.replaceWith(card);
    bindMedia();
    card.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    if (card.getBoundingClientRect().top < 0) card.scrollIntoView({block:'start'});
  }

  function bindSwipe(el, change) {
    let origin;
    el.addEventListener('touchstart', e => {
      origin = e.touches.length === 1 && e.target.tagName === 'IMG' ? e.touches[0] : null;
    }, {passive:true});
    el.addEventListener('touchend', e => {
      if (!origin || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - origin.clientX;
      const dy = e.changedTouches[0].clientY - origin.clientY;
      origin = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)*1.4) change(dx < 0 ? 1 : -1);
    }, {passive:true});
  }

  function bindMedia() {
    const stage = $('#mediaStage');
    if (!stage) return;
    const img = stage.querySelector('img');
    const play = stage.querySelector('[data-playback]');
    if (!play) bindSwipe(stage, delta => {
      ui.step = Math.max(0, Math.min(2, ui.step + delta));
      updateMedia();
    });
    img.onerror = () => {
      if (!img.isConnected) return;
      if (play) {
        ui.showGif = false;
        updateMedia();
        showToast('GIF не загрузился. Открыли фотографии.');
      } else {
        const retry = document.createElement('button');
        retry.className = 'btn-soft';
        retry.textContent = 'Загрузить фото ещё раз';
        retry.onclick = () => updateMedia();
        img.replaceWith(retry);
      }
    };
    img.onload = () => {
      if (!play || !play.disabled || !img.isConnected) return;
      play.disabled = false;
      play.textContent = 'Остановить';
      const still = document.createElement('canvas');
      still.width = img.naturalWidth;
      still.height = img.naturalHeight;
      still.setAttribute('role','img');
      still.setAttribute('aria-label', img.alt);
      play.onclick = () => {
        if (img.isConnected) {
          still.getContext('2d').drawImage(img, 0, 0);
          img.replaceWith(still);
          play.textContent = '▶ Смотреть GIF';
        } else {
          still.replaceWith(img);
          play.textContent = 'Остановить';
        }
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) play.click();
    };
    if (img.complete) img.naturalWidth ? img.onload() : img.onerror();
  }

  // --- Delegated Event Handling ---
  document.addEventListener('click', async e => {
    const target = e.target.closest('button, a[data-nav]');
    if(spoken&&target!==spoken.button)stopReading();
    if (!target) return;

    // Navigation links/tabs
    if (target.dataset.nav) {
      e.preventDefault();
      navigate(target.dataset.nav, {}, true);
      return;
    }

    // Open photo game
    if (target.dataset.openGame != null) {
      const id = Number(target.dataset.openGame);
      const kid = activeKid();
      ui.fromIntro=ui.page==='onboarding';
      const slotAttr = target.dataset.fromSlot;
      const assignedSlot = slotAttr != null && kid.route ? { route: kid.route.id, slot: Number(slotAttr) } : null;
      navigate('game', {
        gameId: id,
        step: 0,
        showGif: true,
        diff: defaultDifficulty(DB[id], kid),
        savedTodayLogIdx: null,
        selectedReaction: null,
        assignedSlot
      }, true);
      return;
    }

    // Open 49-game conversation idea
    if (target.dataset.openLib != null) {
      ui.fromIntro=false;
      const id = Number(target.dataset.openLib);
      navigate('libgame', { libId: id, libVariant: Number(target.dataset.libVariant) || 0, libSavedIdx: null }, true);
      return;
    }

    // Quick situation chip from Home -> jump straight to filtered catalog!
    if (target.dataset.quickSit) {
      ui.catScope = 'all';
      ui.catGroup = -1;
      ui.catSit = target.dataset.quickSit;
      ui.search = '';
      navigate('all', {}, true);
      return;
    }

    // Plan day slot switcher
    if (target.dataset.slot != null) {
      ui.routeDay = Number(target.dataset.slot);
      render();
      return;
    }

    // Plan duration switcher
    if (target.dataset.course != null) {
      const weeks = Number(target.dataset.course);
      const ok = await openConfirm({
        title: 'Сменить длительность плана?',
        text: 'Новый план начнётся с первой недели. Все ваши записи в дневнике сохранятся.',
        okLabel: 'Начать новый план'
      });
      if (!ok) return;
      const kid = activeKid();
      kid.route = { id: Date.now(), weeks, slots: {} };
      ui.routeDay = null;
      saveStore();
      render();
      showToast('Новый план готов');
      return;
    }

    // Catalog filters
    if (target.dataset.catScope) {
      ui.catScope = target.dataset.catScope;
      ui.catGroup=-1;ui.catSit='all';ui.search='';
      render();
      return;
    }
    if (target.dataset.catSit) {
      ui.catSit = target.dataset.catSit;
      ui.catGroup = -1;
      render();
      return;
    }
    if (target.dataset.catGroup != null) {
      const g = Number(target.dataset.catGroup);
      ui.catGroup = ui.catGroup === g ? -1 : g;
      ui.catSit = 'all';
      if (ui.catGroup >= 0 && ui.catScope === 'text') ui.catScope = 'all';
      render();
      return;
    }

    // Game step tabs & difficulty
    if (target.dataset.step != null) {
      ui.step = Math.max(0, Math.min(2, Number(target.dataset.step)));
      ui.showGif = false;
      updateMedia();
      return;
    }
    if (target.dataset.diff != null) {
      ui.diff = Number(target.dataset.diff);
      render();
      return;
    }
    if (target.dataset.react != null) {
      const idx = Number(target.dataset.react);
      ui.selectedReaction = ui.selectedReaction === idx ? null : idx;
      // Preserve typed inputs across re-render
      const sigVal = $('#noteSignal')?.value || '';
      const txtVal = $('#noteText')?.value || '';
      const support = $('#noteSupport')?.value;
      render();
      if ($('#noteSignal')) $('#noteSignal').value = sigVal;
      if ($('#noteText')) $('#noteText').value = txtVal;
      if ($('#noteSupport') && support) $('#noteSupport').value = support;
      // Keep details open
      const det = $('#completeBox details');
      if (det) det.open = true;
      return;
    }

    // Onboarding controls
    if(target.dataset.obCare!=null){
      const c=ui.obDraft.concern,v=+target.dataset.obCare;
      ui.obDraft.concern=v===0?[0]:c.includes(v)?c.filter(n=>n!==v):[...c.filter(Boolean),v];
      if(!ui.obDraft.concern.length)ui.obDraft.concern=[0];
      render();return
    }
    if (target.dataset.obAge != null) {
      ui.obExactAge = false;
      ui.ageChosen=true;
      ui.obDraft.months = Number(target.dataset.obAge);
      ui.obDraft.birthYear = null;
      ui.obDraft.birthMonth = null;
      ui.obDraft.name = $('#obName')?.value.trim() ?? ui.obDraft.name;
      render();
      return;
    }
    if (target.dataset.obSpeech != null) {
      ui.obDraft.speech = Number(target.dataset.obSpeech);
      render();
      return;
    }
    if (target.dataset.obGoal != null) {
      const g = Number(target.dataset.obGoal);
      ui.obDraft.goals = ui.obDraft.goals.includes(g)
        ? ui.obDraft.goals.filter(x => x !== g)
        : [...ui.obDraft.goals, g];
      render();
      return;
    }
    if (target.dataset.obTouch != null) {
      ui.obDraft.touch = ui.obDraft.touch ? 0 : 1;
      render();
      return;
    }

    // Detailed survey picks
    if (target.dataset.srvPick) {
      captureSurveyText();
      const [k, rawV] = target.dataset.srvPick.split(':');
      const v = Number(rawV);
      const d = ui.surveyDraft;
      if (k === 'concern') {
        if (v === 0) d.concern = [0];
        else d.concern = d.concern.includes(v) ? d.concern.filter(x => x !== v) : [...d.concern.filter(Boolean), v].sort();
        if (!d.concern.length) d.concern = [0];
      } else if (multiKey(k)) {
        d[k] = d[k] || [];
        d[k] = d[k].includes(v) ? d[k].filter(x => x !== v) : [...d[k], v];
      } else {
        d[k] = v;
        if (k === 'voice') d.speech = Math.floor(v / 2);
      }
      render();
      return;
    }

    // Diary controls
    if (target.dataset.diaryTab) {
      ui.diaryTab = target.dataset.diaryTab;
      ui.editingLogIdx = null;
      render();
      return;
    }
    if (target.dataset.diaryDays) {
      ui.diaryDays = Number(target.dataset.diaryDays);
      render();
      return;
    }
    if (target.dataset.editLog != null) {
      ui.editingLogIdx = Number(target.dataset.editLog);
      render();
      return;
    }
    if (target.dataset.saveLog != null) {
      const idx = Number(target.dataset.saveLog);
      const kid = activeKid();
      if (kid.logs[idx]) {
        const l = kid.logs[idx];
        const action = Number($('#editAnswer')?.value ?? -1);
        const signal = $('#editSig')?.value.trim() || '';
        const note = $('#editNote')?.value.trim() || '';
        if (l.id != null && !signal && !note && (action === moments[l.id].choices.length - 1 || (action === -1 && l.answer === 'Другой ответ'))) return showToast('Опишите другой ответ');
        if (action >= 0) {
          l.answer = moments[l.id].choices[action];
          l.action = action;
          l.res = DB[l.id].k === 3 ? ([4,5,6][action] ?? 7) : action === 3 ? 3 : 7;
        }
        if (action >= 0 || signal || note) l.playOnly = false;
        Object.assign(l, {signal, note});
        saveStore();
        showToast('Запись обновлена');
      }
      ui.editingLogIdx = null;
      render();
      return;
    }
    if (target.dataset.delLog != null) {
      const idx = Number(target.dataset.delLog);
      const ok = await openConfirm({
        title: 'Удалить запись?',
        text: 'Эта запись исчезнет из дневника.',
        okLabel: 'Удалить',
        danger: true
      });
      if (!ok) return;
      const kid = activeKid();
      kid.logs.splice(idx, 1);
      ui.editingLogIdx = null;
      saveStore();
      render();
      showToast('Запись удалена');
      return;
    }

    // Switch child in profile
    if (target.dataset.switchKid) {
      store.activeId = target.dataset.switchKid;
      ui.routeDay = null;
      saveStore();
      render();
      showToast('Профиль переключён');
      return;
    }

    // Named actions
    const act = target.dataset.act;
    if(act==='readExample')return readExample(target);
    if(act==='playRoom'){
      if(ui.page==='onboarding'&&$('#obName'))ui.obDraft.name=$('#obName').value.trim();
      playRoom();return
    }
    if(act==='printWeek'){
      const kid=activeKid();if(!kid.p||safetyLevel(kid.p)>=3)return;
      document.querySelector('.week-paper')?.remove();
      $('#appMain').insertAdjacentHTML('beforeend',weekSheet(kid,getRouteInfo(kid).week));
      window.print();return
    }
    if (!act) return;

    if (act === 'back') return goBack();
    if(act==='newSelection'){
      const kid=activeKid();
      kid.route={id:Date.now(),weeks:0,slots:{}};
      ui.routeDay=null;
      saveStore();render();window.scrollTo(0,0);return;
    }
    if (act === 'openKids') return openKidsModal();
    if (act === 'startOnboarding') return startOnboarding(false);
    if (act === 'addKid') return startOnboarding(true);
    if (act === 'openSurvey') return openSurvey();
    if (act === 'toggleExactAge') {
      ui.obDraft.name = $('#obName')?.value.trim() ?? ui.obDraft.name;
      ui.ageChosen=true;
      ui.obExactAge = !ui.obExactAge;
      if(!ui.obExactAge){ui.obDraft.birthYear=null;ui.obDraft.birthMonth=null;ui.obDraft.months=AGE_PRESETS.reduce((a,b)=>Math.abs(a.months-ui.obDraft.months)<Math.abs(b.months-ui.obDraft.months)?a:b).months}
      render();
      return;
    }
    if (act === 'obNext' || act === 'startSimple') {
      if(!ui.ageChosen)return showToast('Сначала выберите возраст');
      ui.obDraft.name = $('#obName')?.value.trim() || '';
      if (ui.obExactAge) {
        ui.obDraft.birthYear = Number($('#obBirthYear').value);
        ui.obDraft.birthMonth = Number($('#obBirthMonth').value);
        ui.obDraft.months = Math.max(18, Math.min(71, computeMonths(ui.obDraft)));
      }
      if(!validAge(ui.obDraft))return;
      if(act==='startSimple'){
        Object.assign(ui.obDraft,{quickStart:true,likes:[],goals:[0,1,2],touch:0});
        return finishOnboarding();
      }
      delete ui.obDraft.quickStart;
      ui.obStep = 1;
      render();
      window.scrollTo(0, 0);
      return;
    }
    if(act==='detailedStart'){finishOnboarding();openSurvey();return}
    if (act === 'obFinish') return finishOnboarding();

    if(act==='forgetSurvey'){forgetSurvey();openSurvey();window.scrollTo(0,0);return}
    if (act === 'surveyNext') {
      captureSurveyText();
      if(!validAge(ui.surveyDraft))return;
      if (ui.surveyStep < SURVEY_STEPS.length - 1) {
        ui.surveyStep++;
        render();
        window.scrollTo(0, 0);
        return;
      }
      const kid = activeKid();
      if (!ui.surveyDraft.goals?.length) ui.surveyDraft.goals = [0, 1, 2];
      const focus=ui.surveyDraft.priority;
      if(focus!=null){
        const group=focus===5?1:focus===6?2:0;
        if(!ui.surveyDraft.goals.includes(group))ui.surveyDraft.goals.push(group)
      }
      forgetSurvey();
      delete ui.surveyDraft.quickStart;
      kid.p = JSON.parse(JSON.stringify(ui.surveyDraft));
      kid.checked = calDay();
      kid.history.push({ date: new Date().toLocaleString('ru-RU'), data: JSON.parse(JSON.stringify(kid.p)) });
      // Refresh upcoming uncompleted route slots
      if (kid.route) {
        const { done } = getRouteInfo(kid);
        for (const key of Object.keys(kid.route.slots)) {
          if (!done.has(Number(key))) delete kid.route.slots[key];
        }
      }
      saveStore();
      showToast('Анкета обновлена ✓');
      navigate('today', {}, true);
      return;
    }

    if (act === 'swapGame') {
      const kid = activeKid();
      const { r, active } = getRouteInfo(kid);
      const pool = routePool(kid, active);
      const curIdx = pool.findIndex(g => g.id === r.slots[active]);
      if (pool.length > 1) {
        r.slots[active] = pool[(curIdx + 1) % pool.length].id;
        refreshUpcoming(kid, active);
        saveStore();
        render();
      }
      return;
    }

    if (act === 'clearCatalog') {
      ui.catScope = 'all';
      ui.catSit = 'all';
      ui.catGroup = -1;
      ui.search = '';
      render();
      return;
    }

    if (act === 'toggleGif') {
      ui.showGif = true;
      updateMedia();
      return;
    }
    if (act === 'zoomPhoto') return openZoomModal();
    if (act === 'shareGame') return shareCurrentGame();

    if (act === 'toggleFav') {
      const kid = activeKid();
      if (ui.page === 'game') {
        const id = ui.gameId;
        kid.fav = kid.fav.includes(id) ? kid.fav.filter(x => x !== id) : [...kid.fav, id];
        showToast(kid.fav.includes(id) ? '♥ Добавлено в избранное' : 'Убрано из избранного');
      } else if (ui.page === 'libgame') {
        const id = ui.libId;
        kid.libFav = kid.libFav.includes(id) ? kid.libFav.filter(x => x !== id) : [...kid.libFav, id];
        showToast(kid.libFav.includes(id) ? '♥ Добавлено в избранное' : 'Убрано из избранного');
      }
      saveStore();
      renderChrome();
      return;
    }

    if(act==='toResult')return $('.complete-card')?.scrollIntoView({block:'center'});
    if (act === 'quickDone') return logMainGame(true);
    if (act === 'saveReaction') return logMainGame(false);
    if (act === 'hideGame') {
      const ok = await openConfirm({
        title: 'Скрыть игру из плана?',
        text: 'Вы всегда сможете вернуть её в разделе «Профиль».',
        okLabel: 'Скрыть'
      });
      if (!ok) return;
      const kid = activeKid();
      if (!kid.hide.includes(ui.gameId)) kid.hide.push(ui.gameId);
      saveStore();
      showToast('Игра скрыта из плана');
      navigate('today', {}, true);
      return;
    }

    if (act === 'nextLibVariant') {
      setConversationVariant((ui.libVariant + 1) % LIBRARY_GAMES[ui.libId][2].length);
      return;
    }
    if (act === 'libQuickDone') return logLibGame(true);
    if (act === 'libSaveDetail') return logLibGame(false);

    if (act === 'moreDiary') {
      ui.diaryLimit += 15;
      render();
      return;
    }
    if (act === 'cancelEditLog') {
      ui.editingLogIdx = null;
      render();
      return;
    }
    if (act === 'printSummary') {
      window.print();
      return;
    }
    if (act === 'exportTxt') return exportTextSummary();
    if (act === 'exportJson') return exportBackupJson();
    if (act === 'unhideAll') {
      activeKid().hide = [];
      saveStore();
      render();
      showToast('Скрытые игры возвращены');
      return;
    }
    if (act === 'resetAll') {
      const ok = await openConfirm({
        title: 'Удалить все данные?',
        text: 'Будут удалены профили детей, анкеты, избранное и дневник на этом устройстве. Отменить действие нельзя.',
        okLabel: 'Удалить всё',
        danger: true
      });
      if (!ok) return;
      localStorage.removeItem(MULTI_KEY);
      localStorage.removeItem(LEGACY_KEY);
      localStorage.removeItem(ARCHIVE_KEY);
      store = { activeId: 'kid_1', kids: [emptyChild('kid_1')] };
      startOnboarding(false);
      showToast('Все данные очищены');
    }
  });

  // Input & Change handlers
  document.addEventListener('input', e => {
    if(ui.page==='survey'){captureSurveyText();rememberSurvey()}
    if (e.target.id === 'catSearch') {
      ui.search = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const inp = $('#catSearch');
      if (inp) {
        inp.focus({ preventScroll: true });
        try { inp.setSelectionRange(pos, pos); } catch {}
      }
    }
  });

  document.addEventListener('change', e => {
    if(e.target.id==='catalogDirection'){ui.catGroup=Number(e.target.value);render();return}
    if(e.target.id==='catalogSituation'){ui.catSit=e.target.value;render();return}
    if (e.target.id === 'selectWeek') {
      ui.routeDay = Number(e.target.value) * 3;
      render();
      return;
    }
    if (e.target.id === 'importJsonFile' && e.target.files?.length) {
      const file = e.target.files[0];
      e.target.value = '';
      importBackupFile(file);
    }
  });

  // Register Service Worker for offline PWA support (only on http/https)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Boot!
  parseHashAndRender();
})();
